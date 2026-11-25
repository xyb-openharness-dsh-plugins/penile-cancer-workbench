import test from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)))

test('ui-parity: public/ 与 prototypes/v0.1/ 定点移植一致', () => {
  const out = execFileSync(process.execPath, [join(ROOT, 'scripts/migrate-public.mjs'), '--check'], { cwd: ROOT, encoding: 'utf8' })
  assert.ok(out.includes('一致'))
})
