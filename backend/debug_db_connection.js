require('dotenv').config();
const mysql = require('mysql2/promise');

async function testConnection() {
  console.log("--- Starting Database Connection Verification ---");
  console.log(`DB_HOST: ${process.env.DB_HOST}`);
  console.log(`DB_USER: ${process.env.DB_USER}`);
  console.log(`DB_NAME: ${process.env.DB_NAME}`);
  // Do not print password
  
  try {
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASS || '',
      database: process.env.DB_NAME || 'marketsphere'
    });
    
    console.log("✅ Successfully connected to MySQL!");
    
    // Check tables
    const [tables] = await connection.query("SHOW TABLES");
    console.log("Existing Tables:", tables.map(t => Object.values(t)[0]));
    
    // Check users count
    try {
        const [rows] = await connection.query("SELECT COUNT(*) as count FROM users");
        console.log(`✅ 'users' table exists. Current user count: ${rows[0].count}`);
        
        // Check if we can insert
        // We won't actually insert garbage, just checking selecting implies read access.
        // If user says "not updating", let's see if we can read the latest user.
        const [users] = await connection.query("SELECT user_id, email, is_seller FROM users ORDER BY user_id DESC LIMIT 3");
        console.log("Latest 3 users in DB:", users);
        
    } catch (err) {
        console.error("❌ Error querying 'users' table. Does it exist?", err.message);
    }

    await connection.end();
    
  } catch (err) {
    console.error("❌ Database Connection FAILED:", err.message);
    if (err.code === 'ER_ACCESS_DENIED_ERROR') {
        console.log("\n💡 Check your DB_USER and DB_PASS in .env.");
    } else if (err.code === 'ECONNREFUSED') {
        console.log("\n💡 Is MySQL server running? It seems unreachable on " + (process.env.DB_HOST || 'localhost'));
    } else if (err.code === 'ER_BAD_DB_ERROR') {
        console.log(`\n💡 Database '${process.env.DB_NAME || 'marketsphere'}' does not exist. You might need to create it.`);
    }
  }
}

testConnection();
