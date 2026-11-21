const seatsContainer = document.getElementById("seats");

let selectedSeats = [];
let currentRole = "";
let reservations = [];

// LOAD SAVED RESERVATIONS FROM LOCALSTORAGE
function loadSavedReservations() {
    try {
        reservations = JSON.parse(
            localStorage.getItem("cinemaReservations")
        ) || [];
    } catch (error) {
        reservations = [];
        console.error("Error loading reservations:", error);
    }
}

// SAVE RESERVATIONS TO LOCALSTORAGE
function saveReservations() {
    localStorage.setItem(
        "cinemaReservations",
        JSON.stringify(reservations)
    );
}

// DEMO LOGIN ACCOUNTS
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

// CREATE SEAT NUMBERS (A001 - I010)
const seatNames = [];

["A", "B", "C", "D", "E", "F", "G", "H", "I"].forEach(row => {
    for (let i = 1; i <= 10; i++) {
        seatNames.push(row + String(i).padStart(3, "0"));
    }
});

// LOGIN FUNCTION
function login() {

    const role = document.getElementById("role").value;
    const username = document.getElementById("username").value.trim().toLowerCase();
    const password = document.getElementById("password").value;
    const account = accounts[role];
    const loginMessage = document.getElementById("loginMessage");

    // CHECK EMPTY FIELDS
    if (username === "" || password === "") {
        loginMessage.textContent = "Please enter your username and password.";
        return;
    }

    // CHECK USERNAME OR EMAIL
    const validUsername =
        username === account.username ||
        username === account.email;

    // VERIFY LOGIN DETAILS
    if (validUsername && password === account.password) {

        currentRole = role;

        document.getElementById("loginSection").style.display = "none";
        document.getElementById("mainSystem").style.display = "block";
        document.getElementById("logoutBtn").style.display = "inline-block";

        document.getElementById("welcome").textContent = "Welcome, " + currentRole + "!";
        document.getElementById("roleBadge").textContent = currentRole.toUpperCase();

        document.getElementById("username").value = "";
        document.getElementById("password").value = "";

        loginMessage.textContent = "";

        selectedSeats = [];

        loadSavedReservations();

        // LOAD SYSTEM DATA
        loadSeats();
        showRecords();
        updateDashboard();

        // APPLY USER PERMISSIONS
        updateRoleAccess();

        showMessage("Successfully logged in as " + currentRole + ".", "green");

    } else {
        loginMessage.textContent = "Invalid username or password. Please try again.";
    }
}

// ROLE ACCESS
function updateRoleAccess() {

    const isTeller = currentRole === "Teller";

    document.getElementById("customer").disabled = !isTeller;
    document.getElementById("price").disabled = !isTeller;
    document.getElementById("reserveButton").disabled = !isTeller;

    if (!isTeller) {
        document.getElementById("reserveButton").textContent = "TELLER ACCESS ONLY";
    } else {
        document.getElementById("reserveButton").textContent = "RESERVE TICKET";
    }
}

// LOGOUT FUNCTION
function logout() {

    currentRole = "";
    selectedSeats = [];

    document.getElementById("mainSystem").style.display = "none";
    document.getElementById("loginSection").style.display = "block";
    document.getElementById("logoutBtn").style.display = "none";

    document.getElementById("loginMessage").textContent = "";
    document.getElementById("username").value = "";
    document.getElementById("password").value = "";
    document.getElementById("role").value = "Admin";
    document.getElementById("welcome").textContent = "Welcome!";
}

// GET SELECTED SCHEDULE
function getSchedule() {
    return {
        cinema: document.getElementById("cinema").value,
        movie: document.getElementById("movie").value,
        date: document.getElementById("date").value,
        time: document.getElementById("time").value
    };
}

// CHECK IF SEAT IS RESERVED
function isReserved(seat) {

    const schedule = getSchedule();

    return reservations.some(r =>
        r.cinema === schedule.cinema &&
        r.movie === schedule.movie &&
        r.date === schedule.date &&
        r.time === schedule.time &&
        r.seats.includes(seat) &&
        r.status === "Reserved"
    );
}

