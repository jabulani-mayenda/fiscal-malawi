// Local-only synthetic traffic generator. It requires a short-lived JWT for a
// sandbox organisation and never contains a user ID, API key, or production data.
const { randomUUID } = require('node:crypto');

const API_URL = process.env.FISCAL_API_URL || 'http://localhost:5000/api/transactions';
const token = process.env.FISCAL_SIMULATOR_TOKEN;
if (!token) throw new Error('Set FISCAL_SIMULATOR_TOKEN to a sandbox user token.');

const methods = ['mobile_money', 'bank_transfer', 'cash'];
async function send(amount) {
  const sourceReference = `sandbox-${randomUUID()}`;
  const response = await fetch(API_URL, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      sourceReference,
      amount: amount.toFixed(2),
      currency: 'MWK',
      timestamp: new Date().toISOString(),
      paymentMethod: methods[Math.floor(Math.random() * methods.length)],
    }),
  });
  if (!response.ok) throw new Error(`Ingestion failed (${response.status}): ${await response.text()}`);
  console.log(`Recorded synthetic sandbox event ${sourceReference}`);
}

setInterval(() => send(Number((10 + Math.random() * 490).toFixed(2))).catch((error) => console.error(error.message)), 8000);
