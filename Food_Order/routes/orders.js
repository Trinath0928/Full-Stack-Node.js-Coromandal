const fs = require('fs');
const path = require('path');
const { EventEmitter } = require('events');
const { formatMessage, inspectObject, pageLayout } = require('./helpers');
const { generateOrderId, saveOrder, readOrders, findOrderById, streamReport, logActivity, delayedConfirmation, assertOrderParams } = require('../services/orderService');

const ordersEvent = new EventEmitter();
ordersEvent.on('newOrder', (order) => {
  const msg = `New order received: ${order.orderId} for ${order.customerName}`;
  logActivity(msg);
});

module.exports = {
  orderHandler: (req, res, parsedUrl) => {
    const action = parsedUrl.pathname.replace('/orders', '') || '/';

    if (action === '/' || action === '') {
      res.writeHead(200, { 'Content-Type': 'text/html' });
      res.end(pageLayout('Orders', `<div class="card"><h2>Orders section</h2><p>Use the buttons below to manage orders and reports.</p><div class="button-grid"><a class="route-button" href="/orders/place?name=Raj&phone=12345&items=Pizza,Burger&address=Home">Place Order</a><a class="route-button" href="/orders/view">View Orders</a><a class="route-button" href="/orders/search?id=ORDER_ID">Search Order</a><a class="route-button" href="/orders/download">Download Report</a></div></div>`));
      return;
    }

    if (action === '/place') {
      const query = parsedUrl.query;
      try {
        assertOrderParams(query);
        const orderId = generateOrderId();
        const order = {
          orderId,
          customerName: query.name,
          phone: query.phone,
          items: query.items || 'No items provided',
          address: query.address || 'No address provided',
          timestamp: new Date().toISOString(),
        };
        saveOrder(order);
        ordersEvent.emit('newOrder', order);
        delayedConfirmation(orderId);
        res.writeHead(200, { 'Content-Type': 'text/html' });
        res.end(pageLayout('Order Placed', `<div class="card"><h2>Success</h2><p>Order <strong>${orderId}</strong> placed for <strong>${order.customerName}</strong>.</p></div>`));
      } catch (error) {
        res.writeHead(400, { 'Content-Type': 'text/html' });
        res.end(formatMessage(error.message));
      }
      return;
    }

    if (action === '/view') {
      try {
        const orders = readOrders();
        res.writeHead(200, { 'Content-Type': 'text/html' });
        if (!orders.length) {
          res.end(pageLayout('All Orders', `<div class="card"><p>No orders found.</p></div>`));
          return;
        }
        const html = orders.map((order) => inspectObject(order)).join('<hr>');
        res.end(pageLayout('All Orders', html));
      } catch (error) {
        res.writeHead(500, { 'Content-Type': 'text/html' });
        res.end(pageLayout('Error', `<div class="card"><p>${error.message}</p></div>`));
      }
      return;
    }

    if (action === '/search') {
      const { id } = parsedUrl.query;
      if (!id) {
        res.writeHead(400, { 'Content-Type': 'text/html' });
        res.end(pageLayout('Search Order', `<div class="card"><p>Missing order id in query parameter. Use ?id=ORDER_ID</p></div>`));
        return;
      }
      try {
        const order = findOrderById(id);
        res.writeHead(200, { 'Content-Type': 'text/html' });
        if (!order) {
          res.end(pageLayout('Search Order', `<div class="card"><p>Order with id <strong>${id}</strong> not found.</p></div>`));
          return;
        }
        res.end(pageLayout('Found Order', inspectObject(order)));
      } catch (error) {
        res.writeHead(500, { 'Content-Type': 'text/html' });
        res.end(pageLayout('Error', `<div class="card"><p>${error.message}</p></div>`));
      }
      return;
    }

    if (action === '/download') {
      try {
        const reportPath = path.join(__dirname, '..', 'data', 'reports.txt');
        streamReport(reportPath, res);
      } catch (error) {
        res.writeHead(500, { 'Content-Type': 'text/html' });
        res.end(formatMessage(error.message));
      }
      return;
    }

    res.writeHead(404, { 'Content-Type': 'text/html' });
    res.end('<h1>Orders route not found</h1>');
  },
};
