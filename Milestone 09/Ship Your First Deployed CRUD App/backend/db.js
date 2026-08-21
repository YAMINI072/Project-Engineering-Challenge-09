const Database = require('better-sqlite3');
const path = require('node:path');
const fs = require('node:fs');

const dbFile = process.env.DB_FILE || path.join(__dirname, 'study-sprint.db');
const resolvedDbFile = path.isAbsolute(dbFile) ? dbFile : path.resolve(__dirname, dbFile);
fs.mkdirSync(path.dirname(resolvedDbFile), { recursive: true });

const db = new Database(resolvedDbFile);
db.pragma('journal_mode = WAL');
db.exec(`
  CREATE TABLE IF NOT EXISTS study_sessions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    topic TEXT NOT NULL CHECK(length(trim(topic)) >= 2),
    minutes INTEGER NOT NULL CHECK(minutes BETWEEN 1 AND 1440),
    confidence INTEGER NOT NULL CHECK(confidence BETWEEN 1 AND 5),
    notes TEXT NOT NULL DEFAULT '',
    studied_at TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );
`);

module.exports = db;
