// ============================================================================
// Production Atomic Checkout & Variant Stock Deduction Controller
// Uses PostgreSQL Transactions + Conditional Atomic UPDATE to GUARANTEE
// zero overselling and zero negative stock under concurrent traffic.
// ============================================================================

/**
 * POST /api/checkout
 * Body: { customer, email, phone, city, address, paymentMethod, promoCode, items: [{ variantId, sku, qty, custom }] }
 */
export function createCheckoutHandler(pool) {
  return async (req, res) => {
    const { customer, email, phone, city, address, paymentMethod, items = [] } = req.body || {};

    if (!customer || !city || !address || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: 'Missing required customer details or cart items.' });
    }

    // Validate quantities strictly
    for (const item of items) {
      if (!item.variantId || !Number.isInteger(item.qty) || item.qty <= 0) {
        return res.status(400).json({ error: 'Invalid variant or quantity in cart.' });
      }
    }

    // Sort by variantId to eliminate row-lock deadlocks when two carts share items
    const sortedItems = [...items].sort((a, b) => String(a.variantId).localeCompare(String(b.variantId)));

    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      const verifiedLines = [];
      let subtotal = 0;

      for (const line of sortedItems) {
        // ATOMIC conditional deduction:
        // Only succeeds if `stock_qty >= line.qty` right at the row lock!
        // Two simultaneous buyers competing for the last 1 item:
        //   Buyer A gets 1 row updated (stock 1 → 0)
        //   Buyer B gets 0 rows updated → transaction rolls back cleanly with HTTP 409!
        const dec = await client.query(
          `UPDATE product_variants v
           SET stock_qty = v.stock_qty - $1,
               updated_at = NOW()
           FROM products p
           WHERE v.id = $2
             AND v.product_id = p.id
             AND v.is_active = TRUE
             AND v.stock_qty >= $1
           RETURNING
             v.id AS variant_id,
             v.product_id,
             v.sku,
             v.color_name,
             v.size_label,
             v.stock_qty AS remaining_stock,
             p.name AS product_name,
             COALESCE(v.price_override, p.base_price_inr) AS unit_price_inr`,
          [line.qty, line.variantId]
        );

        if (dec.rowCount === 0) {
          // Inspect current remaining stock to send a helpful user-facing error
          const check = await client.query(
            `SELECT sku, color_name, size_label, stock_qty FROM product_variants WHERE id = $1`,
            [line.variantId]
          );
          await client.query('ROLLBACK');

          if (check.rowCount === 0) {
            return res.status(404).json({ error: 'Selected product variant no longer exists.' });
          }
          const v = check.rows[0];
          return res.status(409).json({
            error:
              v.stock_qty === 0
                ? `${v.color_name} / ${v.size_label} (${v.sku}) just went Out of Stock.`
                : `Only ${v.stock_qty} left for ${v.color_name} / ${v.size_label} (${v.sku}). Please adjust your cart.`,
            sku: v.sku,
            availableStock: v.stock_qty,
          });
        }

        const row = dec.rows[0];
        const customFee = line.custom
          ? (line.custom.monogramEnabled && line.custom.monogramText ? 350 : 0) +
            (line.custom.fit === 'Custom Tailored' ? 450 : 0)
          : 0;
        const unitPrice = row.unit_price_inr + customFee;
        subtotal += unitPrice * line.qty;

        verifiedLines.push({
          ...row,
          qty: line.qty,
          unitPrice,
          custom: line.custom || null,
        });
      }

      const shippingInr = subtotal >= 2999 ? 0 : 199;
      const totalInr = subtotal + shippingInr;
      const orderId = `VRE-${Math.floor(10000 + Math.random() * 89999)}`;

      await client.query(
        `INSERT INTO orders (id, customer_name, customer_email, customer_phone, city, address, payment_method, shipping_inr, total_inr, has_custom, status)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)`,
        [
          orderId,
          customer,
          email || null,
          phone || null,
          city,
          address,
          paymentMethod,
          shippingInr,
          totalInr,
          verifiedLines.some((l) => Boolean(l.custom)),
          verifiedLines.some((l) => Boolean(l.custom)) ? 'Tailoring' : 'Pending',
        ]
      );

      for (const l of verifiedLines) {
        await client.query(
          `INSERT INTO order_items (order_id, product_id, variant_id, sku_snapshot, name_snapshot, color_snapshot, size_snapshot, unit_price_inr, qty, custom_json)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
          [
            orderId,
            l.product_id,
            l.variant_id,
            l.sku,
            l.product_name,
            l.color_name,
            l.size_label,
            l.unitPrice,
            l.qty,
            l.custom ? JSON.stringify(l.custom) : null,
          ]
        );
      }

      await client.query('COMMIT');

      return res.status(201).json({
        orderId,
        totalInr,
        shippingInr,
        items: verifiedLines.map((l) => ({
          sku: l.sku,
          remainingStock: l.remaining_stock,
          status: l.remaining_stock === 0 ? 'OUT_OF_STOCK' : l.remaining_stock <= 5 ? 'LOW_STOCK' : 'IN_STOCK',
        })),
      });
    } catch (err) {
      await client.query('ROLLBACK');
      console.error('Atomic checkout failed:', err);
      return res.status(500).json({ error: 'Checkout failed; no stock was deducted.' });
    } finally {
      client.release();
    }
  };
}
