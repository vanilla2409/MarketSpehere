document.addEventListener("DOMContentLoaded", () => {
  const cartItemsEl = document.getElementById("cartItems");
  const cartTotalEl = document.getElementById("cartTotal");
  const checkoutBtn = document.getElementById("checkoutBtn");
  const checkoutMessage = document.getElementById("checkoutMessage");

  async function renderCart() {
    let cart = [];
    const token = localStorage.getItem("mw_token");
    
    if (token) {
        // Logged in: Fetch from Server
        try {
            const res = await fetch(`${API_BASE}/api/cart`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                cart = await res.json();
                // Optional: Update localStorage to match server
                localStorage.setItem("mw_cart", JSON.stringify(cart));
            } else {
                console.warn("Failed to fetch server cart, falling back to local");
                cart = getCart();
            }
        } catch(e) {
            console.error(e);
            cart = getCart();
        }
    } else {
        // Guest: LocalStorage
        cart = getCart();
    }
    
    // Continue with rendering...
    cartItemsEl.innerHTML = "";

    if (!cart.length) {
      cartItemsEl.innerHTML = "<p>Your cart is empty.</p>";
      cartTotalEl.textContent = "0";
      return;
    }

    let total = 0;

    cart.forEach(item => {
      const row = document.createElement("div");
      row.className = "cart-item-row";

      const itemTotal = item.price * item.qty;
      total += itemTotal;

      row.innerHTML = `
        <div class="cart-item-title">${item.title}</div>
        <div>₹${item.price}</div>
        <div>
          <button class="btn" data-action="minus" data-id="${item.id}">−</button>
          <span style="margin: 0 8px;">${item.qty}</span>
          <button class="btn" data-action="plus" data-id="${item.id}">+</button>
        </div>
        <div>₹${itemTotal}</div>
      `;

      cartItemsEl.appendChild(row);
    });

    cartTotalEl.textContent = total;

    // Attach quantity buttons
    cartItemsEl.querySelectorAll("button[data-action]").forEach(btn => {
      btn.addEventListener("click", e => {
        const id = parseInt(e.target.getAttribute("data-id"), 10);
        const action = e.target.getAttribute("data-action");
        updateQuantity(id, action);
      });
    });
  }

  function updateQuantity(productId, action) {
    let cart = getCart();
    const item = cart.find(i => i.id === productId);
    if (!item) return;

    if (action === "plus") {
      item.qty += 1;
    } else if (action === "minus") {
      item.qty -= 1;
      if (item.qty <= 0) {
        cart = cart.filter(i => i.id !== productId);
      }
    }

    saveCart(cart);
    renderCart();

    // Sync to backend if logged in
    const token = localStorage.getItem("mw_token");
    if (token) {
      const newQty = item.qty > 0 ? item.qty : 0;
      
      if (newQty === 0) {
        // Delete from backend
        fetch(`${API_BASE}/api/cart/${productId}`, {
          method: 'DELETE',
          headers: { 'Authorization': `Bearer ${token}` }
        }).then(res => {
          if (res.ok) console.log("✅ Item removed from DB");
          else console.warn("❌ Failed to remove from DB");
        }).catch(err => console.error(err));
      } else {
        // Update quantity in backend
        fetch(`${API_BASE}/api/cart/${productId}`, {
          method: 'PUT',
          headers: { 
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({ quantity: newQty })
        }).then(res => {
          if (res.ok) console.log("✅ Quantity updated in DB");
          else console.warn("❌ Failed to update quantity in DB");
        }).catch(err => console.error(err));
      }
    }
  }

  if (checkoutBtn) {
    checkoutBtn.addEventListener("click", () => {
      const cart = getCart();
      if (!cart.length) {
        checkoutMessage.textContent = "Cart is empty. Add items before placing an order.";
        return;
      }

      // If user has a backend token, call the real checkout API
      const token = localStorage.getItem('mw_token');
      if (!token) {
        checkoutMessage.textContent =
          "Please log in to complete checkout. (Demo mode: add a token to localStorage as 'mw_token' or implement login.)";
        return;
      }

      checkoutMessage.textContent = 'Processing order...';

      fetch(`${API_BASE}/api/checkout`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer ' + token
        },
        body: JSON.stringify({ items: cart })
      })
        .then(res => res.json().then(body => ({ status: res.status, body })))
        .then(({ status, body }) => {
          if (status === 200) {
            // Success!
            saveCart([]);
            renderOrderSummary(body.order_id, cart); // Pass the cart copy we just sent
          } else if (status === 401) {
            checkoutMessage.textContent = 'Unauthorized — please log in.';
          } else {
            checkoutMessage.textContent = 'Checkout failed: ' + (body.error || 'Unknown error');
          }
        })
        .catch(err => {
          console.error(err);
          checkoutMessage.textContent = 'Checkout failed: network error';
        });
    });
  }

  function renderOrderSummary(orderId, items) {
    let total = 0;
    const itemsHtml = items.map(item => {
      total += item.price * item.qty;
      return `
        <div style="display:flex; justify-content:space-between; padding: 5px 0; border-bottom: 1px solid #eee;">
          <span>${item.title} (x${item.qty})</span>
          <span>₹${item.price * item.qty}</span>
        </div>
      `;
    }).join('');

    cartItemsEl.innerHTML = `
      <div style="background: #e6fffa; padding: 20px; border-radius: 8px; text-align: center;">
        <h2 style="color: #008000;">Order Placed Successfully!</h2>
        <p>Order ID: <strong>#${orderId}</strong></p>
        <div style="text-align: left; margin: 20px 0; background: white; padding: 15px; border-radius: 5px;">
          ${itemsHtml}
          <div style="display:flex; justify-content:space-between; margin-top: 10px; font-weight: bold;">
            <span>Total Paid</span>
            <span>₹${total}</span>
          </div>
        </div>
        <p>Your items will be shipped soon.</p>
        <a href="products.html" class="btn btn-primary">Continue Shopping</a>
      </div>
    `;
    cartTotalEl.parentElement.style.display = "none"; // Hide the old total bar
    checkoutBtn.style.display = "none";
    checkoutMessage.innerHTML = "";
  }


  renderCart();
});
