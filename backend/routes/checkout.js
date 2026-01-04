const router = require("express").Router();
const pool = require("../db");
const auth = require("../middleware/auth");

router.post("/", auth, async (req, res) => {
  const conn = await pool.getConnection();

  try {
    const { items } = req.body;
    
    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: "Cart is empty or invalid format" });
    }

    await conn.beginTransaction();

    // 1. Validate items and Calculate total
    // We must fetch prices from DB to avoid client-side price manipulation
    let total = 0;
    const finalItems = [];

    for (const item of items) {
       const [rows] = await conn.query("SELECT price, quantity, seller_id FROM products WHERE product_id = ?", [item.id]);
       if (!rows.length) {
         throw new Error(`Product ${item.id} not found`);
       }
       const product = rows[0];
       
       if (product.quantity < item.qty) {
         throw new Error(`Insufficient stock for product ${item.id}`);
       }
       
       total += product.price * item.qty;
       finalItems.push({
         product_id: item.id,
         quantity: item.qty,
         price: product.price,
         seller_id: product.seller_id
       });
    }

    // 3. Create order
    const [orderResult] = await conn.query(
      "INSERT INTO orders (buyer_id, total_amount) VALUES (?, ?)",
      [req.user.user_id, total]
    );

    const orderId = orderResult.insertId;

    // 4. Insert order items + update stock
    for (const item of finalItems) {
      await conn.query(
        "INSERT INTO order_items (order_id, product_id, seller_id, quantity, unit_price) VALUES (?, ?, ?, ?, ?)",
        [orderId, item.product_id, item.seller_id, item.quantity, item.price]
      );

      await conn.query(
        "UPDATE products SET quantity = quantity - ? WHERE product_id = ?",
        [item.quantity, item.product_id]
      );
    }

    // 5. No need to clear DB cart as we use localStorage


    await conn.commit();
    res.json({ success: true, order_id: orderId });

  } catch (err) {
    await conn.rollback();
    console.error(err);
    res.status(500).json({ error: "Checkout failed" });
  } finally {
    conn.release();
  }
});

module.exports = router;
