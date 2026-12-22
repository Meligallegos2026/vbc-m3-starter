import { getSupabase } from "./supabase";

const COLUMNS =
  "id, created_at, requester_name, location, description, priority, status";

// Supabase returns dates like "2026-08-28T17:45:00+00:00". The app uses
// "2026-08-28T17:45:00Z": the same moment, always in UTC, no milliseconds.
function fromRow(row) {
  const created_at = new Date(row.created_at)
    .toISOString()
    .replace(/\.\d+Z$/, "Z");
  return { ...row, created_at };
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

// Returns every request, newest first. Supabase limits how many rows it sends
// at once (1,000 by default), so keep asking until we have them all.
export async function getRequests() {
  const rows = [];
  let total;
  do {
    const { data, count, error } = await getSupabase()
      .from("requests")
      .select(COLUMNS, { count: "exact" })
      .order("created_at", { ascending: false })
      .order("id", { ascending: false })
      .range(rows.length, rows.length + 999);
    if (error) throw error;
    if (data.length === 0) break;
    rows.push(...data);
    total = count;
  } while (rows.length < total);

  return rows.map(fromRow);
}

// Adds a request and returns it. The database fills in the id and created_at.
export async function addRequest(fields) {
  const { data, error } = await getSupabase()
    .from("requests")
    .insert({ ...fields, status: "New" })
    .select(COLUMNS)
    .single();
  if (error) throw error;
  return fromRow(data);
}

// Changes one request's status. Returns the updated request, or null if there
// is no request with that id.
export async function updateStatus(id, status) {
  // The id comes from the web address, so it could be any text.
  if (!/^[1-9]\d*$/.test(id) || !Number.isSafeInteger(Number(id))) return null;

  const { data, error } = await getSupabase()
    .from("requests")
    .update({ status })
    .eq("id", id)
    .select(COLUMNS)
    .maybeSingle();
  if (error) throw error;
  return data && fromRow(data);
}
