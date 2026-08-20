import { NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";

export async function POST(req) {
  try {
    const supabase = await createClient();
    const { customer_name, phone, address, items } = await req.json();

    if (!customer_name || !phone || !address || !items?.length) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 },
      );
    }

    // 1. Fetch DB prices & max_purchasable_limits for requested products
    const productIds = items.map((i) => i.id);
    const { data: dbProducts, error: prodErr } = await supabase
      .from("products")
      .select("id, name, price, stock, max_purchasable_limit")
      .in("id", productIds);

    if (prodErr || !dbProducts) throw new Error("Failed to validate items");

    // 2. Fetch past non-cancelled orders for this phone to check cumulative purchase limits
    const { data: pastOrders } = await supabase
      .from("orders")
      .select("id, order_items(product_id, quantity)")
      .eq("phone", phone)
      .neq("status", "cancelled");

    const previousQuantities = {};
    pastOrders?.forEach((order) => {
      order.order_items?.forEach((item) => {
        previousQuantities[item.product_id] =
          (previousQuantities[item.product_id] || 0) + item.quantity;
      });
    });

    // 3. Validate stock & purchase limits
    let totalPrice = 0;
    const orderItemsToInsert = [];

    for (const item of items) {
      const product = dbProducts.find((p) => p.id === item.id);
      if (!product) throw new Error(`Product not found: ${item.id}`);

      if (product.stock < item.quantity) {
        return NextResponse.json(
          { error: `Insufficient stock for ${product.name}` },
          { status: 400 },
        );
      }

      const alreadyBought = previousQuantities[product.id] || 0;
      if (alreadyBought + item.quantity > product.max_purchasable_limit) {
        return NextResponse.json(
          {
            error: `Limit exceeded for ${product.name}. You previously bought ${alreadyBought}, max allowed is ${product.max_purchasable_limit}.`,
          },
          { status: 400 },
        );
      }

      totalPrice += Number(product.price) * item.quantity;
      orderItemsToInsert.push({
        product_id: product.id,
        quantity: item.quantity,
        price_at_time: product.price,
      });
    }

    // 4. Create Order & Order Items
    const orderNumber = `ORD-${Date.now().toString().slice(-6)}`;
    const { data: newOrder, error: orderErr } = await supabase
      .from("orders")
      .insert([
        {
          order_number: orderNumber,
          customer_name,
          phone,
          address,
          total_price: totalPrice,
        },
      ])
      .select()
      .single();

    if (orderErr) throw orderErr;

    const itemsWithOrderId = orderItemsToInsert.map((item) => ({
      ...item,
      order_id: newOrder.id,
    }));

    const { error: itemsErr } = await supabase
      .from("order_items")
      .insert(itemsWithOrderId);

    if (itemsErr) throw itemsErr;

    return NextResponse.json({
      success: true,
      order_number: newOrder.order_number,
      order_id: newOrder.id,
    });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
