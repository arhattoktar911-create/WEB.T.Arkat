'use strict';

const fs = require('node:fs/promises');
const path = require('node:path');

const DATA_DIR = path.join(__dirname, '..', 'data');
const HISTORY_FILE = path.join(DATA_DIR, 'history.json');

// Promise queue to serialize concurrent writes and avoid file corruption
let writeQueue = Promise.resolve();

async function ensureStorage() {
  await fs.mkdir(DATA_DIR, { recursive: true });
  try {
    await fs.access(HISTORY_FILE);
  } catch {
    await fs.writeFile(HISTORY_FILE, '[]\n', 'utf8');
  }
}

async function readHistory() {
  await ensureStorage();
  try {
    const raw = await fs.readFile(HISTORY_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

async function appendHistory(entry) {
  const run = async () => {
    const history = await readHistory();
    const record = {
      id: Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 7),
      createdAt: new Date().toISOString(),
      ...entry
    };
    history.unshift(record);
    await fs.writeFile(HISTORY_FILE, JSON.stringify(history, null, 2) + '\n', 'utf8');
    return record;
  };

  writeQueue = writeQueue.then(run, run);
  return writeQueue;
}

async function clearHistory() {
  const run = async () => {
    await ensureStorage();
    await fs.writeFile(HISTORY_FILE, '[]\n', 'utf8');
  };

  writeQueue = writeQueue.then(run, run);
  return writeQueue;
}

function historyToCsv(items) {
  const headers = [
    'id',
    'createdAt',
    'subtotal',
    'distance',
    'rushHour',
    'promoCode',
    'tipPercent',
    'deliveryFee',
    'discount',
    'tip',
    'total',
    'orderTier'
  ];

  const escapeCsv = (val) => {
    const str = val === null || val === undefined ? '' : String(val);
    if (/[",\n]/.test(str)) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const rows = items.map((item) => headers.map((h) => escapeCsv(item[h])).join(','));
  return [headers.join(','), ...rows].join('\n') + '\n';
}

module.exports = {
  readHistory,
  appendHistory,
  clearHistory,
  historyToCsv
};
