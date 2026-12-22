import { addRequest, getRequests } from "../../../lib/requests";
import { validateNewRequest } from "../../../lib/validation";

// Read the data on every call instead of freezing the response at build time.
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    return Response.json({ requests: await getRequests() });
  } catch (error) {
    console.error("GET /api/requests failed:", error);
    return Response.json(
      { error: "Could not load requests. Please try again." },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json(
      { error: "The request could not be read. Please try again." },
      { status: 400 }
    );
  }

  try {
    const { fields, errors } = validateNewRequest(body);
    if (errors.length > 0) {
      return Response.json({ error: errors.join(" ") }, { status: 400 });
    }

    const saved = await addRequest(fields);
    return Response.json({ request: saved }, { status: 201 });
  } catch (error) {
    console.error("POST /api/requests failed:", error);
    return Response.json(
      { error: "Could not save the request. Please try again." },
      { status: 500 }
    );
  }
}