// DISPLAY SEATS
function loadSeats() {

    seatsContainer.innerHTML = "";

    seatNames.forEach(seat => {

        const seatElement = document.createElement("div");

        seatElement.className = "seat";
        seatElement.textContent = seat;

        if (isReserved(seat)) {
            seatElement.classList.add("reserved");
            seatElement.textContent = "UNAVAILABLE";
        } else if (selectedSeats.includes(seat)) {
            seatElement.classList.add("selected");
        }

        seatElement.addEventListener("click", () => {
            selectSeat(seat);
        });

        seatsContainer.appendChild(seatElement);
    });

    updateSummary();
}

// SELECT SEATS
function selectSeat(seat) {

    if (currentRole === "Staff") {
        showMessage("Staff can only monitor seat availability.", "red");
        return;
    }

    if (currentRole === "Admin") {
        showMessage("Admin manages the cinema system. Use Teller for booking.", "red");
        return;
    }

    if (currentRole !== "Teller") {
        return;
    }

    if (isReserved(seat)) {
        showMessage("Sorry! This seat is already reserved.", "red");
        return;
    }

    if (selectedSeats.includes(seat)) {
        selectedSeats = selectedSeats.filter(s => s !== seat);
    } else {
        selectedSeats.push(seat);
    }

    showMessage("", "white");

    loadSeats();
}

// AUTOMATIC TICKET PRICE CALCULATION
function calculateSeatPrice(seat) {

    // 1. BASE PRICE DEPENDING ON SEAT ROW
    const row = seat.charAt(0);

    let basePrice = 0;

    if (["A", "B", "C"].includes(row)) {
        basePrice = 300; // Premium
    } else if (["D", "E", "F"].includes(row)) {
        basePrice = 250; // Regular
    } else if (["G", "H", "I"].includes(row)) {
        basePrice = 200; // Economy
    }

    // 2. MOVIE TYPE SURCHARGE
    const movieSelect = document.getElementById("movie");
    const selectedMovie = movieSelect.options[movieSelect.selectedIndex];
    const movieType = selectedMovie.dataset.type;

    let movieCharge = 0;

    if (movieType === "International") {
        movieCharge = 50;
    }

    // 3. DAY SURCHARGE
    const selectedDate = document.getElementById("date").value;

    let dayCharge = 0;

    if (selectedDate) {
        const day = new Date(selectedDate + "T00:00:00").getDay();

        // Saturday = 6, Sunday = 0
        if (day === 0 || day === 6) {
            dayCharge = 50;
        }
    }

    // 4. TIME SURCHARGE
    const selectedTime = document.getElementById("time").value;

    let timeCharge = 0;

    if (selectedTime === "4:00 PM" || selectedTime === "7:00 PM") {
        timeCharge = 30;
    }

    // FINAL PRICE
    return basePrice + movieCharge + dayCharge + timeCharge;
}

// UPDATE BOOKING SUMMARY
function updateSummary() {

    let totalAmount = 0;

    selectedSeats.forEach(seat => {
        totalAmount += calculateSeatPrice(seat);
    });

    document.getElementById("selected").textContent =
        selectedSeats.length ? selectedSeats.join(", ") : "None";

    document.getElementById("count").textContent = selectedSeats.length;

    document.getElementById("amount").textContent =
        "₱" + totalAmount.toLocaleString("en-PH");

    document.getElementById("price").value =
        selectedSeats.length
            ? "₱" + totalAmount.toLocaleString("en-PH") + " TOTAL"
            : "Select seats to calculate";
}

