const http = require("http");
const fs = require("fs");
const path = require("path");
const os = require("os");
const dns = require("dns");
const crypto = require("crypto");
const { URL } = require("url");
const EventEmitter = require("events");
const { Buffer } = require("buffer");
const { setTimeout } = require("timers");

const eventEmitter = new EventEmitter();

const dataFolder = path.join(__dirname, "data");
const reportFolder = path.join(__dirname, "reports");
const publicFolder = path.join(__dirname, "public");

const bookingFile = path.join(dataFolder, "bookings.txt");
const reportFile = path.join(reportFolder, "bookings-report.txt");

if (!fs.existsSync(dataFolder)) fs.mkdirSync(dataFolder, { recursive: true });
if (!fs.existsSync(reportFolder)) fs.mkdirSync(reportFolder, { recursive: true });
if (!fs.existsSync(publicFolder)) fs.mkdirSync(publicFolder, { recursive: true });
if (!fs.existsSync(bookingFile)) fs.writeFileSync(bookingFile, "", "utf8");
if (!fs.existsSync(reportFile)) fs.writeFileSync(reportFile, "", "utf8");

function sendHtml(res, html, status = 200) {
  res.writeHead(status, { "Content-Type": "text/html" });
  res.end(html);
}

function sendText(res, text, status = 200) {
  res.writeHead(status, { "Content-Type": "text/plain" });
  res.end(text);
}

function formatBytes(bytes) {
  return `${(bytes / 1024 / 1024).toFixed(2)} MB`;
}

