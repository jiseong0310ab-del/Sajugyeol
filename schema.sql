-- Run on Cloudflare D1 BEFORE enabling payments.
CREATE TABLE IF NOT EXISTS orders (
  order_id TEXT PRIMARY KEY,
  access_token TEXT NOT NULL UNIQUE,
  status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','paid','cancelled')),
  amount INTEGER NOT NULL,
  mul_no TEXT UNIQUE,
  pillars TEXT NOT NULL,
  profile TEXT NOT NULL,
  last_event_at TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  paid_at TEXT
);
CREATE INDEX IF NOT EXISTS idx_orders_mul_no ON orders(mul_no);
