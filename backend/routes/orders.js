const router = require("express").Router();
const pool = require("../db");
const auth = require("../middleware/auth");

router.get("/", auth, async (req, res) => {
  const [orders] = await pool.query(
    "SELECT * FROM orders WHERE buyer_id=?",
    [req.user.user_id]
  );
  res.json(orders);
});

// GET seller's incoming orders
router.get("/sales", auth, async (req, res) => {
  try {
    const sql = `
      SELECT 
        oi.order_id,
        oi.quantity,
        oi.unit_price,
        p.title AS product_name,
        o.placed_at,
        u.name AS buyer_name,
        o.order_status
      FROM order_items oi
      JOIN orders o ON oi.order_id = o.order_id
      JOIN products p ON oi.product_id = p.product_id
      JOIN users u ON o.buyer_id = u.user_id
      WHERE oi.seller_id = ?
      ORDER BY o.placed_at DESC
    `;
    const [rows] = await pool.query(sql, [req.user.user_id]);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

module.exports = router;
