// Home page product listing + search/filter + product detail page

// Global to hold fetched products for filtering
let allProducts = [];

document.addEventListener("DOMContentLoaded", async () => {
  const productsGrid = document.getElementById("productsGrid");
  const searchInput = document.getElementById("searchInput");
  const categoryFilter = document.getElementById("categoryFilter");
  const productDetail = document.getElementById("productDetail");

  // =========================================
  // HOME PAGE: Product Listing
  // =========================================
  if (productsGrid) {
    try {
      const res = await fetch(`${API_BASE}/api/products`);
      if (!res.ok) throw new Error("Failed to fetch products");
      allProducts = await res.json();
      renderProducts(allProducts);
    } catch (err) {
      console.error(err);
      productsGrid.innerHTML = "<p>Error loading products. Please try again later.</p>";
    }

    // Filter Listeners
    if (searchInput) searchInput.addEventListener("input", applyFilters);
    if (categoryFilter) categoryFilter.addEventListener("change", applyFilters);
  }

  // =========================================
  // DETAIL PAGE: Single Product
  // =========================================
  if (productDetail) {
    const params = new URLSearchParams(window.location.search);
    const id = params.get("id");

    if (!id) {
      productDetail.innerHTML = "<p>No product specified.</p>";
      return;
    }

    try {
      const res = await fetch(`${API_BASE}/api/products/${id}`);
      if (!res.ok) {
        if (res.status === 404) {
            productDetail.innerHTML = "<p>Product not found.</p>";
        } else {
            throw new Error("Failed to load product");
        }
        return;
      }
      const product = await res.json();
      renderProductDetail(product);
    } catch (err) {
      console.error(err);
      productDetail.innerHTML = "<p>Error loading product details.</p>";
    }
  }
});

// -------------------------------------------
// Render Functions
// -------------------------------------------

function renderProducts(list) {
  const productsGrid = document.getElementById("productsGrid");
  productsGrid.innerHTML = "";

  if (!list.length) {
    productsGrid.innerHTML = "<p>No products found.</p>";
    return;
  }

  list.forEach(p => {
    const card = document.createElement("div");
    card.className = "product-card";
    // Ensure image has a fallback
    const imgUrl = p.image || "https://placehold.co/300x200?text=No+Image";
    
    card.innerHTML = `
      <img src="${imgUrl}" alt="${p.title}">
      <h3>${p.title}</h3>
      <p>₹${p.price}</p>
      <p><small>${p.category || 'Uncategorized'} • ⭐ ${p.rating || 'New'}</small></p>
      <button class="btn btn-primary" data-id="${p.id}">
        Add to Cart
      </button>
      <button class="btn" data-view-id="${p.id}">
        View Details
      </button>
    `;
    productsGrid.appendChild(card);
  });

  // Attach button handlers using delegation or direct attachment
  // (Here re-attaching to new elements)
  
  // Add to Cart
  productsGrid.querySelectorAll("button[data-id]").forEach(btn => {
    btn.addEventListener("click", e => {
      const id = parseInt(e.target.getAttribute("data-id"), 10);
      const product = allProducts.find(p => p.id === id); // Find full object
      if (product) addToCart(product);
    });
  });

  // View Details
  productsGrid.querySelectorAll("button[data-view-id]").forEach(btn => {
    btn.addEventListener("click", e => {
      const id = e.target.getAttribute("data-view-id");
      window.location.href = `product.html?id=${id}`;
    });
  });
}

function applyFilters() {
  const searchInput = document.getElementById("searchInput");
  const categoryFilter = document.getElementById("categoryFilter");
  
  const searchText = (searchInput?.value || "").toLowerCase();
  const category = categoryFilter?.value || "";

  let filtered = allProducts.filter(p =>
    p.title.toLowerCase().includes(searchText)
  );

  if (category) {
    filtered = filtered.filter(p => (p.category === category));
  }

  renderProducts(filtered);
}

function renderProductDetail(product) {
  const productDetail = document.getElementById("productDetail");
  const imgUrl = product.image || "https://placehold.co/300x200?text=No+Image";

  productDetail.innerHTML = `
    <div>
      <img src="${imgUrl}" alt="${product.title}">
    </div>
    <div>
      <h1>${product.title}</h1>
      <p><strong>Price:</strong> ₹${product.price}</p>
      <p><strong>Category:</strong> ${product.category || 'General'}</p>
      <p><strong>Rating:</strong> ⭐ ${product.rating || 'New'}</p>
      <p><strong>Stock:</strong> ${product.quantity ?? 'N/A'}</p>
      <hr>
      <p>
        ${product.description || "No description available."}
      </p>
      <br>
      <button class="btn btn-primary" id="detailAddToCart">Add to Cart</button>
      <button class="btn" id="messageSellerBtn">Message Seller</button>
    </div>
  `;

  // Add to Cart
  const addBtn = document.getElementById("detailAddToCart");
  if (addBtn) {
    addBtn.addEventListener("click", () => {
      addToCart(product); // Pass full object
    });
  }

  // Message Seller
  const msgBtn = document.getElementById("messageSellerBtn");
  if (msgBtn) {
    msgBtn.addEventListener("click", () => {
      // Assuming we need product ID for messaging
      window.location.href = `messages.html?productId=${product.id}`;
    });
  }
}
