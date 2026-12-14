import http from 'node:http';
import { handleRequest } from './modules/router.js';
import { logRequest } from './modules/logger.js';

const PORT = process.env.PORT || 3000;

const server = http.createServer(async (req, res) => {
  logRequest(req, res);
  try {
    await handleRequest(req, res);
  } catch (err) {
    // Details only in the terminal, never to the client
    console.error('Unexpected error:', err);
    if (!res.headersSent) {
      res.writeHead(500, { 'Content-Type': 'application/json; charset=utf-8' });
    }
    res.end(JSON.stringify({ error: 'Internal Server Error' }));
  }
});

server.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});