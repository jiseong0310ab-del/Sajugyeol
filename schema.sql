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

-- International (EN/JA) paid reports sold through Gumroad license keys.
-- The Worker also creates this table automatically on the first unlock.
-- Stores only a one-way hash of the license key and the chart symbols (no birth date, no e-mail).
CREATE TABLE IF NOT EXISTS global_licenses (
  license_hash TEXT PRIMARY KEY,
  sale_id TEXT,
  product TEXT NOT NULL CHECK(product IN ('personal','compatibility')),
  input TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'active' CHECK(status IN ('active','revoked')),
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  last_opened_at TEXT
);
