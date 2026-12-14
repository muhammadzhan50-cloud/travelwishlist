import { readFile, writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dirname, '..', 'data');
const DATA_FILE = path.join(DATA_DIR, 'destinations.json');

/** Reads and parses the data file. Creates an empty file if it does not exist. */
async function readData() {
  let raw;
  try {
    raw = await readFile(DATA_FILE, 'utf-8');
  } catch (err) {
    if (err.code === 'ENOENT') {
      await writeData([]);
      return [];
    }
    throw err;
  }

  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) throw new Error('Data file must contain a JSON array');
    return parsed;
  } catch (err) {
    // The server turns this error into a 500 response
    throw new Error(`Invalid JSON in data file: ${err.message}`);
  }
}

async function writeData(items) {
  await mkdir(DATA_DIR, { recursive: true });
  await writeFile(DATA_FILE, JSON.stringify(items, null, 2), 'utf-8');
}

/** Returns all destinations, optionally filtered by country (case-insensitive). */
export async function getAll(country) {
  const items = await readData();
  if (!country) return items;
  const wanted = country.trim().toLowerCase();
  return items.filter((d) => String(d.country).toLowerCase() === wanted);
}

export async function getById(id) {
  const items = await readData();
  return items.find((d) => d.id === id) ?? null;
}

export async function create(data) {
  const items = await readData();
  items.push(data);
  await writeData(items);
  return data;
}