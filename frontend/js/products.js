/***********************
 MarketSphere products
***********************/

let PRODUCTS = [];

document.addEventListener("DOMContentLoaded", () => {
  const grid = document.getElementById("productsGrid");

  if (!grid) return;

  loadProducts();

  async function loadProducts() {
    try {
      const res = await fetch(`${API_BASE}/products`);
      const data = await res.json();

      PRODUCTS = data.map(p => ({
        id: p.product_id,
        title: p.title,
        price: p.price,
        image:
          "https://via.placeholder.com/300x200?text=" +
          encodeURIComponent(p.title)
      }));

      renderProducts(PRODUCTS);
    } catch (err) {
      console.error("Failed to load products", err);
      grid.innerHTML = "<p>Backend not reachable.</p>";
    }
  }

  function renderProducts(list) {
    grid.innerHTML = "";

    if (!list.length) {
      grid.innerHTML = "<p>No products found.</p>";
      return;
    }

    list.forEach(p => {
      const card = document.createElement("div");
      card.className = "product-card";

      card.innerHTML = `
        <img src="${p.image}" alt="${p.title}">
        <h3>${p.title}</h3>
        <p>₹${p.price}</p>
        <button class="btn btn-primary">Add to Cart</button>
      `;

      card.querySelector("button").onclick = () => addToCart(p.id);
      grid.appendChild(card);
    });
  }
});
