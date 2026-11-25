import test from 'node:test'
import assert from 'node:assert/strict'
import { normalizeApiBase, validateApiBase, buildApiUrl, guardStartupApiBase, detectForm } from '../lib/api-base.js'

test('api-base: standalone 与 hosted 形态识别与路径拼接', () => {
  assert.equal(normalizeApiBase(''), '')
  assert.equal(normalizeApiBase('/'), '')
  assert.equal(normalizeApiBase('/api/penile-cancer/'), '/api/penile-cancer')
  assert.equal(detectForm(''), 'standalone')
  assert.equal(detectForm('/api/penile-cancer'), 'hosted')
  assert.equal(buildApiUrl('', '/api/bootstrap'), '/api/bootstrap')
  assert.equal(buildApiUrl('/api/penile-cancer', '/api/bootstrap'), '/api/penile-cancer/api/bootstrap')
})

test('api-base: 拒绝完整 URL、尾部 /api 与空白', () => {
  assert.equal(validateApiBase('http://127.0.0.1:7838').ok, false)
  assert.equal(validateApiBase('/api').ok, false)
  assert.equal(validateApiBase('/penile/api').ok, false)
  assert.equal(validateApiBase('/api/penile cancer').ok, false)
  const g = guardStartupApiBase('/api')
  assert.equal(g.ok, false)
  assert.ok(g.banner && g.banner.title)
})
