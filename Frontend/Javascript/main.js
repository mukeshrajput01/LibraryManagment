document.getElementById("loginForm").addEventListener("submit", function (e) {
  e.preventDefault();

  const username = document.getElementById("username").value.trim();
  const password = document.getElementById("password").value.trim();
  const role = document.getElementById("role").value;
  const error = document.getElementById("error");

  // Simple frontend validation (backend check later)
  if (username === "" || password === "") {
    error.textContent = "Please fill in all fields.";
    return;
  }

  // Temporary dummy login logic (backend integration later)
  if ((role === "admin" && username === "admin" && password === "admin123") ||
      (role === "user" && username === "user" && password === "user123")) {
    // Redirect to dashboard
    window.location.href = "dashboard.html";
  } else {
    error.textContent = "Invalid credentials! Try again.";
  }
});
