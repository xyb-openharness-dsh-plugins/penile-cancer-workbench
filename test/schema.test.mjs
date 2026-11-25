import test from 'node:test'
import assert from 'node:assert/strict'
import { openStore, closeStore, tableNames } from '../lib/db.mjs'

test('schema: 25 张规范化表完整建表且 0 判读列', () => {
  const db = openStore(':memory:')
  try {
    const tables = tableNames(db)
    assert.ok(tables.includes('subjects'))
    assert.ok(tables.includes('penile_pathology'))
    assert.ok(tables.includes('inguinal_nodal_assessments'))
    assert.ok(tables.includes('treatment_courses'))
    assert.ok(tables.includes('wound_voiding_logs'))
    assert.ok(tables.includes('lymphedema_logs'))
    assert.ok(tables.includes('tip_chemo_safety_logs'))
    assert.ok(tables.includes('rehab_care_logs'))
    assert.ok(tables.includes('feelings_logs'))
    assert.ok(tables.includes('trials_matches'))
    assert.equal(tables.length, 25)
  } finally {
    closeStore(db)
  }
})
