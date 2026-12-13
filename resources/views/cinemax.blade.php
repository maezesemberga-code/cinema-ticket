<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>CINEMAX Ticket System</title>
    <link rel="stylesheet" href="{{ asset('css/cinemax.css') }}">
    <link rel="stylesheet" href="{{ asset('css/back.css') }}">
</head>
<body>

<header>
    <a class="login-link back-link" href="{{ url('/') }}">← BACK</a>
    <h1>CINEMAX</h1>
    <p>Cinema Management and Ticket Reservation</p>

    <button id="logoutBtn" onclick="logout()" style="display:none;">
        LOG OUT
    </button>
</header>

<!-- LOGIN SECTION -->
<div class="login-box" id="loginSection">
    <div class="ticket-bg" aria-hidden="true">
        <div class="ticket-track" id="ticketTrack">
            <img src="{{ asset('images/ticket1.webp') }}" alt="">
            <img src="{{ asset('images/ticket2.webp') }}" alt="">
            <img src="{{ asset('images/ticket3.webp') }}" alt="">
            <img src="{{ asset('images/ticket4.webp') }}" alt="">
        </div>
    </div>

    <h2>WELCOME BACK!</h2>
    <p>Sign in to access the CINEMAX system.</p>

    <label>Select User Role</label>
    <select id="role">
        <option value="Admin">Admin</option>
        <option value="Staff">Staff</option>
        <option value="Teller">Teller</option>
    </select>

    <label>Username / Email</label>
    <input type="text" id="username" placeholder="Enter your username or email">

    <label>Password</label>
<div class="pw-wrap">
    <input type="password" id="password" placeholder="Enter your password">
    <button type="button" class="pw-eye" aria-label="Show password" onclick="togglePassword(this)">
        <svg class="eye-closed" viewBox="0 0 24 24"><path d="M3 10q9 9 18 0M5 13l-2 3M9.5 15l-1 4M14.500 15l1 4M19 13l2 3"/></svg>
        <svg class="eye-open" viewBox="0 0 24 24"><path d="M2 12q10-12 20 0q-10 12-20 0Z"/><circle cx="12" cy="12" r="3"/></svg>
    </button>
</div>

    <button onclick="login()">LOG IN</button>

    <p id="loginMessage"></p>

</div>

<!-- MAIN CINEMA SYSTEM -->
<main id="mainSystem" style="display:none;">

    <section class="user-welcome">
        <div>
            <h2 id="welcome">Welcome!</h2>
            <p>Manage your cinema reservations here.</p>
        </div>
        <span id="roleBadge"></span>
    </section>

    <section class="dashboard">
        <div class="stat"><h3>Total Seats</h3><h2 id="totalSeats">270</h2></div>
        <div class="stat"><h3>Available Seats</h3><h2 id="availableSeats">270</h2></div>
        <div class="stat"><h3>Reserved Seats</h3><h2 id="reservedSeats">0</h2></div>
        <div class="stat"><h3>Total Sales</h3><h2 id="totalSales">₱0</h2></div>
    </section>

    <section class="booking">

        <h2>Movie Reservation</h2>

        <label>Select Cinema</label>
        <select id="cinema">
            <option value="Cinema 1">Cinema 1</option>
            <option value="Cinema 2">Cinema 2</option>
            <option value="Cinema 3">Cinema 3</option>
        </select>

<label>Select Movie</label>
<select id="movie" hidden></select>

<div class="movie-box">
    <div class="movie-grid" id="movieGrid"></div>
    <p id="moviePicked">Click a poster, then press Continue.</p>
    <button type="button" id="movieContinue" disabled>CONTINUE</button>

    <div id="movieAdmin" class="movie-admin" hidden>
        <h3>Admin: Add Movie</h3>
        <input type="text" id="newName" placeholder="Movie name" maxlength="40">
        <select id="newType"><option>International</option><option>Local</option></select>
        <input type="file" id="newPoster" accept="image/*">
        <button type="button" id="addMovie">ADD MOVIE</button>
    </div>
