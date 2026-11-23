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

-- v2 orders (created automatically on first use by server-v2/payments.mjs; kept here for reference).
-- chart holds only pillars + {sex, birthYear, startYears}: no birth date, time, place or name.
CREATE TABLE IF NOT EXISTS v2_orders (
  order_id TEXT PRIMARY KEY,
  product TEXT NOT NULL,
  locale TEXT NOT NULL,
  currency TEXT NOT NULL,
  amount INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','paid','cancelled')),
  provider TEXT NOT NULL DEFAULT 'payapp',
  mul_no TEXT UNIQUE,
  claim_hash TEXT NOT NULL,
  recovery_hash TEXT NOT NULL UNIQUE,
  chart TEXT NOT NULL,
  last_event_at TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  paid_at TEXT
);
CREATE INDEX IF NOT EXISTS idx_v2_orders_mul_no ON v2_orders(mul_no);

-- Anonymous daily funnel counts (no cookie, IP or birth data). Created on first use by server-v2/preview-api.mjs.
CREATE TABLE IF NOT EXISTS v2_funnel (
  day TEXT NOT NULL,
  event TEXT NOT NULL,
  locale TEXT NOT NULL,
  collection TEXT NOT NULL,
  count INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (day,event,locale,collection)
);
