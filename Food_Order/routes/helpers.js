const { format, inspect } = require('util');

function pageLayout(title, content) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>${title} | Food Ordering System</title>
  <style>
    :root { --bg: #f4f8fb; --card: #ffffff; --primary: #0b3d91; --secondary: #256d85; --accent: #3da9fc; --text: #102a43; }
    * { box-sizing: border-box; }
    body { margin: 0; font-family: Inter, system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; background: radial-gradient(circle at top left, rgba(61, 169, 252, 0.18), transparent 28%), var(--bg); color: var(--text); }
    .page { max-width: 1080px; margin: 0 auto; padding: 32px 24px 48px; }
    .header { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 14px; margin-bottom: 24px; }
    .header h1 { margin: 0; font-size: clamp(2rem, 2.4vw, 3rem); letter-spacing: -0.04em; }
    .header p { margin: 8px 0 0; color: #334e68; font-size: 1rem; }
    .card { background: var(--card); border-radius: 22px; padding: 26px; box-shadow: 0 24px 55px rgba(15, 23, 42, 0.08); margin-bottom: 24px; }
    .button-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 14px; }
    .route-button { display: inline-flex; justify-content: center; align-items: center; padding: 16px 20px; background: linear-gradient(135deg, var(--primary), var(--accent)); color: #fff; border-radius: 16px; text-decoration: none; font-weight: 700; transition: transform 0.18s ease, box-shadow 0.18s ease; box-shadow: 0 18px 30px rgba(11, 28, 49, 0.16); }
    .route-button:hover { transform: translateY(-2px); box-shadow: 0 24px 36px rgba(11, 28, 49, 0.2); }
    pre { margin: 0; background: #f0f6ff; border-radius: 16px; padding: 18px; overflow-x: auto; }
    table { width: 100%; border-collapse: collapse; margin-top: 18px; }
    th, td { padding: 14px 16px; border-bottom: 1px solid #e7edf4; text-align: left; }
    th { color: var(--secondary); font-weight: 700; }
    a.back-link { color: var(--secondary); text-decoration: none; font-weight: 600; }
    a.back-link:hover { text-decoration: underline; }
    .small-note { color: #4b627d; font-size: 0.98rem; margin-top: 10px; }
  </style>
</head>
<body>
  <div class="page">
    <div class="header">
      <div>
        <h1>${title}</h1>
        <p>Built with Node.js built-in modules for restaurant order management.</p>
      </div>
      <a class="back-link" href="/">← Back home</a>
    </div>
    ${content}
  </div>
</body>
</html>`;
}

function formatMessage(message) {
  return pageLayout('Message', `<div class="card"><p>${format('%s', message)}</p></div>`);
}

function inspectObject(object) {
  return `<div class="card"><pre>${inspect(object, { depth: 4, colors: false })}</pre></div>`;
}

module.exports = {
  formatMessage,
  inspectObject,
  pageLayout,
};
