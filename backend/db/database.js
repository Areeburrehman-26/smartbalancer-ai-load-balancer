// SQLite database setup using better-sqlite3.
// Stores simulation runs and traffic history readings.

const path = require('path');
const Database = require('better-sqlite3');

const DB_PATH = path.join(__dirname, '..', 'smartbalancer.db');

let db;

function getDB() {
  if (!db) {
    db = new Database(DB_PATH);
    db.pragma('journal_mode = WAL');
    _initTables();
  }
  return db;
}

function _initTables() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS simulation_runs (
      id            INTEGER PRIMARY KEY AUTOINCREMENT,
      algorithm     TEXT    NOT NULL,
      requestCount  INTEGER NOT NULL,
      avgResponseTime INTEGER,
      distribution  TEXT,
      createdAt     TEXT    DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS traffic_history (
      id              INTEGER PRIMARY KEY AUTOINCREMENT,
      timestamp       TEXT    DEFAULT (datetime('now')),
      requestsPerSecond REAL,
      predictedValue    REAL
    );
  `);
}

/** Save a completed simulation run. */
function saveRun({ algorithm, requestCount, avgResponseTime, distribution }) {
  const stmt = getDB().prepare(`
    INSERT INTO simulation_runs (algorithm, requestCount, avgResponseTime, distribution)
    VALUES (?, ?, ?, ?)
  `);
  const info = stmt.run(
    algorithm,
    requestCount,
    avgResponseTime,
    JSON.stringify(distribution)
  );
  return info.lastInsertRowid;
}

/** Retrieve the last `limit` simulation runs, newest first. */
function getRuns(limit = 20) {
  const stmt = getDB().prepare(`
    SELECT * FROM simulation_runs ORDER BY id DESC LIMIT ?
  `);
  const rows = stmt.all(limit);
  return rows.map((r) => ({
    ...r,
    distribution: r.distribution ? JSON.parse(r.distribution) : {},
  }));
}

/** Save a traffic reading (used for charting prediction accuracy). */
function saveTrafficReading({ requestsPerSecond, predictedValue }) {
  const stmt = getDB().prepare(`
    INSERT INTO traffic_history (requestsPerSecond, predictedValue)
    VALUES (?, ?)
  `);
  stmt.run(requestsPerSecond, predictedValue);
}

/** Get the last `limit` traffic history rows. */
function getTrafficHistory(limit = 50) {
  const stmt = getDB().prepare(`
    SELECT * FROM traffic_history ORDER BY id DESC LIMIT ?
  `);
  return stmt.all(limit).reverse();
}

module.exports = {
  getDB,
  saveRun,
  getRuns,
  saveTrafficReading,
  getTrafficHistory,
};
