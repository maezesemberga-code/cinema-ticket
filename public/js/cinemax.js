const seatsContainer = document.getElementById("seats");

let selectedSeats = [];
let currentRole = "";
let reservations = [];

const accounts = {
    Admin: {
        username: "admin",
        email: "admin@cinemax.com",
        password: "admin123"
    },
    Staff: {
        username: "staff",
        email: "staff@cinemax.com",
        password: "staff123"
    },
    Teller: {
        username: "teller",
        email: "teller@cinemax.com",
        password: "teller123"
    }
};

const seatNames = createSeatNames();

function createSeatNames() {
    const names = [];

    ["A", "B", "C", "D", "E", "F", "G", "H", "I"].forEach(row => {
        for (let number = 1; number <= 10; number += 1) {
            names.push(row + String(number).padStart(3, "0"));
        }
    });

    return names;
}

// Storage
function loadSavedReservations() {
    try {
        reservations = JSON.parse(
            localStorage.getItem("cinemaReservations")
        ) || [];
    } catch (error) {
        reservations = [];
        console.error("Unable to load reservations:", error);
    }

    let needsSave = false;

    reservations.forEach(reservation => {
        if (!reservation.id) {
            reservation.id = makeTicketNumber();
            needsSave = true;
        }
    });

    if (needsSave) {
        saveReservations();
    }
}

function saveReservations() {
    localStorage.setItem(
        "cinemaReservations",
        JSON.stringify(reservations)
    );
}

function makeTicketNumber() {
    const highestNumber = reservations.reduce((highest, reservation) => {
        if (!reservation.id) {
            return highest;
        }

        const number = parseInt(
            reservation.id.replace("CMX-", ""),
            10
        );

        return number > highest ? number : highest;
    }, 0);

    return "CMX-" + String(highestNumber + 1).padStart(4, "0");
}

// Password
function togglePassword(button) {
    const passwordInput = document.getElementById("password");
    const shouldShow = passwordInput.type === "password";

    passwordInput.type = shouldShow ? "text" : "password";
    button.classList.toggle("showing", shouldShow);
    button.setAttribute(
        "aria-label",
        shouldShow ? "Hide password" : "Show password"
    );
}

function resetPasswordVisibility() {
    const passwordInput = document.getElementById("password");
    const eyeButton = document.querySelector(".pw-eye");

    passwordInput.type = "password";

    if (eyeButton) {
        eyeButton.classList.remove("showing");
        eyeButton.setAttribute("aria-label", "Show password");
    }
}

// Login
function login() {
    const role = document.getElementById("role").value;
    const account = accounts[role];
    const username = document
        .getElementById("username")
        .value
        .trim()
        .toLowerCase();
    const password = document.getElementById("password").value;
    const loginMessage = document.getElementById("loginMessage");

    if (!username || !password) {
        loginMessage.textContent =
            "Please enter your username and password.";
        return;
    }

    const usernameMatches =
        username === account.username ||
        username === account.email;

    if (!usernameMatches || password !== account.password) {
        loginMessage.textContent =
            "Invalid username or password. Please try again.";
        return;
    }

    currentRole = role;
    selectedSeats = [];

    document.getElementById("loginSection").style.display = "none";
    document.getElementById("mainSystem").style.display = "block";
    document.getElementById("logoutBtn").style.display = "inline-block";
    document.getElementById("welcome").textContent =
        `Welcome, ${currentRole}!`;
    document.getElementById("roleBadge").textContent =
        currentRole.toUpperCase();

    document.getElementById("username").value = "";
    document.getElementById("password").value = "";
    resetPasswordVisibility();
    loginMessage.textContent = "";

    loadSavedReservations();
    loadSeats();
    showRecords();
    updateDashboard();
    updateRoleAccess();
    showMessage(`Successfully logged in as ${currentRole}.`, "green");
}

function logout() {
    currentRole = "";
    selectedSeats = [];

    closeReceipt();

    document.getElementById("mainSystem").style.display = "none";
    document.getElementById("loginSection").style.display = "block";
    document.getElementById("logoutBtn").style.display = "none";
    document.getElementById("loginMessage").textContent = "";
    document.getElementById("username").value = "";
    document.getElementById("password").value = "";
    document.getElementById("role").value = "Admin";
    document.getElementById("welcome").textContent = "Welcome!";
    document.getElementById("roleBadge").textContent = "";

    resetPasswordVisibility();

    if (typeof window.resetMovieSelection === "function") {
        window.resetMovieSelection();
    }
}

function updateRoleAccess() {
    const canReserve = currentRole === "Teller";
    const reserveButton = document.getElementById("reserveButton");

    document.getElementById("customer").disabled = !canReserve;
    document.getElementById("price").disabled = !canReserve;
    reserveButton.disabled = !canReserve;
    reserveButton.textContent =
        canReserve ? "RESERVE TICKET" : "TELLER ACCESS ONLY";
}

// Schedule and seats
function getSchedule() {
    return {
        cinema: document.getElementById("cinema").value,
        movie: document.getElementById("movie").value,
        date: document.getElementById("date").value,
        time: document.getElementById("time").value
    };
}

