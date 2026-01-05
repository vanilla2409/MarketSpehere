// Clear cart for all users or a specific user
require('dotenv').config();
const pool = require('./db');

async function clearCart() {
  const args = process.argv.slice(2);
  const userId = args[0]; // Optional: pass user_id as argument

  try {
    if (userId) {
      console.log(`🗑️  Clearing cart for user_id: ${userId}`);
      await pool.query('DELETE FROM cart_items WHERE user_id = ?', [userId]);
      console.log(`✅ Cart cleared for user ${userId}`);
    } else {
      console.log('🗑️  Clearing ALL carts...');
      await pool.query('DELETE FROM cart_items');
      console.log('✅ All cart_items cleared');
    }
    
    // Show current state
    const [rows] = await pool.query('SELECT * FROM cart_items');
    console.log('\nCurrent cart_items:', rows.length > 0 ? rows : 'Empty');
    
  } catch (err) {
    console.error('❌ Error:', err.message);
  } finally {
    process.exit();
  }
}

clearCart();
