// ========================
// STATE MANAGEMENT
// ========================
let isLoggedIn = localStorage.getItem("admin") === "true";

// ========================
// STORAGE FUNCTIONS
// ========================
function getEvents() {
  return JSON.parse(localStorage.getItem("events")) || [];
}

function saveEvents(events) {
  localStorage.setItem("events", JSON.stringify(events));
}

// ========================
// AUTH FUNCTIONS
// ========================
function login(username, password) {
  if (username === "admin" && password === "1234") {
    localStorage.setItem("admin", "true");
    isLoggedIn = true;
    return true;
  }
  return false;
}

function logout() {
  localStorage.removeItem("admin");
  isLoggedIn = false;
  window.location.href = "index.html";
}

function checkAuth() {
  if (!isLoggedIn) {
    document.getElementById("loginModal").classList.add("active");
    return false;
  }
  return true;
}

// ========================
// MODAL FUNCTIONS
// ========================
function openModal(modalId) {
  document.getElementById(modalId).classList.add("active");
}

function closeModal(modalId) {
  document.getElementById(modalId).classList.remove("active");
}

// ========================
// LOGIN HANDLER
// ========================
function handleLogin(e, modalId) {
  e.preventDefault();
  const username = document.getElementById("loginUser").value;
  const password = document.getElementById("loginPass").value;

  if (login(username, password)) {
    closeModal(modalId);
    document.getElementById("loginUser").value = "";
    document.getElementById("loginPass").value = "";
    
    // Show dashboard or reload current page
    if (modalId === "loginModal") {
      window.location.href = "dashboard.html";
    }
  } else {
    const errorEl = document.getElementById("loginError");
    if (errorEl) {
      errorEl.style.display = "block";
      errorEl.textContent = "Invalid username or password.";
    }
  }
}

// ========================
// STATS
// ========================
function updateStats() {
  const events = getEvents();
  let totalTickets = 0;

  events.forEach(e => {
    totalTickets += e.booked || 0;
  });

  const eventCount = document.getElementById("eventCount");
  const ticketCount = document.getElementById("ticketCount");
  const userCount = document.getElementById("userCount");

  if (eventCount) eventCount.textContent = events.length;
  if (ticketCount) ticketCount.textContent = totalTickets;
  if (userCount) userCount.textContent = totalTickets * 2;
}

// ========================
// LOAD PREVIEW EVENTS (HOME PAGE)
// ========================
function loadPreview() {
  const container = document.getElementById("previewEvents");
  if (!container) return;

  const events = getEvents();
  container.innerHTML = "";

  if (events.length === 0) {
    container.innerHTML = `<p style="grid-column:1/-1; text-align:center; color:#94a3b8;">No events yet. Check back soon.</p>`;
    return;
  }

  events.slice(0, 3).forEach(e => {
    const date = new Date(e.date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric"
    });
    const pct = Math.round((e.booked / e.seats) * 100);

    const card = document.createElement("div");
    card.className = "event-card";
    card.innerHTML = `
      <h3>${e.name}</h3>
      <p class="date">${date}</p>
      <p class="seats">${e.booked}/${e.seats} booked</p>
      <div class="progress-bar">
        <div class="progress-fill" style="width:${pct}%"></div>
      </div>
    `;
    container.appendChild(card);
  });
}

// ========================
// LOAD ALL EVENTS (EVENTS PAGE)
// ========================
function loadAllEvents() {
  const container = document.getElementById("allEvents");
  if (!container) return;

  filterEvents();
}

function filterEvents() {
  const container = document.getElementById("allEvents");
  if (!container) return;

  const query = (document.getElementById("searchInput")?.value || "").toLowerCase();
  const sort = document.getElementById("sortSelect")?.value || "default";

  let events = getEvents();

  // Filter by search
  if (query) {
    events = events.filter(e => e.name.toLowerCase().includes(query));
  }

  // Sort
  if (sort === "date") {
    events = events.sort((a, b) => new Date(a.date) - new Date(b.date));
  } else if (sort === "seats") {
    events = events.sort((a, b) => (b.seats - b.booked) - (a.seats - a.booked));
  }

  renderEvents(events, container);
}

function renderEvents(events, container) {
  container.innerHTML = "";

  if (events.length === 0) {
    container.innerHTML = `<p style="grid-column:1/-1; text-align:center; color:#94a3b8;">No events found.</p>`;
    return;
  }

  const allEvents = getEvents();

  events.forEach(e => {
    const index = allEvents.findIndex(ev => ev.name === e.name && ev.date === e.date);
    const date = new Date(e.date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric"
    });
    const pct = Math.round((e.booked / e.seats) * 100);
    const isSoldOut = e.booked >= e.seats;

    const card = document.createElement("div");
    card.className = "event-card";
    card.innerHTML = `
      <h3>${e.name}</h3>
      <p class="date">${date}</p>
      <p class="seats">${e.booked}/${e.seats} seats booked</p>
      <div class="progress-bar">
        <div class="progress-fill" style="width:${pct}%"></div>
      </div>
      <button class="btn" style="width:100%; margin-top:15px;" onclick="bookTicket(${index})" ${isSoldOut ? 'disabled' : ''}>
        ${isSoldOut ? 'Sold Out' : 'Book Ticket'}
      </button>
    `;
    container.appendChild(card);
  });
}

