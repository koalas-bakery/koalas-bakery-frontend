import { NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";
import { requireAdmin } from "@/utils/supabase/auth";

export async function GET() {
  try {
    await requireAdmin();
    const supabase = createClient();

    const { data, error } = await supabase
      .from("orders")
      .select("*, order_items(*, products(*))")
      .order("created_at", { ascending: false });

    if (error) throw error;
    return NextResponse.json(data);
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 401 });
  }
}

export async function POST(req) {
  try {
    const body = await req.json();
    const { customer_name, phone, address, items } = body;

    if (
      !customer_name?.trim() ||
      !phone?.trim() ||
      !address?.trim() ||
      !Array.isArray(items) ||
      items.length === 0
    ) {
      return NextResponse.json(
        { error: "Malformed payload missing required fields." },
        { status: 400 },
      );
    }

    const supabase = createClient();
    const productIds = items.map((i) => i.id);

    const { data: dbProducts, error: prodErr } = await supabase
      .from("products")
      .select("id, name, price, max_limit")
      .in("id", productIds);

    if (prodErr || !dbProducts.length) {
      throw new Error("Failed to verify product inventory.");
    }

    let total_price = 0;
    const validItems = [];

    for (const item of items) {
      if (typeof item.quantity !== "number" || item.quantity <= 0) {
        return NextResponse.json(
          { error: "Invalid quantity detected." },
          { status: 400 },
        );
      }

      const dbProd = dbProducts.find((p) => p.id === item.id);
      if (!dbProd) {
        return NextResponse.json(
          { error: `Product ID ${item.id} does not exist.` },
          { status: 400 },
        );
      }

      if (item.quantity > dbProd.max_limit) {
        return NextResponse.json(
          { error: `Quantity limit exceeded for ${dbProd.name}.` },
          { status: 400 },
        );
      }

      total_price += dbProd.price * item.quantity;
      validItems.push({
        product_id: dbProd.id,
        quantity: item.quantity,
        price_at_time: dbProd.price,
      });
    }

    const { data: order, error: orderErr } = await supabase
      .from("orders")
      .insert({ customer_name, phone, address, total_price, status: "placed" })
      .select("id")
      .single();

    if (orderErr) throw orderErr;

    const itemsToInsert = validItems.map((vi) => ({
      ...vi,
      order_id: order.id,
    }));
    const { error: itemsErr } = await supabase
      .from("order_items")
      .insert(itemsToInsert);

    if (itemsErr) {
      await supabase.from("orders").delete().eq("id", order.id);
      throw itemsErr;
    }

    return NextResponse.json({ success: true, orderId: order.id });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
