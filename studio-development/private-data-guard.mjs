/**
 * Private-data guard for the public studio fork. Dependency-free.
 * Flags file paths and contents that must never be committed here:
 * credentials, keys, customer or supplier records, and local studio data.
 *
 * Usage:
 *   node studio-development/private-data-guard.mjs [--base <ref>] [paths...]
 * With --base, checks files changed since <ref> (default: nine-authority-studio).
 * With explicit paths, checks only those. Exit code 1 when anything is flagged.
 */
import { readFileSync, statSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { basename } from 'node:path';
import { fileURLToPath } from 'node:url';

export const BLOCKED_PATH_RULES = [
  { id: 'env-file', test: (p) => /(^|\/)\.env(\..+)?$/.test(p) && !/\.env\.example$/.test(p) },
  { id: 'key-file', test: (p) => /\.(pem|key|p12|pfx|keystore|jks)$/i.test(p) },
  { id: 'credentials-file', test: (p) => /(^|\/)(credentials|secrets?)(\.[a-z]+)?$/i.test(basename(p)) },
  { id: 'local-studio-data', test: (p) => /(^|\/)studio-private\//.test(p) },
  { id: 'business-records', test: (p) => /\.(csv|xlsx|xls)$/i.test(p) && /(customer|client|supplier|vendor|wholesale|price[-_ ]?list|orders?)/i.test(basename(p)) },
];

export const SECRET_CONTENT_RULES = [
  { id: 'private-key-block', re: /-----BEGIN (RSA |EC |OPENSSH |DSA )?PRIVATE KEY-----/ },
  { id: 'github-token', re: /\b(ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9]{36,}\b/ },
  { id: 'github-fine-grained-token', re: /\bgithub_pat_[A-Za-z0-9_]{60,}\b/ },
  { id: 'openai-style-key', re: /\bsk-(?!ant-)(proj-)?[A-Za-z0-9_-]{32,}\b/ },
  { id: 'anthropic-key', re: /\bsk-ant-[A-Za-z0-9_-]{32,}\b/ },
  { id: 'aws-access-key', re: /\bAKIA[0-9A-Z]{16}\b/ },
  { id: 'payment-live-key', re: /\b(sk|rk)_live_[A-Za-z0-9]{20,}\b/ },
  { id: 'google-api-key', re: /\bAIza[0-9A-Za-z_-]{35}\b/ },
  { id: 'slack-token', re: /\bxox[baprs]-[A-Za-z0-9-]{10,}\b/ },
];

const MAX_SCAN_BYTES = 2 * 1024 * 1024;

/** Pure check of one file: path rules plus content rules. Returns findings. */
export function checkFile(path, content) {
  const findings = [];
  for (const rule of BLOCKED_PATH_RULES) if (rule.test(path)) findings.push({ path, rule: rule.id });
  if (typeof content === 'string') {
    for (const rule of SECRET_CONTENT_RULES) if (rule.re.test(content)) findings.push({ path, rule: rule.id });
  }
  return findings;
}

function changedFiles(base) {
  const out = execFileSync('git', ['diff', '--name-only', '--diff-filter=ACMR', `${base}...HEAD`], { encoding: 'utf8' });
  const staged = execFileSync('git', ['diff', '--name-only', '--cached', '--diff-filter=ACMR'], { encoding: 'utf8' });
  return [...new Set((out + '\n' + staged).split('\n').map((s) => s.trim()).filter(Boolean))];
}

function readIfText(path) {
  try {
    if (statSync(path).size > MAX_SCAN_BYTES) return undefined;
    const buf = readFileSync(path);
    if (buf.includes(0)) return undefined;
    return buf.toString('utf8');
  } catch { return undefined; }
}

export function run(argv) {
  let base = 'origin/nine-authority-studio';
  const paths = [];
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--base') base = argv[++i];
    else paths.push(argv[i]);
  }
  const files = paths.length ? paths : changedFiles(base);
  const findings = files.flatMap((p) => checkFile(p, readIfText(p)));
  for (const f of findings) console.error(`BLOCKED ${f.rule}: ${f.path}`);
  console.log(`private-data-guard: ${files.length} file(s) checked, ${findings.length} finding(s)`);
  return findings.length ? 1 : 0;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) process.exit(run(process.argv.slice(2)));
