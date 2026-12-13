<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>CINEMAX - Book a Ticket</title>
    <link rel="stylesheet" href="{{ asset('css/cinemax.css') }}">
</head>
<body>

<header>
    <a class="login-link" href="{{ url('/login') }}">LOG IN</a>
    <h1>CINEMAX</h1>
    <p>Book Your Movie Ticket</p>
</header>

<main id="mainSystem">

    <section class="booking">
        <h2>Now Showing</h2>
        <div class="movie-box">
            <div class="movie-grid" id="movieGrid" data-images="{{ asset('images') }}"></div>
            <p id="moviePicked">Click a poster, then press Continue.</p>
            <button type="button" id="movieContinue" disabled>CONTINUE</button>
        </div>
    </section>

    <form class="booking" id="bookingForm" hidden>
        <h2 id="chosenMovie"></h2>

        <label for="cinema">Select Cinema</label>
        <select id="cinema"><option>Cinema 1</option><option>Cinema 2</option><option>Cinema 3</option></select>

        <label for="date">Select Date</label>
        <input type="date" id="date" required>

        <label for="time">Select Time</label>
        <select id="time">
            <option value="10">10:00 AM</option><option value="13">1:00 PM</option>
            <option value="16">4:00 PM</option><option value="19">7:00 PM</option>
        </select>

        <label for="customer">Your Name</label>
        <input type="text" id="customer" maxlength="50" required>

        <div class="screen">WIDE CINEMA SCREEN</div>
        <h3>Choose Your Seats</h3>
        <div class="legend"><span class="green"></span> Available <span class="yellow"></span> Selected <span class="red"></span> Reserved</div>
        <div id="seats" class="seats"></div>

        <div class="summary">
            <p>Selected Seats: <b id="selected">None</b></p>
            <p>Total Amount: <b id="amount">₱0</b></p>
        </div>

        <button type="submit">BUY TICKET</button>
    </form>

</main>

<div class="modal" id="receiptModal" style="display:none;">
    <div class="modal-content">
        <div class="ticket" id="ticketArea">
            <div class="ticket-header"><h2>CINEMAX</h2><p>Cinema Ticket Receipt</p></div>
            <div id="receiptRows"></div>
            <p class="ticket-note">Please pay and present this ticket at the cinema.</p>
        </div>
        <div class="modal-buttons">
            <button type="button" onclick="window.print()">PRINT TICKET</button>
            <button type="button" id="closeReceipt">CLOSE</button>
        </div>
    </div>
</div>

<script src="{{ asset('js/book.js') }}"></script>
</body>
</html>
