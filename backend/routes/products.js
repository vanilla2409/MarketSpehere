const router = require("express").Router();
const pool = require("../db");
const auth = require("../middleware/auth");
const roleCheck = require("../middleware/roleCheck");

// -------------------------
// GET all active products (PUBLIC)
// -------------------------// Get all products (with optional seller_id filter)
router.get("/", async (req, res) => {
  try {
    const { seller_id } = req.query;
    let sql = `
      SELECT 
        p.product_id AS id,
        p.title,
        p.price,
        p.quantity,
        c.name AS category,
        (SELECT image_url FROM product_images WHERE product_id = p.product_id ORDER BY display_order ASC LIMIT 1) AS image,
        (SELECT AVG(rating) FROM reviews WHERE product_id = p.product_id) AS rating
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.category_id
      WHERE p.is_active = 1
    `;
    
    const params = [];
    if (seller_id) {
      sql += " AND p.seller_id = ?";
      params.push(seller_id);
    }
    
    sql += " ORDER BY p.created_at DESC";

    const [rows] = await pool.query(sql, params);
    
    // Format rating to be a number (it might come back as string from AVG) and handle null image
    const formatted = rows.map(row => ({
      ...row,
      rating: row.rating ? parseFloat(row.rating) : 0,
      image: row.image || 'https://placehold.co/300x200?text=No+Image'
    }));

    res.json(formatted);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

// -------------------------
// GET single product by ID (PUBLIC)
// -------------------------
router.get("/:id", async (req, res) => {
  try {
    const product_id = req.params.id;
    const sql = `
      SELECT 
        p.product_id AS id,
        p.seller_id,
        p.title,
        p.description,
        p.price,
        p.quantity,
        c.name AS category,
        (SELECT image_url FROM product_images WHERE product_id = p.product_id ORDER BY display_order ASC LIMIT 1) AS image,
        (SELECT AVG(rating) FROM reviews WHERE product_id = p.product_id) AS rating
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.category_id
      WHERE p.product_id = ? AND p.is_active = 1
    `;
    
    const [rows] = await pool.query(sql, [product_id]);

    if (!rows.length) {
      return res.status(404).json({ error: "Product not found" });
    }

    const product = rows[0];
    product.rating = product.rating ? parseFloat(product.rating) : 0;
    product.image = product.image || 'https://placehold.co/300x200?text=No+Image';

    res.json(product);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

// -------------------------
// POST create product (SELLER ONLY)
// -------------------------
router.post("/", auth, roleCheck("seller"), async (req, res) => {
  try {
    const { name, description, price, stock, image } = req.body;

    if (!name || price === undefined || stock === undefined) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    const sql = `
      INSERT INTO products (title, description, price, quantity, is_active, seller_id, category_id)
      VALUES (?, ?, ?, ?, 1, ?, 1) 
    `;
    // Hardcoding category_id=1 (Electronics) for now as UI doesn't have selector yet, 
    // and seller_id from auth token

    const [result] = await pool.query(sql, [
      name,
      description || null,
      price,
      stock,
      req.user.user_id
    ]);

    const product_id = result.insertId;

    // Insert Image if provided
    if (image) {
      await pool.query(
        "INSERT INTO product_images (product_id, image_url, display_order) VALUES (?, ?, 0)",
        [product_id, image]
      );
    }

    res.status(201).json({
      success: true,
      product_id: product_id
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

// -------------------------
// PUT update product (SELLER ONLY)
// -------------------------
router.put("/:id", auth, roleCheck("seller"), async (req, res) => {
  try {
    const product_id = req.params.id;
    const { name, description, price, stock } = req.body;

    const [check] = await pool.query(
      "SELECT product_id FROM products WHERE product_id = ? AND is_active = 1",
      [product_id]
    );

    if (!check.length) {
      return res.status(404).json({ error: "Product not found" });
    }

    await pool.query(
      `
      UPDATE products
      SET title=?, description=?, price=?, quantity=?
      WHERE product_id=?
      `,
      [name, description, price, stock, product_id]
    );

    res.json({ success: true });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

// -------------------------
// DELETE product (SOFT DELETE)
// -------------------------
router.delete("/:id", auth, roleCheck("seller"), async (req, res) => {
  try {
    const product_id = req.params.id;

    const [check] = await pool.query(
      "SELECT product_id FROM products WHERE product_id = ? AND is_active = 1",
      [product_id]
    );

    if (!check.length) {
      return res.status(404).json({ error: "Product not found" });
    }

    await pool.query(
      "UPDATE products SET is_active = 0 WHERE product_id = ?",
      [product_id]
    );

    res.json({ success: true });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

module.exports = router;