function isReserved(seatName) {
    const schedule = getSchedule();

    return reservations.some(reservation =>
        reservation.cinema === schedule.cinema &&
        reservation.movie === schedule.movie &&
        reservation.date === schedule.date &&
        reservation.time === schedule.time &&
        reservation.seats.includes(seatName) &&
        reservation.status === "Reserved"
    );
}

function loadSeats() {
    seatsContainer.replaceChildren();

    seatNames.forEach(seatName => {
        const seat = document.createElement("div");
        seat.className = "seat";
        seat.textContent = seatName;

        if (isReserved(seatName)) {
            seat.classList.add("reserved");
            seat.textContent = "RESERVED";
        } else if (selectedSeats.includes(seatName)) {
            seat.classList.add("selected");
        }

        seat.addEventListener("click", () => {
            selectSeat(seatName);
        });

        seatsContainer.appendChild(seat);
    });

    updateSummary();
}

function selectSeat(seatName) {
    if (currentRole === "Staff") {
        showMessage("Staff can only monitor seat availability.", "red");
        return;
    }

    if (currentRole === "Admin") {
        showMessage(
            "Admin manages the cinema system. Use Teller for booking.",
            "red"
        );
        return;
    }

    if (currentRole !== "Teller") {
        return;
    }

    if (isReserved(seatName)) {
        showMessage("Sorry! This seat is already reserved.", "red");
        return;
    }

    if (selectedSeats.includes(seatName)) {
        selectedSeats = selectedSeats.filter(
            seat => seat !== seatName
        );
    } else {
        selectedSeats.push(seatName);
    }

    showMessage("", "white");
    loadSeats();
}

// Ticket price
function calculateSeatPrice(seatName) {
    const row = seatName.charAt(0);
    let basePrice = 200;

    if (["A", "B", "C"].includes(row)) {
        basePrice = 300;
    } else if (["D", "E", "F"].includes(row)) {
        basePrice = 250;
    }

    const movieSelect = document.getElementById("movie");
    const selectedMovie = movieSelect.options[movieSelect.selectedIndex];
    const movieCharge =
        selectedMovie &&
        selectedMovie.dataset.type === "International"
            ? 50
            : 0;

    const dateValue = document.getElementById("date").value;
    let dayCharge = 0;

    if (dateValue) {
        const day = new Date(dateValue + "T00:00:00").getDay();
        if (day === 0 || day === 6) {
            dayCharge = 50;
        }
    }

    const timeValue = document.getElementById("time").value;
    const timeCharge =
        timeValue === "4:00 PM" || timeValue === "7:00 PM"
            ? 30
            : 0;

    return basePrice + movieCharge + dayCharge + timeCharge;
}

function updateSummary() {
    const totalAmount = selectedSeats.reduce(
        (total, seatName) =>
            total + calculateSeatPrice(seatName),
        0
    );

    document.getElementById("selected").textContent =
        selectedSeats.length
            ? selectedSeats.join(", ")
            : "None";
    document.getElementById("count").textContent =
        selectedSeats.length;
    document.getElementById("amount").textContent =
        "₱" + totalAmount.toLocaleString("en-PH");
    document.getElementById("price").value =
        selectedSeats.length
            ? "₱" + totalAmount.toLocaleString("en-PH") + " TOTAL"
            : "Select seats to calculate";
}

// Booking
function reserveSeats() {
    if (currentRole !== "Teller") {
        showMessage("Only Teller can reserve tickets.", "red");
        return;
    }

    if (!window.movieSelection ||
        !window.movieSelection.confirmed
    ) {
        showMessage(
            "Choose a movie and press Continue first.",
            "red"
        );
        return;
    }

    const customer =
        document.getElementById("customer").value.trim();
    const schedule = getSchedule();

    if (!customer || !schedule.date || selectedSeats.length === 0) {
        showMessage(
            "Please complete the customer details and select seats.",
            "red"
        );
        return;
    }

    if (selectedSeats.some(seatName => isReserved(seatName))) {
        showMessage(
            "One or more seats are already reserved.",
            "red"
        );
        selectedSeats = [];
        loadSeats();
        return;
    }

    const totalAmount = selectedSeats.reduce(
        (total, seatName) =>
            total + calculateSeatPrice(seatName),
        0
    );

    const booking = {
        id: makeTicketNumber(),
        customer,
        cinema: schedule.cinema,
        movie: schedule.movie,
        date: schedule.date,
        time: schedule.time,
        seats: [...selectedSeats],
        amount: totalAmount,
        status: "Reserved",
        issuedAt: new Date().toLocaleString("en-PH")
    };

    reservations.push(booking);
    saveReservations();

    selectedSeats = [];
    document.getElementById("customer").value = "";

    showMessage("Reservation successful!", "green");
    loadSeats();
    showRecords();
    updateDashboard();
    showReceipt(booking);
}