// RESERVE SEATS
function reserveSeats() {

    if (currentRole !== "Teller") {
        showMessage("Only Teller can reserve tickets.", "red");
        return;
    }

    const customer = document.getElementById("customer").value.trim();
    const schedule = getSchedule();

    // CHECK REQUIRED INFORMATION
    if (!customer || !schedule.date || selectedSeats.length === 0) {
        showMessage("Please complete the customer details and select seats.", "red");
        return;
    }

    // CHECK RESERVED SEATS AGAIN
    if (selectedSeats.some(seat => isReserved(seat))) {
        showMessage("One or more seats are already reserved.", "red");
        selectedSeats = [];
        loadSeats();
        return;
    }

    // CALCULATE TOTAL BASED ON EACH SELECTED SEAT
    const totalAmount = selectedSeats.reduce(
        (total, seat) => total + calculateSeatPrice(seat),
        0
    );

    // CREATE BOOKING
    const booking = {
        customer: customer,
        cinema: schedule.cinema,
        movie: schedule.movie,
        date: schedule.date,
        time: schedule.time,
        seats: [...selectedSeats],
        amount: totalAmount,
        status: "Reserved"
    };

    // SAVE RESERVATION
    reservations.push(booking);
    saveReservations();

    showMessage("Reservation successful!", "green");

    // RESET BOOKING FIELDS
    selectedSeats = [];
    document.getElementById("customer").value = "";

    // REFRESH SYSTEM
    loadSeats();
    showRecords();
    updateDashboard();
}

// SHOW RESERVATION RECORDS
function showRecords() {

    const records = document.getElementById("records");

    records.innerHTML = "";

    reservations.forEach((r, index) => {

        const row = document.createElement("tr");

        [
            r.customer,
            r.cinema,
            r.movie,
            r.date + " " + r.time,
            r.seats.join(", "),
            "₱" + r.amount.toLocaleString("en-PH"),
            r.status
        ].forEach(value => {
            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);
        });

        // ACTION COLUMN
        const actionCell = document.createElement("td");

        if (currentRole === "Admin") {
            const deleteButton = document.createElement("button");
            deleteButton.textContent = "DELETE";
            deleteButton.className = "delete-btn";
            deleteButton.onclick = () => deleteReservation(index);
            actionCell.appendChild(deleteButton);
        } else {
            actionCell.textContent = "Admin only";
        }

        row.appendChild(actionCell);
        records.appendChild(row);
    });
}

// DELETE RESERVATION (ADMIN ONLY)
function deleteReservation(index) {

    if (currentRole !== "Admin") {
        showMessage("Only Admin can delete reservations.", "red");
        return;
    }

    const confirmDelete = confirm("Are you sure you want to delete this reservation?");

    if (!confirmDelete) {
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

// UPDATE DASHBOARD STATISTICS
function updateDashboard() {

    const total = seatNames.length * 3;

    const reserved = reservations.reduce((sum, r) => sum + r.seats.length, 0);
    const sales = reservations.reduce((sum, r) => sum + r.amount, 0);

    document.getElementById("totalSeats").textContent = total;
    document.getElementById("reservedSeats").textContent = reserved;
    document.getElementById("availableSeats").textContent = total - reserved;
    document.getElementById("totalSales").textContent =
        "₱" + sales.toLocaleString("en-PH");
}

// DISPLAY MESSAGES
function showMessage(text, color) {
    const message = document.getElementById("message");
    message.textContent = text;
    message.style.color = color;
}

// REFRESH SEATS WHEN SCHEDULE CHANGES
["cinema", "movie", "date", "time"].forEach(id => {
    document.getElementById(id).addEventListener("change", () => {
        selectedSeats = [];
        loadSeats();
        showMessage("", "white");
    });
});

// UPDATE SUMMARY WHEN PRICE CHANGES
document.getElementById("price").addEventListener("input", updateSummary);

// SET MINIMUM BOOKING DATE TO TODAY
const today = new Date();

const localDate = new Date(
    today.getTime() - today.getTimezoneOffset() * 60000
).toISOString().split("T")[0];

document.getElementById("date").min = localDate;

// FIX: AFTER A REFRESH THE DATE BOX GOES EMPTY, SO SAVED SEATS NEVER MATCHED.
// START WITH TODAY'S DATE SO RESERVED SEATS SHOW AS UNAVAILABLE AGAIN.
document.getElementById("date").value = localDate;

// INITIAL DISPLAY
document.getElementById("loginSection").style.display = "block";
document.getElementById("mainSystem").style.display = "none";
document.getElementById("logoutBtn").style.display = "none";
