import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'

const code = readFileSync(new URL('../prototypes/v0.1/trial-match.js', import.meta.url), 'utf8')
const sandbox = { window: {} }
sandbox.globalThis = sandbox.window
runInNewContext(code, sandbox)
const M = sandbox.window.PenileTrialMatch

test('trial-match: 35号正常匹配、可对照<2不出百分数、健康人群与预防性HPV疫苗硬性排除 pct=0', () => {
  const good = {
    title: 'Pembrolizumab Plus Cisplatin in Advanced Penile Squamous Cell Carcinoma',
    conditions: ['Penile Cancer'],
    rawStudyType: 'INTERVENTIONAL',
    overallStatus: 'RECRUITING',
    hasChinaSite: true,
    healthyVolunteers: false,
  }
  const itemsGood = M.items(good, { type: 'interventional', region: 'china', subtype: 'penile_nodal_tip' })
  const scGood = M.score(itemsGood)
  assert.ok(scGood.pct >= 75)
  assert.equal(scGood.tier, '字段都对得上')
  assert.ok(scGood.unknown >= 1)

  const sparse = {
    title: 'Penile Cancer Registry',
    conditions: ['Penile Cancer'],
    rawStudyType: '',
    overallStatus: 'RECRUITING',
  }
  const scSparse = M.score(M.items(sparse, { type: 'all', region: 'all', subtype: 'all' }))
  assert.equal(scSparse.pct, null)
  assert.equal(scSparse.tier, '需补充信息')

  const vaccine = {
    title: '9-Valent HPV Vaccine Prophylactic Immunogenicity Study in Healthy Male Volunteers for Penile Cancer Prevention',
    conditions: ['Penile Cancer'],
    rawStudyType: 'INTERVENTIONAL',
    overallStatus: 'RECRUITING',
    healthyVolunteers: true,
  }
  const scVac = M.score(M.items(vaccine, { type: 'interventional', region: 'all', subtype: 'penile_early_hpv' }))
  assert.equal(scVac.pct, 0)
  assert.equal(scVac.tier, '硬性条件不满足')
})
