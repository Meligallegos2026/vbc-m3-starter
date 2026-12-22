import { updateStatus } from "../../../../lib/requests";
import { validateStatus } from "../../../../lib/validation";

export async function PATCH(request, { params }) {
  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json(
      { error: "The update could not be read. Please try again." },
      { status: 400 }
    );
  }

  try {
    const error = validateStatus(body?.status);
    if (error) {
      return Response.json({ error }, { status: 400 });
    }

    const { id } = await params;
    const updated = await updateStatus(id, body.status);
    if (!updated) {
      return Response.json(
        { error: "That request could not be found." },
        { status: 404 }
      );
    }
    return Response.json({ request: updated });
  } catch (error) {
    console.error("PATCH /api/requests/[id] failed:", error);
    return Response.json(
      { error: "Could not update that status. Please try again." },
      { status: 500 }
    );
  }
}
