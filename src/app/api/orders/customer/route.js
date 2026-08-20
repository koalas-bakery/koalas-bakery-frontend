import { NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";

export async function POST(req) {
  try {
    const supabase = await createClient();
    const { phone, order_number } = await req.json();

    if (!phone || !order_number) {
      return NextResponse.json(
        { error: "Missing parameters" },
        { status: 400 },
      );
    }

    const { data, error } = await supabase
      .from("orders")
      .select(
        `
        *,
        order_items (
          quantity,
          price_at_time,
          products (name, type, size, image_url)
        )
      `,
      )
      .eq("phone", phone)
      .eq("order_number", order_number)
      .single();

    if (error || !data) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true, order: data });
  } catch (err) {
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
