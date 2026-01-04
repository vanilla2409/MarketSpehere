document.addEventListener("DOMContentLoaded", async () => {
  const titleEl = document.getElementById("conversationTitle");
  const windowEl = document.getElementById("messagesWindow");
  const inputEl = document.getElementById("messageInput");
  const sendBtn = document.getElementById("sendMessageBtn");

  if (!titleEl || !windowEl || !inputEl || !sendBtn) {
    // Maybe we are not on messages.html or structure changed
    return;
  }

  const token = localStorage.getItem("mw_token");
  const user = getCurrentUser();

  if (!token || !user) {
    alert("Please login to view messages.");
    window.location.href = "login.html";
    return;
  }

  const params = new URLSearchParams(window.location.search);
  const productId = parseInt(params.get("productId"), 10);
  
  let currentOtherUserId = null; // The person we are talking to

  // If productId is present, we are initiating or viewing a specific product conversation
  if (!isNaN(productId)) {
    try {
      const res = await fetch(`/api/products/${productId}`);
      if (!res.ok) throw new Error("Product fetch failed");
      const product = await res.json();
      
      titleEl.textContent = `Conversation about: ${product.title}`;
      
      // If I am the seller, I can't really "message the seller". 
      // But typically this page is opened by a buyer clicking "Message Seller".
      // So currentOtherUserId = product.seller_id
      // ALLOW self-messaging for demo/testing purposes
      currentOtherUserId = product.seller_id;
      
      console.log("Chat target set to:", currentOtherUserId);
      
      // Auto-load messages for this user immediately
      loadMessages();

    } catch (err) {
      console.error(err);
      alert("Error loading conversation info: " + err.message);
      loadMessages();
    }
  } else {
    // If no product ID, we should ideally show a list of conversations.
    // For this MVP, we just load ALL messages for the user.
    // titleEl.textContent = "My Messages"; // Keep default
    loadMessages();
  }

  // Load Messages
  // Load Messages & Conversations
  async function loadMessages() {
    try {
      const res = await fetch(`${API_BASE}/api/messages/${user.user_id}`, {
        headers: { 'Authorization': 'Bearer ' + token }
      });
      const messages = await res.json();
      
      const conversationListEl = document.getElementById("conversationList");
      if (!conversationListEl) return;
      
      conversationListEl.innerHTML = "";

      // 1. Group by Partner
      const partners = new Set();
      messages.forEach(m => {
        const partnerId = (m.sender_id === user.user_id) ? m.receiver_id : m.sender_id;
        partners.add(partnerId);
      });

      // If we have a target user (e.g. from product page) who isn't in our history yet, add them
      if (currentOtherUserId) {
         // Ensure it's a number for consistency
         const targetId = parseInt(currentOtherUserId, 10);
         partners.add(targetId);
      }

      // 2. Render Sidebar
      if (partners.size === 0) {
        conversationListEl.innerHTML = "<li style='padding:10px; color:#888;'>No conversations</li>";
      } else {
        partners.forEach(partnerId => {
          const li = document.createElement("li");
          li.textContent = `User #${partnerId}`;
          li.style.cursor = "pointer";
          li.style.padding = "10px";
          li.style.borderBottom = "1px solid #eee";
          
          if (partnerId === currentOtherUserId) {
            li.style.background = "#e6fffa";
            li.style.fontWeight = "bold";
            li.textContent += " (Active)";
          }
  
          li.addEventListener("click", () => {
            currentOtherUserId = partnerId;
            titleEl.textContent = `Conversation with User #${partnerId}`;
            loadMessages(); // Re-render chat view
          });
          
          conversationListEl.appendChild(li);
        });
      }

      // 3. Filter Messages for Main Window
      windowEl.innerHTML = "";
      
      if (!currentOtherUserId) {
         windowEl.innerHTML = "<p style='text-align:center; color:#888; padding:20px;'>Select a conversation from the left.</p>";
         return;
      }

      const relevantMessages = messages.filter(m => 
        (m.sender_id === currentOtherUserId && m.receiver_id === user.user_id) || 
        (m.receiver_id === currentOtherUserId && m.sender_id === user.user_id)
      );

      if (relevantMessages.length === 0) {
         windowEl.innerHTML = "<p style='text-align:center; color:#888;'>Start the conversation...</p>";
      } else {
        relevantMessages.forEach(msg => {
          const isMe = (msg.sender_id === user.user_id);
          const type = isMe ? "buyer" : "seller";
          const div = document.createElement("div");
          div.className = "message " + type;
          div.textContent = (isMe ? "You: " : "User " + msg.sender_id + ": ") + (msg.content || msg.message);
          windowEl.appendChild(div);
        });
        windowEl.scrollTop = windowEl.scrollHeight;
      }

    } catch (err) {
      console.error("Failed to load messages", err);
    }
  }

  // Send Message
  sendBtn.addEventListener("click", async () => {
    const text = inputEl.value.trim();
    if (!text) return;

    if (!currentOtherUserId) {
      alert("Please select a conversation or product first.");
      return;
    }

    try {
      const res = await fetch(`${API_BASE}/api/messages`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer ' + token
        },
        body: JSON.stringify({
          receiver_id: currentOtherUserId,
          message: text
        })
      });

      if (res.ok) {
        inputEl.value = "";
        loadMessages(); 
      } else {
        alert("Failed to send message");
      }
    } catch (err) {
      console.error(err);
    }
  });

  // Initial Load
  loadMessages();
});
