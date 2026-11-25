import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { resolveMineruToken, saveMineruToken, extractObservationCandidates, importFiles } from '../dsh/mineru.js'
import { Workbench } from '../dsh/workbench.js'

test('mineru: 文件 Token 优先于环境变量，且能抽取阴茎癌核心指标进入候选并核对入库', () => {
  const dir = mkdtempSync(join(tmpdir(), 'penile-mineru-'))
  const tokenFile = join(dir, 'mineru-token')
  try {
    const saved = saveMineruToken('file-tok-1234', { tokenFile })
    assert.equal(saved.saved, true)
    const resolved = resolveMineruToken({ env: { MINERU_TOKEN: 'env-tok-9999' }, tokenFile })
    assert.equal(resolved.source, 'file')
    assert.equal(resolved.token, 'file-tok-1234')

    const imp = importFiles([{ name: 'report.txt', size: 120 }, { name: 'bad.exe', size: 10 }])
    assert.equal(imp.accepted.length, 1)
    assert.equal(imp.rejected.length, 1)

    const cands = extractObservationCandidates('2026-11-20\nSCC-Ag: 0.88 ng/mL\n最大尿流率: 18.6 mL/s\neGFR: 84 mL/min', '2026-11-20')
    assert.equal(cands.length, 3)

    const wb = new Workbench({ root: dir, tokenFile })
    wb.open()
    const batch = wb.mineruImport({ profileKey: 'profile-a', files: [{ name: 'lab.txt', size: 80 }] })
    const ex = wb.mineruExtractLocal({ batchRowId: batch.batchRowId, name: 'lab.txt', text: '2026-11-22\nSCC-Ag: 0.81 ng/mL', dateHint: '2026-11-22' })
    assert.equal(ex.candidates.length, 1)
    const ver = wb.mineruVerify({ profileKey: 'profile-a', acceptIds: [ex.candidates[0].candidateId] })
    assert.equal(ver.accepted.length, 1)
    wb.close()
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})
