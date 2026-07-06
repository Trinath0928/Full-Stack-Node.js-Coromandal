const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const assert = require('assert');
const util = require('util');
const { appendReport } = require('./reportService');

const ordersFile = path.join(__dirname, '..', 'data', 'orders.txt');
const logFile = path.join(__dirname, '..', 'logs', 'activity.log');
const backupFile = path.join(__dirname, '..', 'backups', 'orders-backup.txt');

function logActivity(message) {
  const logLine = `${new Date().toISOString()} - ${message}\n`;
  try {
    fs.appendFileSync(logFile, logLine, 'utf8');
  } catch (error) {
    console.error('Unable to write activity log:', error.message);
  }
}

function generateOrderId() {
  return crypto.randomUUID();
}

function assertOrderParams(query) {
  assert.ok(query.name, 'Customer name is required');
  assert.ok(query.phone, 'Customer phone is required');
  assert.ok(query.items, 'Food items are required');
  assert.strictEqual(typeof query.name, 'string', 'Customer name must be a string');
  assert.notStrictEqual(query.name.trim(), '', 'Customer name cannot be empty');
}

function saveOrder(order) {
  const orderLine = JSON.stringify(order) + '\n';
  try {
    fs.appendFileSync(ordersFile, orderLine, 'utf8');
    appendReport(order);
    if (fs.existsSync(ordersFile)) {
      fs.copyFileSync(ordersFile, backupFile);
    }
    logActivity(`Order saved: ${order.orderId}`);
  } catch (error) {
    throw new Error(`Unable to save order: ${error.message}`);
  }
}

function readOrders() {
  try {
    const content = fs.readFileSync(ordersFile, 'utf8');
    return content
      .split('\n')
      .filter(Boolean)
      .map((line) => JSON.parse(line));
  } catch (error) {
    if (error.code === 'ENOENT') return [];
    throw new Error(`Unable to read orders: ${error.message}`);
  }
}

function findOrderById(orderId) {
  const orders = readOrders();
  return orders.find((order) => order.orderId === orderId);
}

function streamReport(reportPath, res) {
  if (!fs.existsSync(reportPath)) {
    throw new Error('Report file does not exist.');
  }
  res.writeHead(200, {
    'Content-Type': 'text/plain',
    'Content-Disposition': 'attachment; filename="orders-report.txt"',
  });
  const readStream = fs.createReadStream(reportPath, { encoding: 'utf8' });
  readStream.pipe(res);
  readStream.on('error', (err) => {
    res.end(`Error streaming report: ${err.message}`);
  });
}

function delayedConfirmation(orderId) {
  setTimeout(() => {
    logActivity(`Delayed confirmation: Order ${orderId} has been processed.`);
    console.log(`Delayed confirmation: Order ${orderId} has been processed.`);
  }, 5000);
}

function startBackgroundTimer() {
  setInterval(() => {
    logActivity('Background inventory check executed.');
  }, 30 * 1000);
}

function formatConfirmationMessage(order) {
  return util.format('Order %s for %s has been confirmed.', order.orderId, order.customerName);
}

function inspectObject(order) {
  return util.inspect(order, { depth: 4, colors: false });
}

module.exports = {
  logActivity,
  generateOrderId,
  assertOrderParams,
  saveOrder,
  readOrders,
  findOrderById,
  streamReport,
  delayedConfirmation,
  startBackgroundTimer,
  formatConfirmationMessage,
  inspectObject,
};
