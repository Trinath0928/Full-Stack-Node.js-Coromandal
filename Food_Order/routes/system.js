const { getSystemInfo, resolveDomain } = require('../services/dnsService');
const { formatMessage, pageLayout } = require('./helpers');

module.exports = {
  systemHandler: (req, res, parsedUrl) => {
    const action = parsedUrl.pathname.replace('/system', '') || '/';

    if (action === '/' || action === '') {
      res.writeHead(200, { 'Content-Type': 'text/html' });
      res.end('<h2>System section: use /system/info or /system/domain</h2>');
      return;
    }

    if (action === '/info') {
      const info = getSystemInfo();
      res.writeHead(200, { 'Content-Type': 'text/html' });
      const rows = Object.entries(info)
        .map(([key, value]) => `<tr><th>${key}</th><td>${typeof value === 'object' ? JSON.stringify(value) : value}</td></tr>`)
        .join('');
      res.end(pageLayout('System Information', `<div class="card"><table>${rows}</table></div>`));
      return;
    }

    if (action === '/domain') {
      const { domain } = parsedUrl.query;
      if (!domain) {
        res.writeHead(400, { 'Content-Type': 'text/html' });
        res.end(formatMessage('Missing domain query. Use ?domain=example.com'));
        return;
      }
      resolveDomain(domain)
        .then((addresses) => {
          res.writeHead(200, { 'Content-Type': 'text/html' });
          res.end(pageLayout('Domain Lookup', `<div class="card"><p><strong>${domain}</strong> resolves to <strong>${addresses.join(', ')}</strong></p></div>`));
        })
        .catch((err) => {
          res.writeHead(400, { 'Content-Type': 'text/html' });
          res.end(pageLayout('Domain Lookup Error', `<div class="card"><p>${err.message}</p></div>`));
        });
      return;
    }

    res.writeHead(404, { 'Content-Type': 'text/html' });
    res.end('<h1>System route not found</h1>');
  },
};