// ========================
// BOOK TICKET
// ========================
function bookTicket(index) {
  let events = getEvents();

  if (events[index].booked < events[index].seats) {
    events[index].booked++;
    saveEvents(events);
    showTicketModal(events[index]);
    loadAllEvents();
    updateStats();
  } else {
    alert("Sorry, this event is sold out.");
  }
}

// ========================
// SHOW TICKET MODAL
// ========================
function showTicketModal(event) {
  const ticketNumber = generateTicketNumber();
  const customerNumber = generateCustomerNumber(event);
  const eventDate = new Date(event.date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric"
  });

  document.getElementById("ticketEventName").textContent = event.name;
  document.getElementById("ticketNumber").textContent = ticketNumber;
  document.getElementById("customerNumber").textContent = customerNumber;
  document.getElementById("ticketDate").textContent = eventDate;
  document.getElementById("barcodeNumber").textContent = generateBarcodeNumber();

  // Store ticket data for download
  window.currentTicket = {
    eventName: event.name,
    ticketNumber: ticketNumber,
    customerNumber: customerNumber,
    eventDate: eventDate,
    barcodeNumber: generateBarcodeNumber()
  };

  openModal("ticketModal");
}

// ========================
// GENERATE TICKET NUMBER
// ========================
function generateTicketNumber() {
  const random = Math.floor(Math.random() * 999999) + 1;
  return `#${String(random).padStart(6, "0")}`;
}

// ========================
// GENERATE CUSTOMER NUMBER
// ========================
function generateCustomerNumber(event) {
  const booked = event.booked;
  return `CUST-${String(booked).padStart(3, "0")}`;
}

// ========================
// GENERATE BARCODE NUMBER
// ========================
function generateBarcodeNumber() {
  const timestamp = Date.now().toString().slice(-6);
  const random = Math.floor(Math.random() * 99) + 1;
  return `EV-2026-${String(random).padStart(3, "0")}`;
}

