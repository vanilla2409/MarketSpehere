const router = require("express").Router();
const pool = require("../db");
const auth = require("../middleware/auth");

// Add to cart
router.post("/", auth, async (req, res) => {
  const { product_id, quantity } = req.body;
  const qty = quantity || 1;

  try {
    // Upgraded to use cart_items table and handle duplicates
    await pool.query(
      `INSERT INTO cart_items (user_id, product_id, quantity) 
       VALUES (?, ?, ?) 
       ON DUPLICATE KEY UPDATE quantity = quantity + ?`,
      [req.user.user_id, product_id, qty, qty]
    );
    res.json({ success: true });
  } catch (err) {
    console.error("Cart add error:", err);
    res.status(500).json({ error: "Failed to add to cart" });
  }
});

// Get cart
router.get("/", auth, async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT c.user_id, c.product_id, c.quantity as qty, 
              p.title, p.price, pi.image_url as image, p.product_id as id
       FROM cart_items c
       JOIN products p ON c.product_id = p.product_id
       LEFT JOIN product_images pi ON p.product_id = pi.product_id AND pi.display_order = 0
       WHERE c.user_id = ?`,
      [req.user.user_id]
    );

    // Grouping logic if products have multiple images is handled by display_order=0 but verifying structure
    // We map to match the frontend 'cart' structure: { id, title, price, qty, image }
    const cart = rows.map(r => ({
      id: r.id,
      title: r.title,
      price: parseFloat(r.price),
      qty: r.qty,
      image: r.image || 'placeholder.jpg' 
    }));

    res.json(cart);
  } catch (err) {
    console.error("Cart get error:", err);
    res.status(500).json({ error: "Failed to fetch cart" });
  }
});

// UPDATE cart item quantity (set to exact value)
router.put("/:product_id", auth, async (req, res) => {
  const { quantity } = req.body;
  
  try {
    if (quantity <= 0) {
      // If quantity is 0 or negative, delete the item
      await pool.query(
        "DELETE FROM cart_items WHERE user_id = ? AND product_id = ?",
        [req.user.user_id, req.params.product_id]
      );
    } else {
      // Update to exact quantity
      await pool.query(
        "UPDATE cart_items SET quantity = ? WHERE user_id = ? AND product_id = ?",
        [quantity, req.user.user_id, req.params.product_id]
      );
    }
    res.json({ success: true });
  } catch (err) {
    console.error("Cart update error:", err);
    res.status(500).json({ error: "Failed to update cart" });
  }
});

// DELETE item from cart
router.delete("/:product_id", auth, async (req, res) => {
  try {
    await pool.query(
      "DELETE FROM cart_items WHERE user_id = ? AND product_id = ?",
      [req.user.user_id, req.params.product_id]
    );
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: "Failed to delete item" });
  }
});

module.exports = router;