</div>

        <label>Select Date</label>
        <input type="date" id="date">

        <label>Select Time</label>
        <select id="time">
            <option value="10:00 AM">10:00 AM</option>
            <option value="1:00 PM">1:00 PM</option>
            <option value="4:00 PM">4:00 PM</option>
            <option value="7:00 PM">7:00 PM</option>
        </select>

        <label>Customer Name</label>
        <input type="text" id="customer" placeholder="Enter customer name">

        <label>Ticket Price (Automatically Calculated)</label>
        <input type="text" id="price" value="₱0" readonly>

        <div class="screen">WIDE CINEMA SCREEN</div>

        <h3>Choose Your Seats</h3>

        <div class="legend">
            <span class="green"></span> Available
            <span class="yellow"></span> Selected
            <span class="red"></span> Reserved
        </div>

        <div id="seats" class="seats"></div>

        <div class="summary">
            <p>Selected Seats: <b id="selected">None</b></p>
            <p>Number of Tickets: <b id="count">0</b></p>
            <p>Total Amount: <b id="amount">₱0</b></p>
        </div>

        <button id="reserveButton" onclick="reserveSeats()">RESERVE TICKET</button>

        <p id="message"></p>

    </section>

    <section class="records">
        <h2>Reservation Records</h2>
        <div class="table-container">
            <table>
                <thead>
                    <tr>
                        <th>Ticket No.</th><th>Customer</th><th>Cinema</th><th>Movie</th>
                        <th>Date & Time</th><th>Seats</th><th>Amount</th><th>Status</th><th>Action</th>
                    </tr>
                </thead>
                <tbody id="records"></tbody>
            </table>
        </div>
    </section>

</main>

<!-- TICKET RECEIPT (POP-UP) -->
<div class="modal" id="receiptModal" style="display:none;">
    <div class="modal-content">
        <div class="ticket" id="ticketArea">
            <div class="ticket-header">
                <h2>CINEMAX</h2>
                <p>Cinema Ticket Receipt</p>
            </div>
            <div class="ticket-number">
                <span>TICKET NO.</span>
                <b id="rcId">-</b>
            </div>
            <div class="ticket-row"><span>Customer</span><b id="rcCustomer">-</b></div>
            <div class="ticket-row"><span>Cinema</span><b id="rcCinema">-</b></div>
            <div class="ticket-row"><span>Movie</span><b id="rcMovie">-</b></div>
            <div class="ticket-row"><span>Date</span><b id="rcDate">-</b></div>
            <div class="ticket-row"><span>Time</span><b id="rcTime">-</b></div>
            <div class="ticket-row"><span>Seats</span><b id="rcSeats">-</b></div>
            <div class="ticket-row"><span>No. of Tickets</span><b id="rcCount">-</b></div>
            <div class="ticket-total">
                <span>TOTAL AMOUNT</span>
                <b id="rcAmount">-</b>
            </div>
            <div class="ticket-row small"><span>Status</span><b id="rcStatus">-</b></div>
            <div class="ticket-row small"><span>Issued</span><b id="rcIssued">-</b></div>
            <p class="ticket-note">Please present this ticket at the cinema entrance.<br>Thank you for choosing CINEMAX!</p>
        </div>
        <div class="modal-buttons">
            <button onclick="printReceipt()">PRINT TICKET</button>
            <button class="close-btn" onclick="closeReceipt()">CLOSE</button>
        </div>
    </div>
</div>

<script src="{{ asset('js/cinemax.js') }}"></script>
<script src="{{ asset('js/cinemax-movies.js') }}"></script>
<script>
function togglePassword(btn) {
    const input = document.getElementById('password');
    const show = input.type === 'password';
    input.type = show ? 'text' : 'password';
    btn.classList.toggle('showing', show);
    btn.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
}
</script>
<script>
    (function () {
        const tickets = document.querySelectorAll('#ticketTrack img');
        let i = 0;
        tickets[0].offsetWidth; // start from the left
        tickets[0].classList.add('active');
        setInterval(function () {
            tickets[i].classList.replace('active', 'leave'); // out to the right
            i = (i + 1) % tickets.length;
            tickets[i].classList.remove('leave');           // jump back to the left
            tickets[i].offsetWidth;
            tickets[i].classList.add('active');             // in to the center
        }, 6000); // 1s slide in + 5s stay
    })();
    </script>

</body>
</html>