// ========================
// DOWNLOAD TICKET
// ========================
function downloadTicket() {
  if (!window.currentTicket) return;

  const ticket = window.currentTicket;
  const ticketHTML = `
    <!DOCTYPE html>
    <html>
    <head>
      <title>EaseEve Ticket</title>
      <style>
        body { font-family: Arial, sans-serif; margin: 0; padding: 20px; background: #f5f5f5; }
        .ticket { background: white; width: 500px; margin: 0 auto; padding: 30px; border-radius: 8px; box-shadow: 0 4px 6px rgba(0,0,0,0.1); }
        .header { background: linear-gradient(135deg, #6366f1 0%, #4f46e5 100%); color: white; padding: 20px; border-radius: 8px 8px 0 0; margin: -30px -30px 20px -30px; text-align: center; }
        .header h2 { margin: 0; font-size: 1.3rem; }
        .header p { margin: 5px 0 0 0; opacity: 0.9; }
        .event-name { text-align: center; margin-bottom: 20px; }
        .event-name h3 { margin: 0; color: #6366f1; font-size: 0.85rem; }
        .event-name h1 { margin: 5px 0 0 0; font-size: 1.5rem; color: #0f172a; }
        .ticket-info { border-top: 2px solid #e5e7eb; border-bottom: 2px solid #e5e7eb; padding: 20px 0; margin: 20px 0; display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
        .info-item p { margin: 0; font-size: 0.8rem; color: #6b7280; font-weight: 600; text-transform: uppercase; }
        .info-item .value { margin: 8px 0 0 0; font-size: 1.3rem; font-weight: 700; font-family: monospace; }
        .date-info p { margin: 0 0 10px 0; font-size: 0.8rem; color: #6b7280; font-weight: 600; text-transform: uppercase; }
        .date-info .value { margin: 0; font-size: 1.1rem; font-weight: 600; color: #0f172a; }
        .barcode-section { margin: 20px 0; padding: 20px; background: #f3f4f6; border-radius: 8px; text-align: center; }
        .barcode-section p { margin: 0 0 12px 0; font-size: 0.75rem; color: #6b7280; font-weight: 600; text-transform: uppercase; }
        .barcode { display: flex; justify-content: center; align-items: center; height: 60px; gap: 1px; }
        .barcode-line { background: #0f172a; }
        .barcode-number { margin: 10px 0 0 0; font-size: 0.8rem; color: #6b7280; font-family: monospace; letter-spacing: 1px; }
        .footer { margin-top: 20px; text-align: center; font-size: 0.75rem; color: #6b7280; }
        @media print {
          body { background: white; }
          .ticket { box-shadow: none; }
        }
      </style>
    </head>
    <body>
      <div class="ticket">
        <div class="header">
          <h2>Ticket Confirmed</h2>
          <p>Your entry pass is ready</p>
        </div>

        <div class="event-name">
          <h3>EASEEVE EVENT TICKET</h3>
          <h1>${ticket.eventName}</h1>
        </div>

        <div class="ticket-info">
          <div class="info-item">
            <p>Ticket #</p>
            <div class="value">${ticket.ticketNumber}</div>
          </div>
          <div class="info-item">
            <p>Customer #</p>
            <div class="value">${ticket.customerNumber}</div>
          </div>
        </div>

        <div class="date-info">
          <p>Event Date</p>
          <div class="value">${ticket.eventDate}</div>
        </div>

        <div class="barcode-section">
          <p>Scan at Entry</p>
          <div class="barcode">
            <div class="barcode-line" style="width: 2px; height: 60px;"></div>
            <div class="barcode-line" style="width: 1px; height: 50px;"></div>
            <div class="barcode-line" style="width: 3px; height: 60px;"></div>
            <div class="barcode-line" style="width: 2px; height: 40px;"></div>
            <div class="barcode-line" style="width: 2px; height: 60px;"></div>
            <div class="barcode-line" style="width: 1px; height: 45px;"></div>
            <div class="barcode-line" style="width: 4px; height: 60px;"></div>
            <div class="barcode-line" style="width: 1px; height: 55px;"></div>
            <div class="barcode-line" style="width: 2px; height: 60px;"></div>
            <div class="barcode-line" style="width: 2px; height: 48px;"></div>
            <div class="barcode-line" style="width: 3px; height: 60px;"></div>
            <div class="barcode-line" style="width: 1px; height: 50px;"></div>
            <div class="barcode-line" style="width: 2px; height: 60px;"></div>
          </div>
          <div class="barcode-number">${ticket.barcodeNumber}</div>
        </div>

        <div class="footer">
          <p>Save your ticket. Show it at the entrance.</p>
        </div>
      </div>

      <script>
        window.print();
      </script>
    </body>
    </html>
  `;

  const blob = new Blob([ticketHTML], { type: "text/html" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `EaseEve-Ticket-${ticket.ticketNumber}.html`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

// ========================
// ADD EVENT (DASHBOARD)
// ========================
function addEvent() {
  const nameInput = document.getElementById("eventName");
  const dateInput = document.getElementById("eventDate");
  const seatsInput = document.getElementById("eventSeats");

  const name = nameInput.value.trim();
  const date = dateInput.value;
  const seats = parseInt(seatsInput.value);

  if (!name || !date || !seats || seats < 1) {
    alert("Please fill in all fields.");
    return;
  }

  const events = getEvents();
  events.push({ name, date, seats, booked: 0 });
  saveEvents(events);

  nameInput.value = "";
  dateInput.value = "";
  seatsInput.value = "";

  loadDashboardEvents();
  updateStats();
  alert(`✓ Event "${name}" added successfully!`);
}

// ========================
// LOAD DASHBOARD EVENTS
// ========================
function loadDashboardEvents() {
  const container = document.getElementById("dashboardEvents");
  if (!container) return;

  const events = getEvents();
  container.innerHTML = "";

  if (events.length === 0) {
    container.innerHTML = `<p style="grid-column:1/-1; text-align:center; color:#94a3b8;">No events yet. Add your first event above.</p>`;
    return;
  }

  events.forEach((e, i) => {
    const date = new Date(e.date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric"
    });
    const pct = Math.round((e.booked / e.seats) * 100);

    const card = document.createElement("div");
    card.className = "event-card";
    card.innerHTML = `
      <h3>${e.name}</h3>
      <p class="date">${date}</p>
      <p class="seats">${e.booked}/${e.seats} seats booked</p>
      <div class="progress-bar">
        <div class="progress-fill" style="width:${pct}%"></div>
      </div>
      <button class="btn btn-danger" style="width:100%; margin-top:15px;" onclick="deleteEvent(${i})">Delete Event</button>
    `;
    container.appendChild(card);
  });
}

// ========================
// DELETE EVENT
// ========================
function deleteEvent(index) {
  if (confirm("Are you sure you want to delete this event?")) {
    let events = getEvents();
    events.splice(index, 1);
    saveEvents(events);
    loadDashboardEvents();
    updateStats();
  }
}

// ========================
// CLOSE MODAL ON OUTSIDE CLICK
// ========================
window.addEventListener("click", (e) => {
  if (e.target.classList.contains("modal")) {
    e.target.classList.remove("active");
  }
});

// ========================
// INIT
// ========================
document.addEventListener("DOMContentLoaded", () => {
  updateStats();
  loadPreview();
  loadAllEvents();
  loadDashboardEvents();
});