-- Monthly reminder opt-ins: the per-child email a paid plan sells.
-- One row per child (email + birthday): the opt-in, its one-click unsubscribe
-- token, whether the address was confirmed, and the last month age it was sent
-- for (so a child gets one email per month, never two).
CREATE TABLE IF NOT EXISTS shipsite_reminders (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL,
  birthday TEXT NOT NULL,
  tier TEXT NOT NULL DEFAULT 'free-launch',
  token TEXT NOT NULL UNIQUE,
  active INTEGER NOT NULL DEFAULT 1,
  verified INTEGER NOT NULL DEFAULT 0,
  last_sent_month INTEGER,
  created_at TEXT NOT NULL,
  UNIQUE (email, birthday)
);

CREATE INDEX IF NOT EXISTS shipsite_reminders_due_idx ON shipsite_reminders (active, verified);
