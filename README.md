# Variant 15: Restaurant and Food Delivery

Student: **Arkat Toktar** (Student ID: **253672**)

Plain Node.js server implementing the Restaurant and Food Delivery order total calculator, server-side validation, JSON file persistence, and HTML/JSON/CSV endpoints.

## Run Instructions

1. Run tests: `npm test`
2. Start server: `npm start` (or `npm run dev`)
3. Open `http://localhost:3000` in your browser.

## Environment Variables

- `PORT` — server port (default: `3000`).

## Pricing Rules

- Delivery fee: **500 KZT** up to 3 km, **+150 KZT** per extra km (rounded up).
- Rush hour multiplier: **×1.5** on delivery fee.
- Free delivery when subtotal is **> 15,000 KZT**.
- Promo code **STUDENT10**: **−10%** discount on subtotal.
- Tip: percentage of subtotal.

## Endpoints

| Method | Path | Description | Status |
| --- | --- | --- | --- |
| `GET` | `/` | Order calculator form HTML | `200` |
| `GET` | `/style.css` | Stylesheet | `200` |
| `POST` | `/calculate` | Submit form; renders result (`200`) or validation errors (`400`) | `200` / `400` |
| `GET` | `/api/calculate` | Query-parameter calculation (`subtotal`, `distance`, `rushHour`, `promoCode`, `tipPercent`) | `200` / `400` |
| `GET` | `/api/history` | History list (`?limit=1..100`, default `20`), returns JSON array | `200` / `400` |
| `GET` | `/api/history.csv` | Download history as CSV | `200` |
| `DELETE` | `/api/history` | Clear history | `204` |
| `GET` | `/about` | Author, student ID, variant, and domain info | `200` |

## Decisions

Built the server with Node.js core `http` and `Map`-based routing to keep zero external runtime dependencies. Isolated calculation logic in a pure function (`lib/calculator.js`) so it can be unit-tested directly with `node:test`. Added a promise queue in `lib/storage.js` to serialize concurrent writes to `data/history.json`.

## Screenshots

### 1. Form (`GET /`)
![Order Calculator Form](screenshots/form.png)

### 2. Result (`POST /calculate`)
![Order Calculation Result](screenshots/result.png)

### 3. Validation Error (`400 Bad Request`)
![Validation Error 400](screenshots/error-400.png)

### 4. Postman (`GET /api/calculate`)
![Postman API Response](screenshots/postman-api.png)

## Repository
https://github.com/arhattoktar911-create/WEB.T.Arkat
