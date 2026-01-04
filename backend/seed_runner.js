const fs = require('fs');
const path = require('path');
const pool = require('./db');

async function seed() {
  try {
    const seedSql = fs.readFileSync(path.join(__dirname, '../DB/seed.sql'), 'utf8');
    // Split by semicolon vs running all at once? 
    // mysql2 'multipleStatements: true' is enabled in db.js
    
    console.log('Running seed...');
    await pool.query(seedSql);
    console.log('Seed completed successfully!');
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

seed();
