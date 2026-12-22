import { appendFile, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";

const DATA_FILE = path.join(process.cwd(), "data", "seed-requests.csv");

// Splits CSV text into rows of fields. Handles quoted fields, which may
// contain commas, line breaks, and doubled quotes ("").
function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = "";
  let quoted = false;

  const endRow = () => {
    row.push(field);
    if (row.some((value) => value !== "")) rows.push(row);
    row = [];
    field = "";
  };

  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    if (quoted) {
      if (char === '"' && text[i + 1] === '"') {
        field += '"';
        i++;
      } else if (char === '"') {
        quoted = false;
      } else {
        field += char;
      }
    } else if (char === '"') {
      quoted = true;
    } else if (char === ",") {
      row.push(field);
      field = "";
    } else if (char === "\n") {
      endRow();
    } else if (char !== "\r") {
      field += char;
    }
  }
  endRow();
  return rows;
}

// Writes one value as a CSV field. Values containing a comma, quote, or line
// break are wrapped in quotes, with any quotes inside doubled.
function toCsvField(value) {
  return /[",\r\n]/.test(value) ? `"${value.replaceAll('"', '""')}"` : value;
}

// Turns rows of values into CSV text, one line per row.
export function toCsv(rows) {
  return rows.map((row) => row.map(toCsvField).join(",") + "\n").join("");
}

// Returns every request, newest first. The CSV has no id column, so ids are
// assigned by position in the file: the first data row is 1.
export async function getRequests() {
  const [header, ...rows] = parseCsv(await readFile(DATA_FILE, "utf8"));

  return rows
    .map((row, index) => ({
      id: index + 1,
      ...Object.fromEntries(header.map((name, i) => [name, row[i]])),
    }))
    .sort(
      (a, b) => new Date(b.created_at) - new Date(a.created_at) || b.id - a.id
    );
}

// Changes to the file run one at a time, so two at the same moment can't
// overwrite each other or be given the same id.
let lastChange = Promise.resolve();

function inTurn(change) {
  const result = lastChange.then(change);
  lastChange = result.catch(() => {});
  return result;
}

// Adds a request to the end of the CSV and returns it with its new id.
export function addRequest(fields) {
  return inTurn(() => appendRequest(fields));
}

// Changes one request's status in the CSV. Returns the updated request, or
// null if there is no request with that id.
export function updateStatus(id, status) {
  return inTurn(() => rewriteStatus(id, status));
}

async function appendRequest({ requester_name, location, description, priority }) {
  const text = await readFile(DATA_FILE, "utf8");
  const request = {
    id: parseCsv(text).length, // the header row makes this "last id + 1"
    // Same format as the seed data: no milliseconds.
    created_at: new Date().toISOString().replace(/\.\d+Z$/, "Z"),
    requester_name,
    location,
    description,
    priority,
    status: "New",
  };

  const line = toCsv([
    [
      request.created_at,
      requester_name,
      location,
      description,
      priority,
      request.status,
    ],
  ]);

  await appendFile(DATA_FILE, (text.endsWith("\n") ? "" : "\n") + line);
  return request;
}

async function rewriteStatus(id, status) {
  const request = (await getRequests()).find((r) => String(r.id) === id);
  if (!request) return null;

  // Row 0 is the header, so request 1 is row 1, and so on.
  const rows = parseCsv(await readFile(DATA_FILE, "utf8"));
  rows[request.id][rows[0].indexOf("status")] = status;

  // Write a full new copy, then swap it in, so an interruption partway
  // through can't leave a half-written data file.
  const tempFile = `${DATA_FILE}.tmp`;
  await writeFile(tempFile, toCsv(rows));
  await rename(tempFile, DATA_FILE);

  return { ...request, status };
}
