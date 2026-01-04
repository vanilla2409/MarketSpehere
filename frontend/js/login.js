document.addEventListener("DOMContentLoaded", () => {
  const loginForm = document.getElementById("loginForm");
  const registerForm = document.getElementById("registerForm");
  const showLoginBtn = document.getElementById("showLoginBtn");
  const showRegisterBtn = document.getElementById("showRegisterBtn");
  const authMessage = document.getElementById("authMessage");

  // Toggle Forms
  showLoginBtn.addEventListener("click", () => {
    loginForm.style.display = "block";
    registerForm.style.display = "none";
    showLoginBtn.classList.add("btn-primary");
    showRegisterBtn.classList.remove("btn-primary");
    authMessage.textContent = "";
  });

  showRegisterBtn.addEventListener("click", () => {
    loginForm.style.display = "none";
    registerForm.style.display = "block";
    showRegisterBtn.classList.add("btn-primary");
    showLoginBtn.classList.remove("btn-primary");
    authMessage.textContent = "";
  });

  // Handle Login
  loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    authMessage.textContent = "Logging in...";
    
    const email = document.getElementById("loginEmail").value;
    const password = document.getElementById("loginPassword").value;

    try {
      const res = await fetch(`${API_BASE}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      
      const contentType = res.headers.get("content-type");
      if (!contentType || !contentType.includes("application/json")) {
         const text = await res.text();
         throw new Error(`Server returned non-JSON response: ${res.status} ${text.substring(0, 50)}...`);
      }

      const data = await res.json();

      if (!res.ok) throw new Error(data.error || 'Login failed');

      // Success
      handleAuthSuccess(data);
    } catch (err) {
      console.error(err);
      authMessage.textContent = err.message;
      authMessage.style.color = "red";
    }
  });

  // Handle Register
  registerForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    authMessage.textContent = "Creating account...";

    const name = document.getElementById("regName").value;
    const email = document.getElementById("regEmail").value;
    const password = document.getElementById("regPassword").value;
    const phone = document.getElementById("regPhone").value;
    const is_seller = document.getElementById("regIsSeller").checked;

    try {
      const res = await fetch(`${API_BASE}/api/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password, phone, is_seller })
      });

      const contentType = res.headers.get("content-type");
      if (!contentType || !contentType.includes("application/json")) {
         const text = await res.text();
         throw new Error(`Server returned non-JSON response: ${res.status} ${text.substring(0, 50)}...`);
      }

      const data = await res.json();

      if (!res.ok) throw new Error(data.error || (data.errors ? data.errors[0].msg : 'Registration failed'));

      // Success
      handleAuthSuccess(data);
    } catch (err) {
      authMessage.textContent = err.message;
      authMessage.style.color = "red";
    }
  });

  function handleAuthSuccess(data) {
    // data = { token, user: { ... } }
    localStorage.setItem("mw_token", data.token);
    localStorage.setItem("mw_user", JSON.stringify(data.user));
    
    authMessage.style.color = "green";
    authMessage.textContent = "Success! Redirecting...";
    
    setTimeout(() => {
      window.location.href = "index.html";
    }, 1000);
  }
});
