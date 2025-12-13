document.getElementById("loginForm").addEventListener("submit", function (e) {
  e.preventDefault();

  const user = {
    name: document.getElementById("name").value,
    email: document.getElementById("email").value
  };

  localStorage.setItem("mw_user", JSON.stringify(user));
  alert("Login successful (Demo)");

  window.location.href = "index.html";
});
