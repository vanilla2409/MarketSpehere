document.addEventListener("DOMContentLoaded", () => {
  const user = getCurrentUser();
  const token = localStorage.getItem("mw_token");

  // Protect Route
  if (!user || !token || !user.is_seller) {
    alert("Access Denied: You must be a logged-in seller to view this page.");
    window.location.href = "index.html";
    return;
  }

  // Set User Name
  const nameEl = document.getElementById("sellerName");
  if (nameEl) nameEl.textContent = user.name;

  // Handle Add Product
  const form = document.getElementById("addProductForm");
  const msgEl = document.getElementById("sellerMessage");

  // Load Seller Products
  async function loadSellerProducts() {
    const grid = document.getElementById("sellerProductsGrid");
    if (!grid) return;

    try {
      const res = await fetch(`${API_BASE}/api/products?seller_id=${user.user_id}`);
      if (!res.ok) throw new Error("Failed to load products");
      const products = await res.json();

      if (products.length === 0) {
        grid.innerHTML = "<p>You haven't listed any products yet.</p>";
        return;
      }

      grid.innerHTML = "";
      products.forEach(p => {
        const div = document.createElement("div");
        div.className = "product-card";
        div.innerHTML = `
          <h3>${p.title}</h3>
          <p>₹${p.price}</p>
          <p>Stock: ${p.quantity}</p>
          <p><small>${p.description || ''}</small></p>
        `;
        grid.appendChild(div);
      });
    } catch (err) {
      console.error(err);
      grid.innerHTML = "<p>Error loading products.</p>";
    }
  }

  // Load Seller Sales
  async function loadSellerSales() {
    const list = document.getElementById("sellerSalesList");
    if (!list) return;

    try {
      const res = await fetch(`${API_BASE}/api/orders/sales`, {
        headers: { 'Authorization': 'Bearer ' + token }
      });
      if (!res.ok) throw new Error("Failed to load sales");
      const sales = await res.json();

      if (sales.length === 0) {
        list.innerHTML = "<p>No sales yet.</p>";
        return;
      }

      let html = '<table style="width:100%; border-collapse: collapse; margin-top:10px;">';
      html += '<thead><tr style="background:#f9f9f9; text-align:left;"><th style="padding:8px;">Order #</th><th style="padding:8px;">Product</th><th style="padding:8px;">Qty</th><th style="padding:8px;">Total</th><th style="padding:8px;">Buyer</th><th style="padding:8px;">Date</th></tr></thead><tbody>';
      
      sales.forEach(s => {
        const date = new Date(s.placed_at).toLocaleDateString();
        const total = s.quantity * s.unit_price;
        html += `
          <tr style="border-bottom:1px solid #eee;">
            <td style="padding:8px;">${s.order_id}</td>
            <td style="padding:8px;">${s.product_name}</td>
            <td style="padding:8px;">${s.quantity}</td>
            <td style="padding:8px;">₹${total}</td>
            <td style="padding:8px;">${s.buyer_name} (User #${s.order_status /** just using status field if needed, usually buyer_id not in query */ || ''})</td> 
            <td style="padding:8px;">${date}</td>
          </tr>
        `;
      });
      html += '</tbody></table>';
      
      list.innerHTML = html;

    } catch (err) {
      console.error(err);
      list.innerHTML = "<p>Error loading sales.</p>";
    }
  }

  // Initial Load
  loadSellerProducts();
  loadSellerSales();

  // Update existing form submit to reload list
  if (form) {
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      msgEl.textContent = "Publishing...";
      msgEl.style.color = "blue";

      const productData = {
        name: document.getElementById("prodTitle").value,
        price: parseFloat(document.getElementById("prodPrice").value),
        stock: parseInt(document.getElementById("prodStock").value, 10),
        description: document.getElementById("prodDesc").value,
        image: document.getElementById("prodImage").value
      };

      try {
        const res = await fetch(`${API_BASE}/api/products`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + token
          },
          body: JSON.stringify(productData)
        });

        const data = await res.json();

        if (!res.ok) throw new Error(data.error || 'Failed to publish product');

        msgEl.textContent = "Product published successfully!";
        msgEl.style.color = "green";
        form.reset();
        
        // Reload list
        loadSellerProducts();

      } catch (err) {
        console.error(err);
        msgEl.textContent = err.message;
        msgEl.style.color = "red";
      }
    });
  }
});