function buildHomePage() {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Movie Ticket Booking System</title>
  <link rel="stylesheet" href="/style.css" />
</head>
<body>
  <div class="container">
    <h1>🎬 Movie Ticket Booking System</h1>
    <p>Use the forms below or the examples in the text to try each built-in route.</p>

    <section>
      <h2>Book Ticket</h2>
      <form id="bookingForm" onsubmit="return bookTicket();">
        <label>Name<br /><input id="name" type="text" placeholder="Your name" /></label>
        <label>Movie<br /><input id="movie" type="text" placeholder="Movie title" /></label>
        <label>Tickets<br /><input id="tickets" type="number" min="1" value="1" /></label>
        <button type="submit">Book Ticket</button>
      </form>
      <div id="bookingResult" class="result"></div>
    </section>

    <section class="quick-links">
      <h2>Quick Links</h2>
      <a href="/system">System Info</a>
      <a href="/view">View Bookings</a>
      <a href="/report">Stream Report</a>
    </section>
  </div>

  <script>
    async function fetchText(url) {
      const response = await fetch(url);
      return response.text();
    }

    async function bookTicket() {
      const name = document.getElementById("name").value.trim();
      const movie = document.getElementById("movie").value.trim();
      const tickets = document.getElementById("tickets").value.trim();
      if (!name || !movie || !tickets) {
        document.getElementById("bookingResult").textContent = "Please fill all booking fields.";
        return false;
      }

      const html = await fetchText('/book?name=' + encodeURIComponent(name) + '&movie=' + encodeURIComponent(movie) + '&tickets=' + encodeURIComponent(tickets));
      document.getElementById("bookingResult").innerHTML = html;
      return false;
    }

  </script>
</body>
</html>`;
}

eventEmitter.on("ticketBooked", (booking) => {
  console.log(`New Booking -> ${booking.name} booked ${booking.movie} (${booking.tickets})`);
  setTimeout(() => {
    console.log(`Delayed confirmation: Booking ${booking.bookingId} for ${booking.name} is complete.`);
  }, 3000);
});

const server = http.createServer((req, res) => {
  try {
    const parsedUrl = new URL(req.url, `http://${req.headers.host}`);
    const pathname = parsedUrl.pathname;
    const query = parsedUrl.searchParams;

    if (pathname === "/style.css") {
      const cssPath = path.join(publicFolder, "style.css");

      if (!fs.existsSync(cssPath)) {
        sendText(res, "CSS file not found", 404);
        return;
      }
      res.writeHead(200, { "Content-Type": "text/css" });
      fs.createReadStream(cssPath).pipe(res);
      return;
    }

    if (pathname === "/") {
      sendHtml(res, buildHomePage());
      return;
    }

    if (pathname === "/book") {
      const name = query.get("name");
      const movie = query.get("movie");
      const tickets = query.get("tickets");

      if (!name || !movie || !tickets) {
        return sendHtml(
          res,
          `<!DOCTYPE html><html><head><link rel="stylesheet" href="/style.css"></head><body><div class="container"><h1>Missing Booking Details</h1><p>Use: <code>/book?name=Hemanth&movie=Leo&tickets=2</code></p><a href="/">Back</a></div></body></html>`,
          400
        );
      }

      const bookingId = crypto.randomUUID();
      const time = new Date().toISOString();
      const booking = `Booking ID : ${bookingId}\nName       : ${name}\nMovie      : ${movie}\nTickets    : ${tickets}\nTime       : ${time}\n----------------------------------------\n`;
      fs.appendFileSync(bookingFile, booking, "utf8");
      fs.appendFileSync(reportFile, booking, "utf8");
      eventEmitter.emit("ticketBooked", { bookingId, name, movie, tickets, time });

      return sendHtml(
        res,
        `<!DOCTYPE html><html><head><link rel="stylesheet" href="/style.css"></head><body><div class="container"><h1>Booking Successful</h1><p><strong>Booking ID:</strong> ${bookingId}</p><p><strong>Name:</strong> ${name}</p><p><strong>Movie:</strong> ${movie}</p><p><strong>Tickets:</strong> ${tickets}</p><p><strong>Time:</strong> ${time}</p><a href="/">Home</a></div></body></html>`
      );
    }

    if (pathname === "/view") {
      const content = fs.readFileSync(bookingFile, "utf8").trim();
      const entries = content
        ? content
            .split(/\n-{10,}\n/)
            .map((entry) => entry.trim())
            .filter((entry) => entry.length > 0)
        : [];
      const bookingsHtml = entries.length
        ? entries
            .map(
              (entry) =>
                `<div class="booking-card"><pre>${entry.replace(/</g, "&lt;")}</pre></div>`
            )
            .join("")
        : `<div class="booking-card empty"><p>No bookings recorded yet.</p></div>`;

      return sendHtml(
        res,
        `<!DOCTYPE html><html><head><link rel="stylesheet" href="/style.css"></head><body><div class="container"><h1>All Bookings (${entries.length})</h1>${bookingsHtml}<a href="/">Home</a></div></body></html>`
      );
    }

    if (pathname === "/report") {
      if (!fs.existsSync(reportFile)) {
        return sendText(res, "No report available", 404);
      }
      res.writeHead(200, { "Content-Type": "text/plain" });
      fs.createReadStream(reportFile, { encoding: "utf8" }).pipe(res);
      return;
    }

    if (pathname === "/system") {
      const info = {
        Operating_System: os.type(),
        Architecture: os.arch(),
        Hostname: os.hostname(),
        Home_Directory: os.homedir(),
        Total_Memory: formatBytes(os.totalmem()),
        Free_Memory: formatBytes(os.freemem()),
      };
      return sendHtml(
        res,
        `<!DOCTYPE html><html><head><link rel="stylesheet" href="/style.css"></head><body><div class="container"><h1>System Information</h1><ul>${Object.entries(info)
          .map(([key, value]) => `<li><strong>${key.replace(/_/g, " ")}:</strong> ${value}</li>`)
          .join("")}</ul><a href="/">Home</a></div></body></html>`
      );
    }

    if (pathname === "/dns") {
      const domain = query.get("domain");
      if (!domain) {
        return sendHtml(
          res,
          `<!DOCTYPE html><html><head><link rel="stylesheet" href="/style.css"></head><body><div class="container"><h1>DNS Lookup</h1><p>Use: <code>/dns?domain=example.com</code></p><a href="/">Home</a></div></body></html>`
        );
      }
      return dns.lookup(domain, (err, address) => {
        if (err) {
          return sendHtml(
            res,
            `<!DOCTYPE html><html><head><link rel="stylesheet" href="/style.css"></head><body><div class="container"><h1>DNS Error</h1><p>Invalid domain: <strong>${domain}</strong></p><p>${err.message}</p><a href="/">Home</a></div></body></html>`,
            400
          );
        }
        return sendHtml(
          res,
          `<!DOCTYPE html><html><head><link rel="stylesheet" href="/style.css"></head><body><div class="container"><h1>DNS Result</h1><p>Domain: <strong>${domain}</strong></p><p>IP Address: <strong>${address}</strong></p><a href="/">Home</a></div></body></html>`
        );
      });
    }

    if (pathname === "/buffer") {
      const text = query.get("text") || "";
      const buffer = Buffer.from(text, "utf8");
      const decoded = buffer.toString("utf8");
      return sendHtml(
        res,
        `<!DOCTYPE html><html><head><link rel="stylesheet" href="/style.css"></head><body><div class="container"><h1>Buffer Demo</h1><p><strong>Original text:</strong> ${text || "(empty)"}</p><p><strong>Buffer content:</strong> ${buffer.toString()}</p><p><strong>Decoded text:</strong> ${decoded}</p><a href="/">Home</a></div></body></html>`
      );
    }

    sendText(res, "404 Page Not Found", 404);
  } catch (error) {
    sendText(res, `Server error: ${error.message}`, 500);
  }
});

server.listen(3000, () => {
  console.log("Server Running...");
  console.log("http://localhost:3000");
});