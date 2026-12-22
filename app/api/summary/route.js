import { getRequests } from "../../../lib/requests";

// Read the data on every call instead of freezing the response at build time.
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const requests = await getRequests();
    const open = requests.filter((r) => r.status !== "Complete");

    // "This month" is the month of the most recent request, not today's month.
    // Requests are newest first; "2026-08-28T..." starts with "2026-08".
    const latestMonth = requests[0]?.created_at.slice(0, 7);

    return Response.json({
      open_requests: open.length,
      urgent_open: open.filter((r) => r.priority === "Urgent").length,
      completed_this_month: requests.filter(
        (r) => r.status === "Complete" && r.created_at.startsWith(latestMonth)
      ).length,
    });
  } catch (error) {
    console.error("GET /api/summary failed:", error);
    return Response.json(
      { error: "Could not load the summary. Please try again." },
      { status: 500 }
    );
  }
}
