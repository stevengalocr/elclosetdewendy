import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

export async function POST(request) {
  try {
    const { businessId, customer, items, total } = await request.json();

    if (!businessId || !customer || !items || !Array.isArray(items)) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const serviceKey  = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!supabaseUrl || !serviceKey) {
      return NextResponse.json({ error: 'Supabase not configured' }, { status: 503 });
    }

    const sb = createClient(supabaseUrl, serviceKey);

    /* Verify business is active (BilBildin requirement) */
    const { data: biz } = await sb
      .from('businesses')
      .select('status')
      .eq('id', businessId)
      .single();

    if (!biz || biz.status !== 'active') {
      return NextResponse.json({ error: 'Tienda no disponible' }, { status: 403 });
    }

    /* Build order items payload */
    const orderItems = items.map((item) => ({
      product_id: item.id,
      name:       item.name,
      brand:      item.brand ?? null,
      size:       item.size  ?? null,
      label:      item.label,
      price:      item.price,
      qty:        1,
    }));

    /* Create order in BilBildin's orders table */
    const { data: order, error: orderErr } = await sb
      .from('orders')
      .insert({
        business_id:       businessId,
        customer_name:     customer.name,
        customer_phone:    customer.phone,
        shipping_province: customer.province  ?? null,
        shipping_canton:   customer.canton    ?? null,
        shipping_address:  customer.address   ?? null,
        notes:             customer.notes     ?? null,
        payment_method:    customer.payment   ?? 'whatsapp',
        total_amount:      total,
        status:            'pending',
        items:             orderItems,
      })
      .select('id')
      .single();

    if (orderErr) {
      console.error('[orders] insert error:', orderErr);
      return NextResponse.json({ error: orderErr.message }, { status: 500 });
    }

    /* Decrement stock + create inventory_movements per item */
    await Promise.allSettled(
      items
        .filter((item) => item.id && !String(item.id).startsWith('demo-'))
        .map(async (item) => {
          const { data: prod } = await sb
            .from('products')
            .select('stock_quantity')
            .eq('id', item.id)
            .single();

          if (!prod) return;

          const newStock = Math.max(0, (prod.stock_quantity ?? 0) - 1);

          await Promise.all([
            sb.from('products')
              .update({ stock_quantity: newStock })
              .eq('id', item.id),

            sb.from('inventory_movements')
              .insert({
                product_id:  item.id,
                business_id: businessId,
                type:        'sale',
                quantity:    -1,
                order_id:    order.id,
                notes:       `Venta — Pedido ${order.id.slice(-6).toUpperCase()}`,
              }),
          ]);
        })
    );

    return NextResponse.json({ orderId: order.id, success: true });

  } catch (err) {
    console.error('[orders] unexpected error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
