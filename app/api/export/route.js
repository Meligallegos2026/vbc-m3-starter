import { getRequests, toCsv } from "../../../lib/requests";

// Read the data on every call instead of freezing the response at build time.
export const dynamic = "force-dynamic";

// An invisible marker (byte order mark) at the start of the file that tells
// Excel the text is UTF-8. Without it, Excel can garble characters like "—".
const UTF8_BOM = "\uFEFF";

const COLUMNS = [
  "id",
  "created_at",
  "requester_name",
  "location",
  "description",
  "priority",
  "status",
];

export async function GET() {
  try {
    const requests = await getRequests();
    const rows = requests.map((r) => COLUMNS.map((name) => String(r[name])));

    return new Response(UTF8_BOM + toCsv([COLUMNS, ...rows]), {
      headers: {
        "Content-Type": "text/csv",
        "Content-Disposition": 'attachment; filename="morrowlane-requests.csv"',
      },
    });
  } catch (error) {
    console.error("GET /api/export failed:", error);
    return Response.json(
      { error: "Could not export the requests. Please try again." },
      { status: 500 }
    );
  }
}
