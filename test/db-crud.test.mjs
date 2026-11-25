import test from 'node:test'
import assert from 'node:assert/strict'
import { openStore, closeStore, seedDemoData, readBootstrap, createSubject, deleteSubject, addRecord, saveHospital } from '../lib/db.mjs'

test('db-crud: 播种 A/B 演示档案、新建真实档案、新增治疗与化验记录、保护演示档案不可删除', () => {
  const db = openStore(':memory:')
  try {
    const seeded = seedDemoData(db)
    assert.equal(seeded.profiles, 2)
    const boot = readBootstrap(db)
    assert.equal(boot.profiles.length, 2)
    assert.equal(boot.METRIC_DEFS.length, 8)
    assert.ok(boot.METRIC_DEFS.some((m) => m.key === 'PENILE_WOUND_VOIDING' && m.chartMode === 'discrete_node'))

    const created = createSubject(db, { name: '测试患者甲', ageYears: 56, meta: 'pT1bN0M0 随访' })
    assert.equal(created.isDemo, false)
    assert.ok(created.profileKey.startsWith('local-'))

    const tr = addRecord(db, {
      kind: 'treatment',
      profileKey: created.profileKey,
      payload: { courseKind: 'tip_neoadj', title: '新辅助 TIP 第 1 周期', startDate: '2026-11-20', statusText: '进行中' },
    })
    assert.equal(tr.ok, true)

    const lab = addRecord(db, {
      kind: 'lab',
      profileKey: created.profileKey,
      payload: { metricKey: 'SCC_AG', date: '2026-11-20', value: 1.12, unit: 'ng/mL' },
    })
    assert.equal(lab.ok, true)

    const hosp = saveHospital(db, { profileKey: created.profileKey, name: '测试泌尿肿瘤中心', dept: '泌尿外科' })
    assert.equal(hosp.ok, true)

    const keepDemo = deleteSubject(db, 'profile-a')
    assert.equal(keepDemo.deleted, null)
    const delLocal = deleteSubject(db, created.profileKey)
    assert.equal(delLocal.deleted, created.profileKey)
  } finally {
    closeStore(db)
  }
})
