import { appendFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const LOG_DIR = path.join(__dirname, '..', 'logs');
const LOG_FILE = path.join(LOG_DIR, 'requests.log');

/**
 * Attaches a logger to the response: when the response is finished,
 * one line is printed to the terminal and appended to logs/requests.log.
 * Format: [ISO time] METHOD URL STATUS DURATIONms
 */
export function logRequest(req, res) {
  const start = Date.now();

  res.on('finish', async () => {
    const duration = Date.now() - start;
    const line = `[${new Date().toISOString()}] ${req.method} ${req.url} ${res.statusCode} ${duration}ms`;
    console.log(line);
    try {
      await mkdir(LOG_DIR, { recursive: true });
      await appendFile(LOG_FILE, line + '\n', 'utf-8');
    } catch (err) {
      console.error('Failed to write log file:', err.message);
    }
  });
}