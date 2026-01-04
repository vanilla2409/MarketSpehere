const API_BASE = "http://localhost:5000";

async function seed() {
  console.log("🌱 Starting Seed via API...");
  console.log(`Target: ${API_BASE}`);

  try {
    // 1. Register Seller
    const sellerUser = {
      name: "Demo Seller",
      email: "seller_demo_" + Date.now() + "@example.com", // Unique email
      password: "password123",
      phone: "9876543210",
      is_seller: true
    };
    
    console.log("Creating Seller Account...");
    const regRes = await fetch(`${API_BASE}/api/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(sellerUser)
    });

    if (!regRes.ok) {
      const txt = await regRes.text();
      throw new Error(`Register failed: ${txt}`);
    }

    const regData = await regRes.json();
    const token = regData.token;
    console.log(`✅ Seller Created! Token: ${token.substring(0, 10)}...`);

    // 2. Create Products
    const products = [
      {
        name: "Vintage Camera",
        price: 4500,
        stock: 5,
        description: "A classic film camera in working condition.",
        image: "https://placehold.co/300x200/333/fff?text=Camera"
      },
      {
        name: "Leather Satchel",
        price: 2500,
        stock: 10,
        description: "Handcrafted leather bag, perfect for daily use.",
        image: "https://placehold.co/300x200/5a3a22/fff?text=Satchel"
      },
      {
        name: "Mechanical Keyboard",
        price: 8000,
        stock: 20,
        description: "RGB backlit mechanical keyboard with blue switches.",
        image: "https://placehold.co/300x200/111/fff?text=Keyboard"
      }
    ];

    console.log("Uploading Products...");
    for (const p of products) {
      const pRes = await fetch(`${API_BASE}/api/products`, {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify(p)
      });

      if (!pRes.ok) {
        console.error(`❌ Failed to add ${p.name}:`, await pRes.text());
      } else {
        console.log(`✅ Added: ${p.name}`);
      }
    }

    console.log("\n🎉 Seed Complete! You can now login with:");
    console.log(`Email: ${sellerUser.email}`);
    console.log(`Password: ${sellerUser.password}`);

  } catch (err) {
    console.error("\n❌ Seed Failed. Is the backend running?");
    console.error("Error:", err.message);
  }
}

seed();
