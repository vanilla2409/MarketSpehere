/***********************
 MarketSphere app.js
 Common utilities
***********************/

// API base (defined ONCE)
const API_BASE = `http://${window.location.hostname}:5000/api`;

// Cart helpers (safe even if unused now)
function getCart() {
  const raw = localStorage.getItem("cart");
  return raw ? JSON.parse(raw) : [];
}

function saveCart(cart) {
  localStorage.setItem("cart", JSON.stringify(cart));
}

function addToCart(productId) {
  const cart = getCart();
  const existing = cart.find(i => i.productId === productId);

  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ productId, qty: 1 });
  }

  saveCart(cart);
  alert("Added to cart (demo)");
}
