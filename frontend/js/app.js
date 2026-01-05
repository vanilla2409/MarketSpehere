// ---------- Configuration ----------
const API_BASE = "http://localhost:5000"; // Ensure this matches your backend port

// ---------- Common mock data removed for backend integration ----------
// const mockProducts = [...];

// ---------- Cart helpers ----------
function getCart() {
  const raw = localStorage.getItem("mw_cart");
  return raw ? JSON.parse(raw) : [];
}

function saveCart(cart) {
  localStorage.setItem("mw_cart", JSON.stringify(cart));
  updateNavCartCount();
}

function addToCart(product) {
  // Modified to take product object directly since we don't have global lookup
  if (!product) return;

  let cart = getCart();
  const existing = cart.find(item => item.id === product.id);
  if (existing) {
    existing.qty += 1;
  } else {
    // Ensure we store minimal data needed for cart
    cart.push({ 
      id: product.id, 
      title: product.title, 
      price: parseFloat(product.price), 
      qty: 1,
      image: product.image 
    });
  }
  saveCart(cart);
  alert("Added to cart: " + product.title);

  // Sync to Backend if logged in
  const token = localStorage.getItem("mw_token");
  if (token) {
    fetch(`${API_BASE}/api/cart`, {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ product_id: product.id, quantity: 1 })
    }).then(res => {
        if(res.ok) console.log("✅ Cart synced to DB");
        else console.warn("❌ Cart sync failed");
    }).catch(err => console.error(err));
  }
}

function updateNavCartCount() {
  const el = document.getElementById("navCartCount");
  if (!el) return;
  const cart = getCart();
  const count = cart.reduce((sum, item) => sum + item.qty, 0);
  el.textContent = count;
}

// ---------- Auth helpers (demo Buyer/Seller login) ----------
// ---------- Auth helpers ----------
function getCurrentUser() {
  const raw = localStorage.getItem("mw_user");
  try {
    return raw ? JSON.parse(raw) : null;
  } catch (e) {
    return null;
  }
}

function clearCurrentUser() {
  localStorage.removeItem("mw_user");
  localStorage.removeItem("mw_token");
  updateAuthLink();
  window.location.href = "index.html";
}

function updateAuthLink() {
  const link = document.getElementById("navAuthLink");
  if (!link) return;

  const user = getCurrentUser();
  if (user) {
    link.textContent = `Logout (${user.name})`; // Display real name
    link.href = "#"; 
    
    // If user is seller, maybe add a link to seller page if not already there?
    // For now, just ensuring logout works
  } else {
    link.textContent = "Login";
    link.href = "login.html";
  }
}

// ---------- Initial setup ----------
document.addEventListener("DOMContentLoaded", () => {
  updateNavCartCount();
  updateAuthLink();

  const authLink = document.getElementById("navAuthLink");
  if (authLink) {
    authLink.addEventListener("click", (e) => {
      const user = getCurrentUser();
      if (user) {
        e.preventDefault();
        clearCurrentUser();
        alert("Logged out (demo).");
        window.location.href = "index.html";
      }
      // If not logged in, it will go to login.html as normal
    });
  }

  checkServerStatus();
});

async function checkServerStatus() {
  try {
    const res = await fetch(`${API_BASE}/`);
    if (res.ok) {
      console.log("✅ Backend is connected");
      const banner = document.getElementById("server-status-banner");
      if (banner) banner.remove();
    }
  } catch (err) {
    console.warn("Backend not reachable");
    showServerDownBanner();
  }
}

function showServerDownBanner() {
  if (document.getElementById("server-status-banner")) return;

  const banner = document.createElement("div");
  banner.id = "server-status-banner";
  banner.style.position = "fixed";
  banner.style.top = "0";
  banner.style.left = "0";
  banner.style.width = "100%";
  banner.style.backgroundColor = "#ff4444";
  banner.style.color = "white";
  banner.style.textAlign = "center";
  banner.style.padding = "10px";
  banner.style.zIndex = "10000";
  banner.style.fontWeight = "bold";
  banner.innerHTML = `
    ⚠️ Backend Server is Offline. 
    <span style="font-weight:normal; margin-left:10px;">
      Please run <code>start_app.bat</code> from your project folder to enable Login/Register.
    </span>
    <button onclick="this.parentElement.remove()" style="margin-left:15px; background:none; border:1px solid white; color:white; cursor:pointer; padding:2px 5px;">Dismiss</button>
  `;
  document.body.prepend(banner);
}
