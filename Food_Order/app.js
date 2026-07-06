const http = require('http');
const url = require('url');
const path = require('path');
const fs = require('fs');
const { orderHandler, systemHandler, utilityHandler } = require('./routes');
const { logActivity, startBackgroundTimer } = require('./services/orderService');
const { runReadlineUtility } = require('./services/readlineService');

const PORT = 3000;
const dataDir = path.join(__dirname, 'data');
const logsDir = path.join(__dirname, 'logs');
const backupsDir = path.join(__dirname, 'backups');

function createInitialFiles() {
  [dataDir, logsDir, backupsDir].forEach((dir) => {
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  });

  const ordersFile = path.join(dataDir, 'orders.txt');
  const reportsFile = path.join(dataDir, 'reports.txt');
  const logFile = path.join(logsDir, 'activity.log');
  const backupFile = path.join(backupsDir, 'orders-backup.txt');

  [ordersFile, reportsFile, logFile, backupFile].forEach((file) => {
    if (!fs.existsSync(file)) fs.writeFileSync(file, '', 'utf8');
  });
}

createInitialFiles();

if (process.argv[2] === 'readline') {
  runReadlineUtility();
  return;
}

function handleRequest(req, res) {
  const parsedUrl = url.parse(req.url, true);
  const pathname = parsedUrl.pathname;

  if (pathname === '/') {
    res.writeHead(200, { 'Content-Type': 'text/html' });
    res.end(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Food Ordering System</title>
  <style>
    :root { --bg: #f4f8fb; --card: #ffffff; --primary: #0f4c81; --accent: #40a3ff; --text: #102a43; }
    * { box-sizing: border-box; }
    body { margin: 0; font-family: Inter, system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; background: radial-gradient(circle at top left, rgba(64, 163, 255, 0.16), transparent 32%), var(--bg); color: var(--text); }
    .page { max-width: 1080px; margin: 0 auto; padding: 36px 24px 48px; }
    .hero { display: grid; gap: 18px; padding: 32px; border-radius: 28px; background: rgba(255,255,255,0.92); box-shadow: 0 22px 50px rgba(15, 23, 42, 0.08); margin-bottom: 28px; }
    .hero h1 { margin: 0; font-size: clamp(2.4rem, 3vw, 3.6rem); line-height: 1.05; }
    .hero p { margin: 0; color: #334e68; font-size: 1.05rem; }
    .button-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 14px; }
    .route-button { display: inline-flex; justify-content: center; align-items: center; padding: 16px 20px; border-radius: 18px; background: linear-gradient(135deg, var(--primary), var(--accent)); color: #fff; text-decoration: none; font-weight: 700; transition: transform 0.18s ease, box-shadow 0.18s ease; box-shadow: 0 18px 32px rgba(15, 23, 42, 0.16); }
    .route-button:hover { transform: translateY(-2px); box-shadow: 0 24px 40px rgba(15, 23, 42, 0.2); }
    .note { color: #486581; }
  </style>
</head>
<body>
  <div class="page">
    <section class="hero">
      <div>
        <h1>Restaurant Order Management</h1>
        <p class="note">Use the buttons below to place orders, view reports, inspect system info, and test Node.js built-in module demos.</p>
      </div>
    </section>
    <div class="button-grid">
      <a class="route-button" href="/orders/place?name=Raj&phone=12345&items=Pizza,Burger&address=Home">Place Order</a>
      <a class="route-button" href="/orders/view">View Orders</a>
      <a class="route-button" href="/orders/search?id=ORDER_ID">Search Order</a>
      <a class="route-button" href="/orders/download">Download Report</a>
      <a class="route-button" href="/system/info">System Info</a>
      <a class="route-button" href="/system/domain?domain=example.com">Domain Lookup</a>
      <a class="route-button" href="/utility/buffer?text=hello">Buffer Demo</a>
      <a class="route-button" href="/utility/timer">Timer Demo</a>
      <a class="route-button" href="/utility/assert">Assertion Demo</a>
      <a class="route-button" href="/utility/util">Util Demo</a>
      <a class="route-button" href="/utility/readline">Readline Info</a>
    </div>
  </div>
</body>
</html>`);
    return;
  }

  if (pathname.startsWith('/orders')) {
    orderHandler(req, res, parsedUrl);
    return;
  }

  if (pathname.startsWith('/system')) {
    systemHandler(req, res, parsedUrl);
    return;
  }

  if (pathname.startsWith('/utility')) {
    utilityHandler(req, res, parsedUrl);
    return;
  }

  res.writeHead(404, { 'Content-Type': 'text/html' });
  res.end('<h1>404 Not Found</h1><p>The requested route does not exist.</p>');
}

const server = http.createServer(handleRequest);

server.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
  logActivity(`Server started on port ${PORT}`);
  startBackgroundTimer();
});

server.on('error', (err) => {
  console.error('Server error:', err.message);
  logActivity(`Server error: ${err.message}`);
});
