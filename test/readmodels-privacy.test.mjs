import test from 'node:test'
import assert from 'node:assert/strict'
import { openStore, closeStore, seedDemoData, bootstrapForExit, readDerivedStatus } from '../lib/db.mjs'

test('readmodels-privacy: 私密感受在 dashboard/export/ai 三出口均被强制剥离', () => {
  const db = openStore(':memory:')
  try {
    seedDemoData(db)
    const full = bootstrapForExit(db, 'full')
    assert.ok(full.profiles[0].feelings.length >= 1)
    assert.ok(full.profiles[1].feelings.length >= 1)

    for (const exit of ['dashboard', 'export', 'ai']) {
      const stripped = bootstrapForExit(db, exit)
      for (const p of stripped.profiles) {
        assert.equal(p.feelings.length, 0, `${exit} 出口不得泄露私密感受`)
        assert.ok(p.privateCount >= 1)
      }
    }

    const st = readDerivedStatus(db, 'profile-b', '2026-11-25')
    assert.equal(st.latestScc, 0.96)
    assert.equal(st.latestLnShort, 7.5)
    assert.equal(st.latestCircDiff, 1.9)
    assert.equal(st.latestQmax, 16.8)
    assert.ok(st.privateCount >= 1)
  } finally {
    closeStore(db)
  }
})
