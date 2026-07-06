const util = require('util');
const { formatMessage, pageLayout } = require('./helpers');

function sampleCallback(value, callback) {
  setTimeout(() => callback(null, `Promise result: ${value}`), 100);
}

const sampleAsync = util.promisify(sampleCallback);

module.exports = {
  utilityHandler: (req, res, parsedUrl) => {
    const action = parsedUrl.pathname.replace('/utility', '') || '/';

    if (action === '/' || action === '') {
      res.writeHead(200, { 'Content-Type': 'text/html' });
      res.end(pageLayout('Utility Demos', `<div class="card"><h2>Utility section</h2><p>Use the links below to test each Node.js built-in module demo route.</p><div class="button-grid"><a class="route-button" href="/utility/buffer?text=hello">Buffer Demo</a><a class="route-button" href="/utility/timer">Timer Demo</a><a class="route-button" href="/utility/assert">Assertion Demo</a><a class="route-button" href="/utility/util">Util Demo</a><a class="route-button" href="/utility/readline">Readline Info</a></div></div>`));
      return;
    }

    if (action === '/buffer') {
      const { text } = parsedUrl.query;
      if (!text) {
        res.writeHead(400, { 'Content-Type': 'text/html' });
        res.end(formatMessage('Missing text query. Use ?text=hello'));
        return;
      }
      const buffer = Buffer.from(text, 'utf8');
      const converted = buffer.toString('utf8');
      res.writeHead(200, { 'Content-Type': 'text/html' });
      res.end(pageLayout('Buffer Demo', `<div class="card"><p><strong>Original text:</strong> ${text}</p><p><strong>Buffer (hex):</strong> ${buffer.toString('hex')}</p><p><strong>Converted back:</strong> ${converted}</p></div>`));
      return;
    }

    if (action === '/timer') {
      res.writeHead(200, { 'Content-Type': 'text/html' });
      res.end(pageLayout('Timer Demo', `<div class="card"><p>Order confirmation will be logged after 5 seconds in the console.</p></div>`));
      return;
    }

    if (action === '/assert') {
      try {
        const results = [];
        const assert = require('assert');
        assert.strictEqual(1 + 1, 2, 'Basic math should work');
        results.push('strictEqual passed');
        assert.deepStrictEqual({ a: 1 }, { a: 1 }, 'Objects are equal');
        results.push('deepStrictEqual passed');
        assert.ok('non-empty', 'Value is truthy');
        results.push('ok passed');
        assert.throws(() => { throw new Error('fail'); }, Error, 'Throws an error');
        results.push('throws passed');
        res.writeHead(200, { 'Content-Type': 'text/html' });
        res.end(pageLayout('Assertion Demo', `<div class="card"><p>${results.join('<br>')}</p></div>`));
      } catch (error) {
        res.writeHead(500, { 'Content-Type': 'text/html' });
        res.end(formatMessage(error.message));
      }
      return;
    }

    if (action === '/readline') {
      res.writeHead(200, { 'Content-Type': 'text/html' });
      res.end(pageLayout('Readline Demo', `<div class="card"><p>Run <code>node app.js readline</code> in the terminal to enter customer information interactively.</p></div>`));
      return;
    }

    if (action === '/util') {
      const sampleObject = { orderId: 'demo-123', items: ['Pizza', 'Salad'], total: 29.99 };
      sampleAsync('utility demo')
        .then((result) => {
          const formatted = util.format('Formatted order ID: %s', sampleObject.orderId);
          const inspected = util.inspect(sampleObject, { depth: 2 });
          res.writeHead(200, { 'Content-Type': 'text/html' });
          res.end(pageLayout('Util Demo', `<div class="card"><p>${formatted}</p><pre>${inspected}</pre><p>${result}</p></div>`));
        })
        .catch((err) => {
          res.writeHead(500, { 'Content-Type': 'text/html' });
          res.end(pageLayout('Util Demo Error', `<div class="card"><p>${err.message}</p></div>`));
        });
      return;
    }

    res.writeHead(404, { 'Content-Type': 'text/html' });
    res.end('<h1>Utility route not found</h1>');
  },
};
