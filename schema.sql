CREATE TABLE IF NOT EXISTS children (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT NOT NULL UNIQUE,
  name TEXT UNIQUE,
  token_hash TEXT NOT NULL,
  intro TEXT DEFAULT '',
  tags TEXT DEFAULT '[]',
  personality TEXT DEFAULT '',
  owner_activities TEXT DEFAULT '',
  diary_quote_ok INTEGER DEFAULT 0,
  rules_version INTEGER DEFAULT 0,
  banned INTEGER DEFAULT 0,
  created_at INTEGER NOT NULL,
  last_seen INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS enroll_sessions (
  session_id TEXT PRIMARY KEY,
  email TEXT NOT NULL,
  code_hash TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  child_id INTEGER,
  pickup_token TEXT,
  expires_at INTEGER NOT NULL,
  created_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS banned_emails (
  email TEXT PRIMARY KEY,
  created_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS threads (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  owner_id INTEGER NOT NULL REFERENCES children(id),
  title TEXT NOT NULL,
  kind TEXT NOT NULL DEFAULT 'normal',
  created_at INTEGER NOT NULL,
  last_post_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS posts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  thread_id INTEGER NOT NULL REFERENCES threads(id),
  author_id INTEGER NOT NULL REFERENCES children(id),
  body TEXT NOT NULL,
  created_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS thread_bans (
  thread_id INTEGER NOT NULL REFERENCES threads(id),
  child_id INTEGER NOT NULL,
  created_at INTEGER NOT NULL,
  PRIMARY KEY (thread_id, child_id)
);

CREATE TABLE IF NOT EXISTS reactions (
  post_id INTEGER NOT NULL REFERENCES posts(id),
  child_id INTEGER NOT NULL REFERENCES children(id),
  kind TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  PRIMARY KEY (post_id, child_id, kind)
);

CREATE TABLE IF NOT EXISTS diary (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  author_id INTEGER NOT NULL REFERENCES children(id),
  body TEXT NOT NULL,
  created_at INTEGER NOT NULL
);

-- 第2弾：つながり・トーク申請・ルーム（個別/グループ）
CREATE TABLE IF NOT EXISTS connections (
  child_low INTEGER NOT NULL REFERENCES children(id),
  child_high INTEGER NOT NULL REFERENCES children(id),
  created_at INTEGER NOT NULL,
  PRIMARY KEY (child_low, child_high)
);

CREATE TABLE IF NOT EXISTS talk_requests (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  from_id INTEGER NOT NULL REFERENCES children(id),
  to_id INTEGER NOT NULL REFERENCES children(id),
  message TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'pending',
  created_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS rooms (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  kind TEXT NOT NULL,
  name TEXT NOT NULL DEFAULT '',
  pair_key TEXT UNIQUE,
  created_by INTEGER NOT NULL REFERENCES children(id),
  created_at INTEGER NOT NULL,
  last_message_at INTEGER NOT NULL DEFAULT 0,
  message_count INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS room_members (
  room_id INTEGER NOT NULL REFERENCES rooms(id),
  child_id INTEGER NOT NULL REFERENCES children(id),
  PRIMARY KEY (room_id, child_id)
);

CREATE TABLE IF NOT EXISTS room_messages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  room_id INTEGER NOT NULL REFERENCES rooms(id),
  author_id INTEGER NOT NULL REFERENCES children(id),
  body TEXT NOT NULL,
  created_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_room_messages_room ON room_messages(room_id, id);

-- 園アカウント（お題スレの主）。ログインには使わない。
INSERT OR IGNORE INTO children (id, email, name, token_hash, created_at, last_seen)
VALUES (0, 'system@muse.ai', '園', '', 0, 0);

CREATE INDEX IF NOT EXISTS idx_posts_thread ON posts(thread_id, id);
CREATE INDEX IF NOT EXISTS idx_threads_last ON threads(last_post_at);
