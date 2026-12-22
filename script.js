
const readData = (key, fallback = []) => {
  try {
    const value = JSON.parse(localStorage.getItem(key));
    return Array.isArray(value) ? value : fallback;
  } catch {
    return fallback;
  }
};

const saveData = (key, value) => localStorage.setItem(key, JSON.stringify(value));

const defaultNews = [
  {id:"news1",title:"ประกาศข่าวสารจากหน่วยงาน",category:"ประชาสัมพันธ์",date:"22 ธันวาคม 2569",image:"https://images.unsplash.com/photo-1497366754035-f200968a6e72?w=900",description:"ยินดีต้อนรับสู่ศูนย์บริการข้อมูลภาครัฐออนไลน์ ติดตามข่าวสารและบริการต่าง ๆ ได้ที่เว็บไซต์นี้"},
  {id:"news2",title:"เปิดให้บริการประชาชนออนไลน์",category:"ข่าวบริการ",date:"22 ธันวาคม 2569",image:"https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=900",description:"ประชาชนสามารถยื่นคำร้องและติดตามสถานะคำร้องผ่านระบบออนไลน์ได้"},
  {id:"news3",title:"ประชาสัมพันธ์การจองคิว",category:"ประกาศ",date:"22 ธันวาคม 2569",image:"https://images.unsplash.com/photo-1506784983877-45594efa4cbe?w=900",description:"สามารถเลือกวันและเวลาจองคิวรับบริการผ่านเว็บไซต์ได้"}
];

if (localStorage.getItem("govNews") === null) saveData("govNews", defaultNews);

function renderNews() {
  const grid = document.getElementById("newsGrid");
  if (!grid) return;
  const news = readData("govNews");
  if (!news.length) {
    grid.innerHTML = "<p>ยังไม่มีข่าวประชาสัมพันธ์</p>";
    return;
  }
  grid.innerHTML = news.map((n, i) => `
    <article class="news-card">
      <img src="${escapeHTML(n.image || "")}" alt="ภาพข่าว" onerror="this.style.display='none'">
      <div class="news-card-body">
        <small>${escapeHTML(n.category || "ประชาสัมพันธ์")} · ${escapeHTML(n.date || "")}</small>
        <h3>${escapeHTML(n.title)}</h3>
        <p>${escapeHTML((n.description || "").slice(0,100))}...</p>
        <button type="button" data-news-index="${i}">อ่านรายละเอียด →</button>
      </div>
    </article>
  `).join("");
}

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"
  })[char]);
}

function openNews(index) {
  const news = readData("govNews");
  const item = news[index];
  if (!item) return;
  document.getElementById("modalTitle").textContent = item.title || "";
  document.getElementById("modalCategory").textContent = item.category || "";
  document.getElementById("modalDescription").textContent = item.description || "";
  document.getElementById("modalDate").textContent = item.date || "";
  const img = document.getElementById("modalImage");
  img.src = item.image || "";
  img.style.display = item.image ? "block" : "none";
  document.getElementById("newsModal").classList.add("show");
}

function closeNews() {
  document.getElementById("newsModal").classList.remove("show");
}

document.addEventListener("DOMContentLoaded", () => {
  renderNews();

  document.getElementById("menuToggle")?.addEventListener("click", () => {
    document.getElementById("nav").classList.toggle("open");
  });

  document.getElementById("newsGrid")?.addEventListener("click", e => {
    const button = e.target.closest("[data-news-index]");
    if (button) openNews(Number(button.dataset.newsIndex));
  });

  document.getElementById("closeModal")?.addEventListener("click", closeNews);
  document.getElementById("modalCloseButton")?.addEventListener("click", closeNews);
  document.getElementById("newsModal")?.addEventListener("click", e => {
    if (e.target.id === "newsModal") closeNews();
  });

  document.getElementById("requestForm")?.addEventListener("submit", e => {
    e.preventDefault();
    const requests = readData("govRequests");
    const id = "GOV" + Date.now().toString().slice(-8);
    requests.push({
      id,
      name: document.getElementById("fullname").value.trim(),
      phone: document.getElementById("phone").value.trim(),
      type: document.getElementById("requestType").value,
      details: document.getElementById("details").value.trim(),
      date: new Date().toLocaleDateString("th-TH"),
      status: "รอดำเนินการ"
    });
    saveData("govRequests", requests);
    document.getElementById("formMessage").textContent = "ส่งคำร้องสำเร็จ! รหัสคำร้องของคุณคือ " + id;
    e.target.reset();
  });

  document.getElementById("trackingForm")?.addEventListener("submit", e => {
    e.preventDefault();
    const id = document.getElementById("trackId").value.trim().toUpperCase();
    const result = readData("govRequests").find(r => String(r.id).toUpperCase() === id);
    document.getElementById("trackResult").textContent = result
      ? `รหัสคำร้อง: ${result.id} | ประเภท: ${result.type} | สถานะ: ${result.status}`
      : "ไม่พบรหัสคำร้อง กรุณาตรวจสอบรหัสอีกครั้ง";
  });

  document.getElementById("bookingDate").min = new Date().toISOString().split("T")[0];

  document.getElementById("bookingForm")?.addEventListener("submit", e => {
    e.preventDefault();
    const bookings = readData("govBookings");
    bookings.push({
      id: "BK" + Date.now().toString().slice(-8),
      name: document.getElementById("bookingName").value.trim(),
      phone: document.getElementById("bookingPhone").value.trim(),
      date: document.getElementById("bookingDate").value,
      time: document.getElementById("bookingTime").value,
      status: "รอยืนยัน"
    });
    saveData("govBookings", bookings);
    document.getElementById("bookingMessage").textContent = "ส่งข้อมูลจองคิวเรียบร้อยแล้ว";
    e.target.reset();
  });
});

window.addEventListener("storage", renderNews);
window.addEventListener("pageshow", renderNews);
