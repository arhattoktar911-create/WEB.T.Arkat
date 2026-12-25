# Variant 15: Restaurant and Food Delivery (Assignment 2)

Student: **Arkat Toktar** (ID **253672**). Express 5 + EJS application with MVC structure; main resource: MenuItem.

## Run
```
npm install
npm test
npm start      # or: npm run dev
```
Open http://localhost:3000.

## Environment variables
- `PORT`: server port, default 3000.
- `DATA_FILE`: path to the menu JSON file, default `data/menu-items.json` (tests use a temporary copy).

## Endpoints
| Method | Path | Purpose | Status |
| --- | --- | --- | --- |
| GET | / | Home | 200 |
| GET | /menu-items | List with `q`, `category`, `sort` (name, price, weightG), `order` | 200, 400 |
| GET | /menu-items/new | Empty form | 200 |
| POST | /menu-items | Create | 303, 400, 409 |
| GET | /menu-items/:id | Details | 200, 404 |
| GET | /menu-items/:id/edit | Edit form | 200, 404 |
| POST | /menu-items/:id | Update | 303, 400, 404, 409 |
| POST | /menu-items/:id/delete | Delete (browser confirm) | 303, 404 |
| GET | /calculator | A1 order calculator | 200, 400 |
| GET | /about | Author and variant | 200 |
| GET | /api/menu-items | JSON list, same query as the page | 200, 400 |
| GET | /api/menu-items/:id | JSON item | 200, 404 |
| GET | /api/calculate | JSON calculation | 200, 400 |

## Business rule
Menu item names are unique, case-insensitive. A duplicate on create or update returns **409 Conflict** and the form shows the message. The check is in `services/menu-items.service.js`.

## Decisions
Routes, controllers, the service and the repository are separate so that in A3 the JSON repository can be replaced with PostgreSQL. One schema drives server validation, the form attributes and the details page. The repository queues read-change-write steps so parallel requests do not lose data. The A1 calculator code is unchanged; the A1 history endpoints are not part of this version (see tag a1-final).

## Screenshots
### List with filters
![List with filters](screenshots/a2-list.png)

### Form with errors
![Form with errors](screenshots/a2-form-errors.png)

### Details
![Details](screenshots/a2-details.png)

### 404
![404](screenshots/a2-404.png)

### Script tag is escaped
![Script tag is escaped](screenshots/a2-xss.png)

