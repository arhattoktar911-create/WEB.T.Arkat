'use strict';

const http = require('node:http');
const fs = require('node:fs/promises');
const path = require('node:path');
const { URL } = require('node:url');

const { calculateOrderTotal } = require('./lib/calculator');
const { validateOrderInput } = require('./lib/validate');
const { readHistory, appendHistory, clearHistory, historyToCsv } = require('./lib/storage');
const { sendJson, sendHtml, sendText, readRequestBody, escapeHtml } = require('./lib/http-utils');

const PORT = Number(process.env.PORT) || 3000;
const PUBLIC_DIR = path.join(__dirname, 'public');

function renderResultPage(result) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Order Calculation Result — Variant 15</title>
  <link rel="stylesheet" href="/style.css" />
</head>
<body>
  <div class="container">
    <header>
      <h1>Order Total Calculation</h1>
      <p>Variant 15 — Restaurant and Food Delivery</p>
    </header>

    <table class="result-table">
      <tbody>
        <tr>
          <th>Subtotal</th>
          <td>${escapeHtml(result.subtotal)} KZT</td>
        </tr>
        <tr>
          <th>Distance</th>
          <td>${escapeHtml(result.distance)} km</td>
        </tr>
        <tr>
          <th>Rush Hour</th>
          <td>${result.rushHour ? 'Yes (×1.5)' : 'No'}</td>
        </tr>
        <tr>
          <th>Delivery Fee</th>
          <td>${escapeHtml(result.deliveryFee)} KZT ${result.freeDeliveryApplied ? '(Free delivery applied)' : ''}</td>
        </tr>
        <tr>
          <th>Promo Code Discount</th>
          <td>−${escapeHtml(result.discount)} KZT ${result.promoCode ? `(${escapeHtml(result.promoCode)})` : '(None)'}</td>
        </tr>
        <tr>
          <th>Tip (${escapeHtml(result.tipPercent)}%)</th>
          <td>${escapeHtml(result.tip)} KZT</td>
        </tr>
        <tr>
          <th>Order Tier</th>
          <td>${escapeHtml(result.orderTier)}</td>
        </tr>
        <tr class="total-row">
          <th>Total to Pay</th>
          <td>${escapeHtml(result.total)} KZT</td>
        </tr>
      </tbody>
    </table>

    <div class="nav-links">
      <a href="/" class="btn">New Calculation</a>
      <a href="/api/history" class="btn btn-secondary">View History (JSON)</a>
      <a href="/api/history.csv" class="btn btn-secondary">Download CSV</a>
    </div>

    <footer>
      Student: <strong>Arkat Toktar</strong> | Student ID: <strong>253672</strong> | Variant 15: Restaurant and Food Delivery
    </footer>
  </div>
</body>
</html>`;
}

function renderErrorPage(errors) {
  const listItems = errors.map((err) => `<li>${escapeHtml(err)}</li>`).join('');
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Validation Error (400) — Variant 15</title>
  <link rel="stylesheet" href="/style.css" />
</head>
<body>
  <div class="container">
    <header>
      <h1>400 Bad Request</h1>
      <p>Please fix the following validation errors:</p>
    </header>

    <div class="error-box">
      <strong>Invalid input:</strong>
      <ul>${listItems}</ul>
    </div>

    <div class="nav-links">
      <a href="/" class="btn">Back to Form</a>
    </div>

    <footer>
      Student: <strong>Arkat Toktar</strong> | Student ID: <strong>253672</strong> | Variant 15: Restaurant and Food Delivery
    </footer>
  </div>
</body>
</html>`;
}

