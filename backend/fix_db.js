const pool = require("./db");

async function fix() {
  console.log("🔧 Fixing Database...");
  try {
    // Create audit_log table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS audit_log (
        log_id INT AUTO_INCREMENT PRIMARY KEY,
        event_type VARCHAR(50),
        details JSON,
        logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB;
    `);
    console.log("✅ audit_log table created (if not existed).");

  } catch (err) {
    console.error("❌ Fix failed:", err);
  } finally {
    process.exit();
  }
}

fix();
