'use strict';
const path = require('path');
const fs = require('fs');
const Database = require('better-sqlite3');

const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, 'data');
fs.mkdirSync(path.join(DATA_DIR, 'files'), { recursive: true });
fs.mkdirSync(path.join(DATA_DIR, 'thumbs'), { recursive: true });

const db = new Database(path.join(DATA_DIR, 'assets.db'));
db.pragma('journal_mode = WAL');
db.pragma('synchronous = NORMAL');

db.exec(`
CREATE TABLE IF NOT EXISTS assets (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  title      TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  category   TEXT NOT NULL,
  tags       TEXT NOT NULL DEFAULT '',
  format     TEXT NOT NULL,            -- png | psd | jpg | webp | svg
  filename   TEXT NOT NULL,            -- fichier original (dans data/files)
  thumb      TEXT NOT NULL,            -- miniature webp (dans data/thumbs)
  width      INTEGER NOT NULL,
  height     INTEGER NOT NULL,
  size       INTEGER NOT NULL,         -- octets
  color      TEXT NOT NULL DEFAULT '#222222', -- couleur dominante (placeholder)
  downloads  INTEGER NOT NULL DEFAULT 0,
  likes      INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_assets_category ON assets(category);
CREATE INDEX IF NOT EXISTS idx_assets_format   ON assets(format);
CREATE INDEX IF NOT EXISTS idx_assets_created  ON assets(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_assets_dl       ON assets(downloads DESC);

CREATE VIRTUAL TABLE IF NOT EXISTS assets_fts USING fts5(
  title, description, tags, category,
  content='assets', content_rowid='id', tokenize='unicode61 remove_diacritics 2'
);
CREATE TRIGGER IF NOT EXISTS assets_ai AFTER INSERT ON assets BEGIN
  INSERT INTO assets_fts(rowid,title,description,tags,category)
  VALUES (new.id,new.title,new.description,new.tags,new.category);
END;
CREATE TRIGGER IF NOT EXISTS assets_ad AFTER DELETE ON assets BEGIN
  INSERT INTO assets_fts(assets_fts,rowid,title,description,tags,category)
  VALUES ('delete',old.id,old.title,old.description,old.tags,old.category);
END;
CREATE TRIGGER IF NOT EXISTS assets_au AFTER UPDATE ON assets BEGIN
  INSERT INTO assets_fts(assets_fts,rowid,title,description,tags,category)
  VALUES ('delete',old.id,old.title,old.description,old.tags,old.category);
  INSERT INTO assets_fts(rowid,title,description,tags,category)
  VALUES (new.id,new.title,new.description,new.tags,new.category);
END;
`);

module.exports = { db, DATA_DIR };
