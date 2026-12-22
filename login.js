
document.getElementById("loginForm").addEventListener("submit", function(e) {
  e.preventDefault();

  const username = document.getElementById("username").value.trim();
  const password = document.getElementById("password").value;
  const message = document.getElementById("loginMessage");

  if (username === "admin" && password === "admin123") {
    sessionStorage.setItem("govAdminLogin", "true");
    window.location.href = "admin/index.html";
  } else {
    message.textContent = "ชื่อผู้ใช้งานหรือรหัสผ่านไม่ถูกต้อง";
  }
});
