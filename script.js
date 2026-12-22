
function toggleMenu() {
    document.getElementById("menu").classList.toggle("show");
}

document.querySelectorAll("#menu a").forEach(link => {
    link.addEventListener("click", () => {
        document.getElementById("menu").classList.remove("show");
    });
});

function readData(key) {
    try {
        return JSON.parse(localStorage.getItem(key) || "[]");
    } catch {
        return [];
    }
}

function saveData(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
}

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

// ส่งคำร้อง
document.getElementById("requestForm").addEventListener("submit", function(e) {
    e.preventDefault();

    const phone = document.getElementById("phone").value.trim();

    if (!/^0\d{9}$/.test(phone)) {
        alert("กรุณากรอกเบอร์โทรศัพท์ 10 หลัก");
        return;
    }

    const requestId = "GOV" + Date.now().toString().slice(-8);

    const request = {
        id: requestId,
        name: document.getElementById("fullname").value.trim(),
        phone: phone,
        type: document.getElementById("requestType").value,
        details: document.getElementById("details").value.trim(),
        status: "รอตรวจสอบ",
        date: new Date().toLocaleDateString("th-TH")
    };

    const requests = readData("requests");
    requests.push(request);
    saveData("requests", requests);

    document.getElementById("formMessage").innerHTML =
        `<p>ส่งคำร้องสำเร็จ!</p>
         <p>หมายเลขคำร้อง: <b>${escapeHTML(requestId)}</b></p>
         <p>กรุณาบันทึกหมายเลขไว้ติดตามสถานะ</p>`;

    this.reset();
});

// ติดตามคำร้อง
function trackRequest() {
    const id = document.getElementById("trackId").value.trim();
    const requests = readData("requests");
    const result = document.getElementById("trackResult");

    const request = requests.find(item => item.id === id);

    if (!id) {
        result.textContent = "กรุณากรอกหมายเลขคำร้อง";
        return;
    }

    if (!request) {
        result.textContent = "ไม่พบหมายเลขคำร้อง";
        return;
    }

    result.innerHTML = `
        <h3>ข้อมูลคำร้อง</h3>
        <p>หมายเลข: ${escapeHTML(request.id)}</p>
        <p>ชื่อ: ${escapeHTML(request.name)}</p>
        <p>ประเภท: ${escapeHTML(request.type)}</p>
        <p>วันที่: ${escapeHTML(request.date)}</p>
        <p><b>สถานะ: ${escapeHTML(request.status)}</b></p>
    `;
}

// จองคิว
document.getElementById("bookingForm").addEventListener("submit", function(e) {
    e.preventDefault();

    const date = document.getElementById("bookingDate").value;
    const selectedDate = new Date(date + "T00:00:00");
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (selectedDate < today) {
        alert("กรุณาเลือกวันที่ตั้งแต่วันนี้เป็นต้นไป");
        return;
    }

    const booking = {
        id: "BOOK" + Date.now().toString().slice(-6),
        name: document.getElementById("bookingName").value.trim(),
        date: date,
        time: document.getElementById("bookingTime").value
    };

    const bookings = readData("bookings");
    bookings.push(booking);
    saveData("bookings", bookings);

    document.getElementById("bookingMessage").innerHTML =
        `<p>จองคิวสำเร็จ!</p>
         <p>หมายเลขจอง: <b>${escapeHTML(booking.id)}</b></p>`;

    this.reset();
});

document.getElementById("bookingDate").min =
    new Date().toLocaleDateString("en-CA");
