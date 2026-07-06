const fs = require('fs');
const path = require('path');

const reportsFile = path.join(__dirname, '..', 'data', 'reports.txt');

function appendReport(order) {
  const line = `Order ID: ${order.orderId} | Customer: ${order.customerName} | Items: ${order.items} | Date: ${order.timestamp}\n`;
  try {
    fs.appendFileSync(reportsFile, line, 'utf8');
  } catch (error) {
    throw new Error(`Unable to append report: ${error.message}`);
  }
}

function streamReport(reportPath, res) {
  if (!fs.existsSync(reportPath)) {
    throw new Error('Report file not found.');
  }
  const stream = fs.createReadStream(reportPath, { encoding: 'utf8' });
  res.writeHead(200, {
    'Content-Type': 'text/plain',
    'Content-Disposition': 'attachment; filename="order-report.txt"',
  });
  stream.pipe(res);
  stream.on('error', (error) => {
    res.end(`Error streaming report: ${error.message}`);
  });
}

module.exports = {
  appendReport,
  streamReport,
};
