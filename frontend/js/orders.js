document.addEventListener("DOMContentLoaded", async () => {
  const container = document.getElementById("ordersList");
  const token = localStorage.getItem("mw_token");

  if (!token) {
    container.innerHTML = "<p>Please <a href='login.html'>login</a> to view your orders.</p>";
    return;
  }

  try {
    const res = await fetch(`${API_BASE}/api/orders`, {
      headers: { 'Authorization': 'Bearer ' + token }
    });

    if (!res.ok) throw new Error("Failed to fetch orders");

    const orders = await res.json();

    if (orders.length === 0) {
      container.innerHTML = "<p>No orders found.</p>";
      return;
    }

    // Sort by Date Descending
    orders.sort((a, b) => new Date(b.placed_at) - new Date(a.placed_at));

    let html = "";
    orders.forEach(order => {
      const date = new Date(order.placed_at).toLocaleDateString() + " " + new Date(order.placed_at).toLocaleTimeString();
      html += `
        <div style="background: white; padding: 20px; border-radius: 8px; margin-bottom: 20px; border: 1px solid #eee;">
          <div style="display:flex; justify-content:space-between; border-bottom:1px solid #eee; padding-bottom:10px; margin-bottom:10px;">
            <div>
              <strong>Order #${order.order_id}</strong><br>
              <span style="color:#666; font-size: 0.9em;">${date}</span>
            </div>
            <div style="text-align:right;">
              <span style="font-size: 1.2em; font-weight: bold;">₹${order.total_amount}</span><br>
              <span style="background: #e6fffa; color: #008000; padding: 2px 8px; border-radius: 4px; font-size: 0.8em;">${order.order_status}</span>
            </div>
          </div>
          <!-- We could strictly show items here if we fetched them. For now, just summary. -->
          <p style="color:#888;">Items are processed and shipped by the respective sellers.</p>
        </div>
      `;
    });

    container.innerHTML = html;

  } catch (err) {
    console.error(err);
    container.innerHTML = "<p>Error loading orders.</p>";
  }
});
