import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

test('Cloudflare preview is configured and cannot touch production D1 or take payments', () => {
  const config = JSON.parse(readFileSync(new URL('../wrangler.jsonc', import.meta.url), 'utf8'));
  assert.equal(config.name, 'sajugyeol');
  assert.equal(config.assets.binding, 'ASSETS');
  assert.equal(config.previews.vars.ENABLE_PAYMENTS, 'false');
  assert.equal(config.previews.vars.LEGAL_READY, 'false');
  assert.equal(config.previews.d1_databases, undefined);
  assert.ok(config.d1_databases.some((database) => database.binding === 'DB'));
});
