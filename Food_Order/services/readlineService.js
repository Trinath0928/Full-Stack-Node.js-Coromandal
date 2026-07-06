const readline = require('readline');
const { logActivity, formatConfirmationMessage } = require('./orderService');

function runReadlineUtility() {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  const answers = {};
  const questions = [
    { key: 'name', text: 'Customer name: ' },
    { key: 'phone', text: 'Phone number: ' },
    { key: 'items', text: 'Food items (comma-separated): ' },
    { key: 'address', text: 'Delivery address: ' },
  ];

  function ask(index) {
    if (index >= questions.length) {
      rl.close();
      const order = {
        orderId: `cli-${Date.now()}`,
        customerName: answers.name,
        phone: answers.phone,
        items: answers.items,
        address: answers.address,
        timestamp: new Date().toISOString(),
      };
      console.log('Order entered:');
      console.log(order);
      console.log(formatConfirmationMessage(order));
      logActivity(`Readline order entered: ${order.orderId}`);
      return;
    }

    rl.question(questions[index].text, (answer) => {
      answers[questions[index].key] = answer;
      ask(index + 1);
    });
  }

  ask(0);
}

module.exports = {
  runReadlineUtility,
};
