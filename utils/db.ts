import * as SQLite from 'expo-sqlite';

let db: SQLite.SQLiteDatabase;

try {
  db = SQLite.openDatabaseSync('passmanager.db');
} catch (e) {
  console.error("Failed to open DB:", e);
}

export const initDb = () => {
  if (!db) return;
  db.execSync(`
    CREATE TABLE IF NOT EXISTS Categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT UNIQUE,
      icon TEXT,
      color TEXT,
      slug TEXT UNIQUE
    );
    CREATE TABLE IF NOT EXISTS Accounts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      categoryId INTEGER,
      title TEXT,
      username TEXT,
      encrypted_password TEXT,
      encrypted_note TEXT,
      created_at TEXT
    );
    CREATE TABLE IF NOT EXISTS Settings (
      key TEXT PRIMARY KEY,
      value TEXT
    );
  `);

  try {
    const res = db.getFirstSync<{count: number}>("SELECT COUNT(*) as count FROM Categories");
    if (res && res.count === 0) {
      db.runSync(`INSERT INTO Categories (name, icon, color, slug) VALUES ('Redes sociales', 'people', '#1E90FF', 'social')`);
      db.runSync(`INSERT INTO Categories (name, icon, color, slug) VALUES ('Aplicaciones', 'grid', '#FF4500', 'apps')`);
      db.runSync(`INSERT INTO Categories (name, icon, color, slug) VALUES ('Billeteras Virtuales', 'wallet', '#32CD32', 'wallets')`);
      db.runSync(`INSERT INTO Categories (name, icon, color, slug) VALUES ('Bancos', 'business', '#FFD700', 'banks')`);
      db.runSync(`INSERT INTO Categories (name, icon, color, slug) VALUES ('Notas', 'document-text', '#A9A9A9', 'notes')`);
    }
  } catch (e) {
    console.error("Error inserting categories", e);
  }
};

export const hasMasterPasswordAssigned = () => {
  if (!db) return false;
  try {
    const res = db.getFirstSync<{value: string}>("SELECT value FROM Settings WHERE key = 'master_hash'");
    return !!res;
  } catch (e) {
    return false;
  }
};

export const verifyMasterPasswordHash = (hash: string) => {
  if (!db) return false;
  try {
    const res = db.getFirstSync<{value: string}>("SELECT value FROM Settings WHERE key = 'master_hash'");
    return res?.value === hash;
  } catch (e) {
    return false;
  }
};

export const setMasterPasswordHash = (hash: string) => {
  if (!db) return;
  try {
    db.runSync("INSERT OR REPLACE INTO Settings (key, value) VALUES ('master_hash', ?)", hash);
  } catch (e) {
    console.error("Error setting master password", e);
  }
};

export default db;
