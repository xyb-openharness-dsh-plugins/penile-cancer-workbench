import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { PANEL, AGENT_PANE, assertPanelConfig } from '../lib/layout.js'
import { version, displayVersion } from '../lib/version.js'
import { PLUGIN_ID, API_PREFIX, HOME_DIR, DB_FILE } from '../lib/identity.js'

test('layout & identity & version 契约一致', () => {
  assert.equal(PANEL.customFrame, true)
  assert.equal(PANEL.businessWidth, 0.65)
  assert.equal(AGENT_PANE.default, 0.35)
  assert.equal(assertPanelConfig(PANEL), true)

  const verFile = readFileSync(new URL('../VERSION', import.meta.url), 'utf8').trim()
  assert.equal(version, verFile)
  assert.equal(displayVersion, `v${verFile}`)
  assert.equal(PLUGIN_ID, 'penile-main')
  assert.equal(API_PREFIX, 'penile-cancer')
  assert.equal(HOME_DIR, 'penile')
  assert.equal(DB_FILE, 'penile_cancer_workbench.sqlite')
})