// Reservation table
function showRecords() {
    const records = document.getElementById("records");
    records.replaceChildren();

    reservations.forEach((reservation, index) => {
        const row = document.createElement("tr");
        const values = [
            reservation.id,
            reservation.customer,
            reservation.cinema,
            reservation.movie,
            reservation.date + " " + reservation.time,
            reservation.seats.join(", "),
            "₱" + reservation.amount.toLocaleString("en-PH"),
            reservation.status
        ];

        values.forEach(value => {
            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);
        });

        const actions = document.createElement("td");
        const receiptButton = document.createElement("button");

        receiptButton.textContent = "RECEIPT";
        receiptButton.className = "receipt-btn";
        receiptButton.onclick = () => showReceipt(reservation);
        actions.appendChild(receiptButton);

        if (currentRole === "Admin") {
            const deleteButton = document.createElement("button");
            deleteButton.textContent = "DELETE";
            deleteButton.className = "delete-btn";
            deleteButton.onclick = () =>
                deleteReservation(index);
            actions.appendChild(deleteButton);
        }

        row.appendChild(actions);
        records.appendChild(row);
    });
}

function deleteReservation(index) {
    if (currentRole !== "Admin") {
        showMessage("Only Admin can delete reservations.", "red");
        return;
    }

    if (!confirm(
        "Are you sure you want to delete this reservation?"
    )) {
        return;
    }

    reservations.splice(index, 1);
    saveReservations();
    selectedSeats = [];

    loadSeats();
    showRecords();
    updateDashboard();
    showMessage("Reservation successfully deleted!", "green");
}

// Ticket receipt
function showReceipt(reservation) {
    document.getElementById("rcId").textContent = reservation.id;
    document.getElementById("rcCustomer").textContent =
        reservation.customer;
    document.getElementById("rcCinema").textContent =
        reservation.cinema;
    document.getElementById("rcMovie").textContent =
        reservation.movie;
    document.getElementById("rcDate").textContent =
        reservation.date;
    document.getElementById("rcTime").textContent =
        reservation.time;
    document.getElementById("rcSeats").textContent =
        reservation.seats.join(", ");
    document.getElementById("rcCount").textContent =
        reservation.seats.length;
    document.getElementById("rcAmount").textContent =
        "₱" + reservation.amount.toLocaleString("en-PH");
    document.getElementById("rcStatus").textContent =
        reservation.status;
    document.getElementById("rcIssued").textContent =
        reservation.issuedAt || "-";

    document.getElementById("receiptModal").style.display = "flex";
}

function closeReceipt() {
    document.getElementById("receiptModal").style.display = "none";
}

function printReceipt() {
    window.print();
}

// Dashboard
function updateDashboard() {
    const totalSeats = seatNames.length * 3;
    const reservedSeats = reservations.reduce(
        (total, reservation) =>
            total + reservation.seats.length,
        0
    );
    const totalSales = reservations.reduce(
        (total, reservation) =>
            total + reservation.amount,
        0
    );

    document.getElementById("totalSeats").textContent =
        totalSeats;
    document.getElementById("reservedSeats").textContent =
        reservedSeats;
    document.getElementById("availableSeats").textContent =
        totalSeats - reservedSeats;
    document.getElementById("totalSales").textContent =
        "₱" + totalSales.toLocaleString("en-PH");
}

function showMessage(text, color) {
    const message = document.getElementById("message");
    message.textContent = text;
    message.style.color = color;
}

// Page setup
document
    .getElementById("loginButton")
    .addEventListener("click", login);

document
    .getElementById("logoutBtn")
    .addEventListener("click", logout);

document
    .querySelector(".pw-eye")
    .addEventListener("click", event => {
        togglePassword(event.currentTarget);
    });

document
    .getElementById("reserveButton")
    .addEventListener("click", reserveSeats);

document
    .getElementById("printReceiptButton")
    .addEventListener("click", printReceipt);

document
    .getElementById("closeReceiptButton")
    .addEventListener("click", closeReceipt);

["cinema", "movie", "date", "time"].forEach(id => {
    document.getElementById(id).addEventListener("change", () => {
        selectedSeats = [];
        loadSeats();
        showMessage("", "white");
    });
});

const today = new Date();
const localDate = new Date(
    today.getTime() - today.getTimezoneOffset() * 60000
).toISOString().split("T")[0];

document.getElementById("date").min = localDate;
document.getElementById("date").value = localDate;

const ticketTrack = document.getElementById("ticketTrack");

if (ticketTrack) {
    const tickets = ticketTrack.querySelectorAll("img");
    let currentTicket = 0;

    if (tickets.length) {
        tickets[0].classList.add("active");

        setInterval(() => {
            tickets[currentTicket].classList.replace(
                "active",
                "leave"
            );
            currentTicket =
                (currentTicket + 1) % tickets.length;
            tickets[currentTicket].classList.remove("leave");
            tickets[currentTicket].offsetWidth;
            tickets[currentTicket].classList.add("active");
        }, 6000);
    }
}

document.getElementById("loginSection").style.display = "block";
document.getElementById("mainSystem").style.display = "none";
document.getElementById("logoutBtn").style.display = "none";
