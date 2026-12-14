# Travel Wishlist

WT2 — Assignment 1 (Node.js server without frameworks). Project idea #5: **Travel Wishlist**.

## Run
npm start      # http://localhost:3000
npm run dev    # auto-restart on changes

## API
| Method | Path | Description | Status |
|---|---|---|---|
| GET | / | HTML page | 200 |
| GET | /style.css, /app.js | Static files | 200 |
| GET | /api/destinations | All destinations | 200 |
| GET | /api/destinations?country=Japan | Filter by country | 200 |
| GET | /api/destinations/:id | One destination | 200 / 404 |
| POST | /api/destinations | Create from JSON body | 201 / 400 |
| other method on known path | | Method Not Allowed + Allow header | 405 |
| unknown path | | JSON error (/api/*) or HTML page | 404 |

## Structure
- server.js — creates the server, logger and error handling (500)
- modules/router.js — routing and handlers
- modules/storage.js — async read/write of data/destinations.json
- modules/validator.js — validation of POST body
- modules/logger.js — logging to terminal and logs/requests.log
- public/ — frontend (HTML, CSS, JS)