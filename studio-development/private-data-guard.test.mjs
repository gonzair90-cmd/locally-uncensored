import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkFile } from './private-data-guard.mjs';

const rules = (path, content) => checkFile(path, content).map((f) => f.rule);

test('environment and key files are blocked, examples are allowed', () => {
  assert.deepEqual(rules('.env'), ['env-file']);
  assert.deepEqual(rules('app/.env.production'), ['env-file']);
  assert.deepEqual(rules('.env.example'), []);
  assert.deepEqual(rules('certs/server.pem'), ['key-file']);
  assert.deepEqual(rules('config/credentials.json'), ['credentials-file']);
});

test('local studio data and business record exports are blocked', () => {
  assert.deepEqual(rules('studio-private/brands.json'), ['local-studio-data']);
  assert.deepEqual(rules('exports/customer-list.csv'), ['business-records']);
  assert.deepEqual(rules('imports/Supplier_Price_List.xlsx'), ['business-records']);
  assert.deepEqual(rules('docs/sample-chart.csv'), []);
});

test('secret patterns in content are flagged', () => {
  const fake = (prefix, n) => prefix + 'A'.repeat(n);
  assert.deepEqual(rules('a.ts', `const t = "${fake('ghp_', 36)}"`), ['github-token']);
  assert.deepEqual(rules('a.ts', `key=${fake('AKIA', 16)}`), ['aws-access-key']);
  assert.deepEqual(rules('a.ts', `k: '${fake('sk-ant-', 40)}'`), ['anthropic-key']);
  assert.deepEqual(rules('a.ts', '-----BEGIN ' + 'PRIVATE KEY-----'), ['private-key-block']);
});

test('ordinary source passes', () => {
  assert.deepEqual(rules('src/lib/quote.ts', 'export const marginPct = (p, c) => (p - c) / p;'), []);
  assert.deepEqual(rules('src/lib/notes.md', 'Use sk- prefixed keys only in a local .env file.'), []);
});
