import { getChatGPTUser } from "../chatgpt-auth";

export async function readPatchRequest(request: Request) {
  const user = await getChatGPTUser();
  if (!user) return Response.json({ error: "Sign in to save progress." }, { status: 401 });
  if (!request.headers.get("content-type")?.startsWith("application/json")) {
    return Response.json({ error: "Expected JSON." }, { status: 415 });
  }
  try {
    const text = await request.text();
    if (new TextEncoder().encode(text).length > 64_000) {
      return Response.json({ error: "The update is too large." }, { status: 413 });
    }
    const body: unknown = JSON.parse(text);
    return { userId: user.userId, body };
  } catch {
    return Response.json({ error: "Invalid JSON." }, { status: 400 });
  }
}
