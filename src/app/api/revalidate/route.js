import { revalidatePath, revalidateTag } from "next/cache";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request) {
  const expectedSecret = process.env.REVALIDATION_SECRET;
  const providedSecret = request.headers.get("authorization");

  if (!expectedSecret || providedSecret !== `Bearer ${expectedSecret}`) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    // Expire the cached product summaries immediately.
    revalidateTag("product-summaries", {
      expire: 0,
    });

    // Invalidate the rendered homepage (HTML + RSC).
    revalidatePath("/");
    revalidatePath("/sitemap.xml");

    return Response.json({
      success: true,
      revalidated: "/",
    });
  } catch (error) {
    console.error("Homepage revalidation failed:", error);

    return Response.json(
      { error: "Cache revalidation failed." },
      { status: 500 },
    );
  }
}
