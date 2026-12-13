// EDIT PRICES HERE
const PRICES = { International: 400, Local: 300 };
const MAX_SEATS = 10;

const $ = id => document.getElementById(id);
const images = $('movieGrid').dataset.images;
const movies = JSON.parse(localStorage.getItem('cinemaxMovies') || 'null') || [
    { name: 'Avengers', type: 'International', poster: images + '/movie-avengers.webp' },
    { name: 'Inside Out', type: 'International', poster: images + '/movie-insideout.webp' },
    { name: 'Spider-Man', type: 'International', poster: images + '/movie-spiderman.webp' },
    { name: 'Balota', type: 'Local', poster: images + '/movie-balota.webp' }
];
let movie = null;
const selected = new Set();

const bookings = () => JSON.parse(localStorage.getItem('cinemaxBookings') || '{}');
const showKey = () => [$('cinema').value, $('date').value, $('time').value].join('|');

function el(tag, text, className) {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    if (className) node.className = className;
    return node;
}

movies.forEach(m => {
    const card = el('button', '', 'movie-card');
    card.type = 'button';
    card.setAttribute('aria-pressed', 'false');
    const img = el('img');
    img.src = m.poster;
    img.alt = m.name;
    const title = el('span', m.name);
    title.append(el('small', m.type + ' · ₱' + PRICES[m.type]));
    card.append(img, title);
    card.onclick = () => {
        movie = m;
        document.querySelectorAll('.movie-card').forEach(c => c.setAttribute('aria-pressed', c === card));
        $('moviePicked').textContent = 'You clicked: ' + m.name;
        $('movieContinue').disabled = false;
        $('chosenMovie').textContent = m.name;
        updateSummary();
    };
    $('movieGrid').append(card);
});

function updateSummary() {
    $('selected').textContent = [...selected].sort().join(', ') || 'None';
    $('amount').textContent = '₱' + selected.size * (movie ? PRICES[movie.type] : 0);
}

function drawSeats() {
    const taken = bookings()[showKey()] || [];
    selected.clear();
    $('seats').replaceChildren();
    for (const row of 'ABCDEFGHI') {
        for (let n = 1; n <= 10; n++) {
            const code = row + String(n).padStart(3, '0');
            const seat = el('button', code, 'seat');
            seat.type = 'button';
            if (taken.includes(code)) {
                seat.classList.add('reserved');
                seat.disabled = true;
            }
            seat.onclick = () => {
                if (selected.has(code)) selected.delete(code);
                else if (selected.size < MAX_SEATS) selected.add(code);
                else return alert('You can book up to ' + MAX_SEATS + ' seats.');
                seat.classList.toggle('selected', selected.has(code));
                updateSummary();
            };
            $('seats').append(seat);
        }
    }
    updateSummary();
}

const pad = n => String(n).padStart(2, '0');
const now = new Date();
const today = now.getFullYear() + '-' + pad(now.getMonth() + 1) + '-' + pad(now.getDate());
$('date').min = $('date').value = today;
['cinema', 'date', 'time'].forEach(id => $(id).onchange = drawSeats);
drawSeats();

$('movieContinue').onclick = () => {
    $('bookingForm').hidden = false;
    $('bookingForm').scrollIntoView({ behavior: 'smooth' });
};

$('bookingForm').onsubmit = e => {
    e.preventDefault();
    const name = $('customer').value.trim();
    const start = new Date($('date').value + 'T' + $('time').value + ':00:00');
    if (!name) return alert('Enter your name.');
    if (!selected.size) return alert('Choose at least one seat.');
    if (start < new Date()) return alert('That show has already started. Pick a later one.');

    const all = bookings(), taken = all[showKey()] || [];
    if ([...selected].some(s => taken.includes(s))) {
        alert('A seat was just taken. Please choose again.');
        return drawSeats();
    }
    all[showKey()] = [...taken, ...selected];
    localStorage.setItem('cinemaxBookings', JSON.stringify(all));

    const rows = [
        ['Ticket No.', 'CX-' + Date.now().toString().slice(-6)], ['Name', name], ['Movie', movie.name],
        ['Cinema', $('cinema').value], ['Date', $('date').value], ['Time', $('time').selectedOptions[0].text],
        ['Seats', $('selected').textContent], ['Total', $('amount').textContent]
    ];
    $('receiptRows').replaceChildren(...rows.map(([label, value]) => {
        const row = el('div', '', 'ticket-row');
        row.append(el('span', label), el('b', value));
        return row;
    }));
    $('receiptModal').style.display = 'flex';
    drawSeats();
};

$('closeReceipt').onclick = () => $('receiptModal').style.display = 'none';
