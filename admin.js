
const ADMIN_USER = "admin";
const ADMIN_PASS = "admin123";

const getData = key => {
  try {
    return JSON.parse(localStorage.getItem(key) || "[]");
  } catch {
    return [];
  }
};

const saveData = (key, data) =>
  localStorage.setItem(key, JSON.stringify(data));

const escapeHTML = value =>
  String(value ?? "").replace(/[&<>"']/g, c => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[c]);

function loginAdmin(event) {
  event.preventDefault();

  const username = document.getElementById("username").value.trim();
  const password = document.getElementById("password").value;
  const message = document.getElementById("loginMessage");

  if (username === ADMIN_USER && password === ADMIN_PASS) {
    sessionStorage.setItem("adminLogin", "true");
    location.href = "dashboard.html";
  } else {
    message.textContent = "ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง";
  }
}

function logoutAdmin() {
  sessionStorage.removeItem("adminLogin");
  location.href = "login.html";
}

const page = document.body.dataset.page;

if (page === "login") {
  if (sessionStorage.getItem("adminLogin") === "true") {
    location.replace("dashboard.html");
  }
} else {
  if (sessionStorage.getItem("adminLogin") !== "true") {
    location.replace("login.html");
  }
}

function statusClass(status) {
  if (["อนุมัติ", "ยืนยันแล้ว"].includes(status)) return "approved";
  if (["ไม่อนุมัติ", "ยกเลิก"].includes(status)) return "rejected";
  return "pending";
}

function renderDashboard() {
  const requests = getData("requests");
  const bookings = getData("bookings");
  const news = getData("news");

  document.getElementById("totalRequests").textContent = requests.length;
  document.getElementById("pendingRequests").textContent =
    requests.filter(r => !r.status || r.status === "รอตรวจสอบ").length;
  document.getElementById("approvedRequests").textContent =
    requests.filter(r => r.status === "อนุมัติ").length;
  document.getElementById("totalBookings").textContent = bookings.length;
  document.getElementById("totalNews").textContent = news.length;

  const rows = requests.slice(-5).reverse();

  document.getElementById("recentRequests").innerHTML = rows.length
    ? rows.map(r => `
      <tr>
        <td>${escapeHTML(r.id)}</td>
        <td>${escapeHTML(r.name)}</td>
        <td>${escapeHTML(r.subject || r.service || "-")}</td>
        <td><span class="status ${statusClass(r.status)}">${escapeHTML(r.status || "รอตรวจสอบ")}</span></td>
      </tr>
    `).join("")
    : `<tr><td colspan="4" class="empty">ยังไม่มีคำร้อง</td></tr>`;
}

function renderRequests() {
  const requests = getData("requests");
  const search = document.getElementById("searchInput").value.toLowerCase();
  const filter = document.getElementById("statusFilter").value;

  const filtered = requests.filter(r => {
    const text = `${r.id || ""} ${r.name || ""} ${r.subject || r.service || ""}`.toLowerCase();
    return text.includes(search) && (!filter || (r.status || "รอตรวจสอบ") === filter);
  });

  document.getElementById("requestTable").innerHTML = filtered.length
    ? filtered.map(r => `
      <tr>
        <td>${escapeHTML(r.id)}</td>
        <td>${escapeHTML(r.name)}</td>
        <td>${escapeHTML(r.subject || r.service || "-")}</td>
        <td><span class="status ${statusClass(r.status)}">${escapeHTML(r.status || "รอตรวจสอบ")}</span></td>
        <td>
          <button class="btn-success" data-action="approve-request" data-id="${escapeHTML(r.id)}">อนุมัติ</button>
          <button class="btn-danger" data-action="reject-request" data-id="${escapeHTML(r.id)}">ไม่อนุมัติ</button>
        </td>
      </tr>
    `).join("")
    : `<tr><td colspan="5" class="empty">ไม่พบข้อมูลคำร้อง</td></tr>`;
}

function updateRequest(id, status) {
  const requests = getData("requests");
  const item = requests.find(r => String(r.id) === id);
  if (!item) return alert("ไม่พบคำร้อง");
  item.status = status;
  saveData("requests", requests);
  renderRequests();
}

function renderBookings() {
  const bookings = getData("bookings");
  const body = document.getElementById("bookingTable");

  body.innerHTML = bookings.length
    ? bookings.map(b => `
      <tr>
        <td>${escapeHTML(b.id || "-")}</td>
        <td>${escapeHTML(b.name || "-")}</td>
        <td>${escapeHTML(b.service || b.subject || "-")}</td>
        <td>${escapeHTML(b.date || "-")}</td>
        <td><span class="status ${statusClass(b.status)}">${escapeHTML(b.status || "รอตรวจสอบ")}</span></td>
        <td>
          <button class="btn-success" data-action="approve-booking" data-id="${escapeHTML(b.id)}">ยืนยัน</button>
          <button class="btn-danger" data-action="reject-booking" data-id="${escapeHTML(b.id)}">ยกเลิก</button>
        </td>
      </tr>
    `).join("")
    : `<tr><td colspan="6" class="empty">ยังไม่มีรายการจอง</td></tr>`;
}

function updateBooking(id, status) {
  const bookings = getData("bookings");
  const item = bookings.find(b => String(b.id) === id);
  if (!item) return alert("ไม่พบรายการจอง");
  item.status = status;
  saveData("bookings", bookings);
  renderBookings();
}

function renderNews() {
  const news = getData("news");
  const body = document.getElementById("newsTable");

  body.innerHTML = news.length
    ? news.map(n => `
      <tr>
        <td>${escapeHTML(n.title)}</td>
        <td>${escapeHTML(n.date || "-")}</td>
        <td>${escapeHTML(n.detail || "-")}</td>
        <td>
          <button class="btn-danger" data-action="delete-news" data-id="${escapeHTML(n.id)}">ลบ</button>
        </td>
      </tr>
    `).join("")
    : `<tr><td colspan="4" class="empty">ยังไม่มีข่าวประชาสัมพันธ์</td></tr>`;
}

function addNews(event) {
  event.preventDefault();

  const title = document.getElementById("newsTitle").value.trim();
  const detail = document.getElementById("newsDetail").value.trim();

  if (!title || !detail) return alert("กรุณากรอกข้อมูลให้ครบ");

  const news = getData("news");
  news.push({
    id: "NEWS" + Date.now(),
    title,
    detail,
    date: new Date().toLocaleDateString("th-TH")
  });

  saveData("news", news);
  event.target.reset();
  renderNews();
  alert("เพิ่มข่าวเรียบร้อยแล้ว");
}

function renderUsers() {
  const users = getData("users");
  const body = document.getElementById("userTable");

  body.innerHTML = users.length
    ? users.map(u => `
      <tr>
        <td>${escapeHTML(u.name)}</td>
        <td>${escapeHTML(u.username || "-")}</td>
        <td>${escapeHTML(u.role || "ผู้ใช้งาน")}</td>
        <td>
          <button class="btn-danger" data-action="delete-user" data-id="${escapeHTML(u.id)}">ลบ</button>
        </td>
      </tr>
    `).join("")
    : `<tr><td colspan="4" class="empty">ยังไม่มีผู้ใช้งานเพิ่มเติม</td></tr>`;
}

function addUser(event) {
  event.preventDefault();

  const name = document.getElementById("userName").value.trim();
  const username = document.getElementById("newUsername").value.trim();
  const role = document.getElementById("userRole").value;

  if (!name || !username) return alert("กรุณากรอกข้อมูลให้ครบ");

  const users = getData("users");
  if (users.some(u => u.username === username)) {
    return alert("ชื่อผู้ใช้นี้มีแล้ว");
  }

  users.push({
    id: "USER" + Date.now(),
    name,
    username,
    role
  });

  saveData("users", users);
  event.target.reset();
  renderUsers();
  alert("เพิ่มผู้ใช้งานเรียบร้อย");
}

document.addEventListener("click", event => {
  const button = event.target.closest("[data-action]");
  if (!button) return;

  const action = button.dataset.action;
  const id = button.dataset.id;

  if (action === "approve-request") updateRequest(id, "อนุมัติ");
  if (action === "reject-request") updateRequest(id, "ไม่อนุมัติ");
  if (action === "approve-booking") updateBooking(id, "ยืนยันแล้ว");
  if (action === "reject-booking") updateBooking(id, "ยกเลิก");

  if (action === "delete-news" && confirm("ต้องการลบข่าวนี้หรือไม่?")) {
    saveData("news", getData("news").filter(n => String(n.id) !== id));
    renderNews();
  }

  if (action === "delete-user" && confirm("ต้องการลบผู้ใช้งานนี้หรือไม่?")) {
    saveData("users", getData("users").filter(u => String(u.id) !== id));
    renderUsers();
  }
});

if (page === "dashboard") renderDashboard();
if (page === "requests") renderRequests();
if (page === "bookings") renderBookings();
if (page === "news") renderNews();
if (page === "users") renderUsers();
