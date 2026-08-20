import { NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";
import { requireAdmin } from "@/utils/supabase/auth";

export async function GET() {
  try {
    const supabase = createClient();
    const { data, error } = await supabase
      .from("products")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) throw error;
    return NextResponse.json(data);
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    await requireAdmin();
    const body = await req.json();
    const { name, type, price, stock, max_limit } = body;

    if (
      typeof name !== "string" ||
      !name.trim() ||
      typeof type !== "string" ||
      !type.trim() ||
      typeof price !== "number" ||
      price < 0 ||
      typeof stock !== "number" ||
      stock < 0 ||
      typeof max_limit !== "number" ||
      max_limit < 1
    ) {
      return NextResponse.json(
        { error: "Invalid data types or missing fields." },
        { status: 400 },
      );
    }

    const supabase = createClient();
    const { data, error } = await supabase
      .from("products")
      // Explicitly map fields here so malicious payload keys are ignored
      .insert({ name, type, price, stock, max_limit })
      .select()
      .single();

    if (error) throw error;
    return NextResponse.json(data);
  } catch (err) {
    return NextResponse.json(
      { error: err.message },
      { status: err.message === "Unauthorized" ? 401 : 500 },
    );
  }
}