function renderAboutPage() {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>About — Variant 15</title>
  <link rel="stylesheet" href="/style.css" />
</head>
<body>
  <div class="container">
    <header>
      <h1>About This Project</h1>
      <p>Web Technologies 2 (Back End) — Assignment 1</p>
    </header>

    <table class="result-table">
      <tbody>
        <tr><th>Student Name</th><td>Arkat Toktar</td></tr>
        <tr><th>Student ID</th><td>253672</td></tr>
        <tr><th>Variant</th><td>Variant 15</td></tr>
        <tr><th>Domain</th><td>Restaurant and Food Delivery</td></tr>
        <tr><th>Runtime</th><td>Node.js (core <code>http</code>, <code>fs/promises</code>, <code>node:test</code>)</td></tr>
      </tbody>
    </table>

    <div class="nav-links">
      <a href="/" class="btn">Back to Calculator</a>
    </div>

    <footer>
      Student: <strong>Arkat Toktar</strong> | Student ID: <strong>253672</strong> | Variant 15: Restaurant and Food Delivery
    </footer>
  </div>
</body>
</html>`;
}

const routes = new Map();

routes.set('GET /', async (req, res) => {
  const html = await fs.readFile(path.join(PUBLIC_DIR, 'index.html'), 'utf8');
  sendHtml(res, 200, html);
});

routes.set('GET /style.css', async (req, res) => {
  const css = await fs.readFile(path.join(PUBLIC_DIR, 'style.css'), 'utf8');
  sendText(res, 200, css, 'text/css; charset=utf-8');
});

routes.set('GET /about', async (req, res) => {
  sendHtml(res, 200, renderAboutPage());
});

routes.set('POST /calculate', async (req, res) => {
  const rawBody = await readRequestBody(req);
  const contentType = req.headers['content-type'] || '';
  let input = {};

  if (contentType.includes('application/json')) {
    try {
      input = JSON.parse(rawBody || '{}');
    } catch {
      sendHtml(res, 400, renderErrorPage(['Invalid JSON body.']));
      return;
    }
  } else {
    const params = new URLSearchParams(rawBody);
    input = Object.fromEntries(params.entries());
  }

  const validation = validateOrderInput(input);
  if (!validation.valid) {
    sendHtml(res, 400, renderErrorPage(validation.errors));
    return;
  }

  const result = calculateOrderTotal(validation.data);
  await appendHistory(result);
  sendHtml(res, 200, renderResultPage(result));
});

routes.set('GET /api/calculate', async (req, res, url) => {
  const input = {
    subtotal: url.searchParams.get('subtotal'),
    distance: url.searchParams.get('distance'),
    rushHour: url.searchParams.get('rushHour'),
    promoCode: url.searchParams.get('promoCode'),
    tipPercent: url.searchParams.get('tipPercent')
  };

  const validation = validateOrderInput(input);
  if (!validation.valid) {
    sendJson(res, 400, { error: 'Validation failed', details: validation.errors });
    return;
  }

  const result = calculateOrderTotal(validation.data);
  const saved = await appendHistory(result);
  sendJson(res, 200, saved);
});

routes.set('GET /api/history', async (req, res, url) => {
  const rawLimit = url.searchParams.get('limit');
  let limit = 20;
  if (rawLimit !== null && rawLimit.trim() !== '') {
    const parsed = Number(rawLimit);
    if (!Number.isInteger(parsed) || parsed < 1 || parsed > 100) {
      sendJson(res, 400, { error: 'limit must be an integer between 1 and 100' });
      return;
    }
    limit = parsed;
  }

  const history = await readHistory();
  sendJson(res, 200, history.slice(0, limit));
});

routes.set('GET /api/history.csv', async (req, res) => {
  const history = await readHistory();
  const csv = historyToCsv(history);
  sendText(res, 200, csv, 'text/csv; charset=utf-8', {
    'Content-Disposition': 'attachment; filename="history.csv"'
  });
});

routes.set('DELETE /api/history', async (req, res) => {
  await clearHistory();
  res.writeHead(204);
  res.end();
});

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
    const routeKey = `${req.method} ${url.pathname}`;
    const handler = routes.get(routeKey);

    if (!handler) {
      if (url.pathname.startsWith('/api/')) {
        sendJson(res, 404, { error: 'Endpoint not found' });
      } else {
        sendText(res, 404, '404 Not Found');
      }
      return;
    }

    await handler(req, res, url);
  } catch (err) {
    console.error('Server error:', err);
    if (!res.headersSent) {
      sendJson(res, 500, { error: 'Internal Server Error' });
    }
  }
});

if (require.main === module) {
  server.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT} (Variant 15: Restaurant and Food Delivery)`);
  });
}

module.exports = server;
