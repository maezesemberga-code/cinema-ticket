<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>CINEMAX Ticket System</title>
    <link rel="stylesheet" href="{{ asset('css/cinemax.css') }}">
</head>
<body>

<header>
    <h1>CINEMAX</h1>
    <p>Cinema Management and Ticket Reservation</p>

    <button id="logoutBtn" onclick="logout()" style="display:none;">
        LOG OUT
    </button>
</header>

<!-- LOGIN SECTION -->
<div class="login-box" id="loginSection">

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
    <input type="password" id="password" placeholder="Enter your password">

    <button onclick="login()">LOG IN</button>

    <p id="loginMessage"></p>

</div>

<!-- MAIN CINEMA SYSTEM -->
<main id="mainSystem" style="display:none;">

    <!-- WELCOME SECTION -->
    <section class="user-welcome">
        <div>
            <h2 id="welcome">Welcome!</h2>
            <p>Manage your cinema reservations here.</p>
        </div>

        <span id="roleBadge"></span>
    </section>

    <!-- DASHBOARD -->
    <section class="dashboard">

        <div class="stat">
            <h3>Total Seats</h3>
            <h2 id="totalSeats">270</h2>
        </div>

        <div class="stat">
            <h3>Available Seats</h3>
            <h2 id="availableSeats">270</h2>
        </div>

        <div class="stat">
            <h3>Reserved Seats</h3>
            <h2 id="reservedSeats">0</h2>
        </div>

        <div class="stat">
            <h3>Total Sales</h3>
            <h2 id="totalSales">₱0</h2>
        </div>

    </section>

    <!-- BOOKING SECTION -->
    <section class="booking">

        <h2>Movie Reservation</h2>

        <label>Select Cinema</label>
        <select id="cinema">
            <option value="Cinema 1">Cinema 1</option>
            <option value="Cinema 2">Cinema 2</option>
            <option value="Cinema 3">Cinema 3</option>
        </select>

        <label>Select Movie</label>
        <select id="movie">
            <option value="Avengers" data-type="International">Avengers (International)</option>
            <option value="Inside Out" data-type="International">Inside Out (International)</option>
            <option value="Spider-Man" data-type="International">Spider-Man (International)</option>
            <option value="Local Movie" data-type="Local">Local Movie (Local)</option>
        </select>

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

        <!-- CINEMA SCREEN -->
        <div class="screen">WIDE CINEMA SCREEN</div>

        <h3>Choose Your Seats</h3>

        <div class="legend">
            <span class="green"></span> Available
            <span class="yellow"></span> Selected
            <span class="red"></span> Reserved
        </div>

        <!-- SEAT CONTAINER -->
        <div id="seats" class="seats"></div>

        <!-- BOOKING SUMMARY -->
        <div class="summary">
            <p>Selected Seats: <b id="selected">None</b></p>
            <p>Number of Tickets: <b id="count">0</b></p>
            <p>Total Amount: <b id="amount">₱0</b></p>
        </div>

        <button id="reserveButton" onclick="reserveSeats()">
            RESERVE TICKET
        </button>

        <p id="message"></p>

    </section>

    <!-- RESERVATION RECORDS -->
    <section class="records">

        <h2>Reservation Records</h2>

        <div class="table-container">
            <table>
                <thead>
                    <tr>
                        <th>Customer</th>
                        <th>Cinema</th>
                        <th>Movie</th>
                        <th>Date & Time</th>
                        <th>Seats</th>
                        <th>Amount</th>
                        <th>Status</th>
                        <th>Action</th>
                    </tr>
                </thead>

                <tbody id="records"></tbody>
            </table>
        </div>

    </section>

</main>

<script src="{{ asset('js/cinemax.js') }}"></script>

</body>
</html>
