import { headers } from "next/headers";

export async function requireAdmin() {
  const headersList = await headers();
  const authHeader = headersList.get("authorization");

  if (authHeader !== `Bearer ${process.env.BAKERY_ADMIN_SECRET}`) {
    throw new Error("Unauthorized");
  }
}
