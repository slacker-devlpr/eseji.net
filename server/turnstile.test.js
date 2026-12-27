import assert from 'node:assert/strict';
import test from 'node:test';
import { spawnSync } from 'node:child_process';

test('production refuses verification when the secret is missing', () => {
  const env = { ...process.env, NODE_ENV: 'production' };
  delete env.TURNSTILE_SECRET_KEY;
  const script = "import('./server/turnstile.js').then(async m => { try { await m.verifyTurnstileToken('test'); process.exit(1); } catch (e) { process.exit(e.status === 503 ? 0 : 2); } })";
  const result = spawnSync(process.execPath, ['-e', script], { cwd: process.cwd(), env });
  assert.equal(result.status, 0, result.stderr.toString());
});
