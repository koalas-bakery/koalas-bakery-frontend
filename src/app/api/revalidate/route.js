import { revalidatePath, revalidateTag } from "next/cache";

export async function POST(request) {
  const expectedSecret = process.env.REVALIDATION_SECRET;
  const providedSecret = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "");

  if (!expectedSecret || providedSecret !== expectedSecret) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  let payload;
  try {
    payload = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const path = typeof payload?.path === "string" ? payload.path : "/";
  revalidateTag("products", "max");
  revalidatePath(path);

  return Response.json({ revalidated: true, path });
}
