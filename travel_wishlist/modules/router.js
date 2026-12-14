import { readFile } from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import * as storage from './storage.js';
import { validateDestination } from './validator.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC_DIR = path.join(__dirname, '..', 'public');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
};

const STATIC_FILES = {
  '/': 'index.html',
  '/index.html': 'index.html',
  '/style.css': 'style.css',
  '/app.js': 'app.js',
};

const API_BASE = '/api/destinations';

/** Sends a JSON response. */
function sendJson(res, status, data, extraHeaders = {}) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', ...extraHeaders });
  res.end(JSON.stringify(data));
}

/** Errors always have the same format: { "error": "message" } */
function sendError(res, status, message, extraHeaders = {}) {
  sendJson(res, status, { error: message }, extraHeaders);
}

function sendMethodNotAllowed(res, allowed) {
  sendError(res, 405, `Method Not Allowed. Allowed methods: ${allowed.join(', ')}`, {
    Allow: allowed.join(', '),
  });
}

async function serveStatic(res, fileName) {
  const filePath = path.join(PUBLIC_DIR, fileName);
  const content = await readFile(filePath);
  const type = MIME_TYPES[path.extname(fileName)] ?? 'application/octet-stream';
  res.writeHead(200, { 'Content-Type': type });
  res.end(content);
}

function sendNotFoundPage(res) {
  res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
  res.end('<!DOCTYPE html><html><head><title>404</title></head><body><h1>404 Not Found</h1><p><a href="/">Back to home</a></p></body></html>');
}

/** Reads the whole request body from the stream. */
async function readBody(req) {
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  return Buffer.concat(chunks).toString('utf-8');
}

/**
 * Main router. Unexpected errors are thrown and caught in server.js (500).
 */
export async function handleRequest(req, res) {
  const url = new URL(req.url, 'http://localhost');
  const { pathname } = url;
  const method = req.method;

  // ---------- Static files ----------
  if (STATIC_FILES[pathname]) {
    if (method !== 'GET') return sendMethodNotAllowed(res, ['GET']);
    return serveStatic(res, STATIC_FILES[pathname]);
  }

  // ---------- API ----------
  if (pathname === API_BASE) {
    if (method === 'GET') {
      const country = url.searchParams.get('country');
      const items = await storage.getAll(country);
      return sendJson(res, 200, items);
    }

    if (method === 'POST') {
      const raw = await readBody(req);
      let body;
      try {
        body = JSON.parse(raw);
      } catch {
        return sendError(res, 400, 'Invalid JSON in request body');
      }

      const { error, value } = validateDestination(body);
      if (error) return sendError(res, 400, error);

      const record = {
        id: crypto.randomUUID(), // id is always generated on the server
        ...value,
        addedAt: new Date().toISOString().slice(0, 10),
      };
      await storage.create(record);
      return sendJson(res, 201, record);
    }

    return sendMethodNotAllowed(res, ['GET', 'POST']);
  }

  if (pathname.startsWith(API_BASE + '/')) {
    const id = decodeURIComponent(pathname.slice(API_BASE.length + 1));
    if (method !== 'GET') return sendMethodNotAllowed(res, ['GET']);

    const item = await storage.getById(id);
    if (!item) return sendError(res, 404, `Destination with id ${id} not found`);
    return sendJson(res, 200, item);
  }

  // ---------- Unknown paths ----------
  if (pathname === '/api' || pathname.startsWith('/api/')) {
    return sendError(res, 404, `API path ${pathname} not found`);
  }
  return sendNotFoundPage(res);
}