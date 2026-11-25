#!/usr/bin/env node
/**
 * fetch-penile-trials-2026.mjs
 * 从 ClinicalTrials.gov API v2 拉取阴茎癌（Penile Cancer / Penile Squamous Cell Carcinoma / Penile Neoplasm）
 * 在研临床试验快照，产出：
 *   - research/penile/trials.jsonl
 *   - research/penile/trials.sqlite
 *   - research/penile/SUMMARY.md
 *   - research/penile/manifest.json
 *   - research/trials-snapshot.json
 *
 * 规则：
 *   - 仅保留活动状态（RECRUITING / NOT_YET_RECRUITING / ACTIVE_NOT_RECRUITING / ENROLLING_BY_INVITATION）
 *   - 排除健康受试者专收（healthyVolunteers === true 且非阴茎癌适应症）及预防性疫苗研究
 *   - 校验：node scripts/check-trial-snapshot.mjs .
 */
import { createHash } from 'node:crypto'
import { mkdir, writeFile, readFile, rm } from 'node:fs/promises'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { DatabaseSync } from 'node:sqlite'

const __dirname = dirname(fileURLToPath(import.meta.url))
const ROOT = resolve(__dirname, '..')
const OUT_DIR = join(ROOT, 'research', 'penile')
const SNAPSHOT_JSON = join(ROOT, 'research', 'trials-snapshot.json')

const SNAPSHOT_DATE = '2026-11-25'
const SOURCE_ID = 'clinicaltrials_gov'
const API_BASE = 'https://clinicaltrials.gov/api/v2/studies'
const ACTIVE_STATUSES = [
  'RECRUITING',
  'NOT_YET_RECRUITING',
  'ACTIVE_NOT_RECRUITING',
  'ENROLLING_BY_INVITATION',
]

const QUERIES = [
  'Penile Cancer',
  'Penile Squamous Cell Carcinoma',
  'Penile Neoplasm',
]

const RELEVANT_RE =
  /\bpenile\s+(cancer|carcinoma|squamous|neoplasm|tumor|tumour|malignan)|\bcancer\s+of\s+(the\s+)?penis\b|\bcarcinoma\s+of\s+(the\s+)?penis\b|\bpenis\s+(cancer|carcinoma|neoplasm|squamous)|\bpscc\b/i
const PREVENTIVE_VACCINE_RE =
  /\b(preventive|prophylactic)\s+(hpv\s+)?vaccine\b|\b([49]-valent|quadrivalent|nonavalent)\s+(hpv\s+|human\s+papillomavirus\s+)?vaccine\b|\bgardasil\b|\bcervarix\b|\bhealthy\s+volunteers?\s+only\b/i

const sha256 = (bytes) => createHash('sha256').update(bytes).digest('hex')

async function fetchQuery(query) {
  const studies = []
  let pageToken = null
  let totalCount = 0
  let page = 0
  const maxPages = 10

  while (page < maxPages) {
    const params = new URLSearchParams({
      'query.cond': query,
      'filter.overallStatus': ACTIVE_STATUSES.join(','),
      pageSize: '100',
      countTotal: 'true',
    })
    if (pageToken) params.set('pageToken', pageToken)

    const url = `${API_BASE}?${params.toString()}`
    const res = await fetch(url, {
      headers: { Accept: 'application/json', 'User-Agent': 'PeniPal-Research/0.1' },
    })
    if (!res.ok) {
      throw new Error(`ClinicalTrials.gov API error ${res.status} for query="${query}"`)
    }
    const data = await res.json()
    if (page === 0) totalCount = Number(data.totalCount ?? 0)
    if (Array.isArray(data.studies)) studies.push(...data.studies)
    pageToken = data.nextPageToken || null
    page += 1
    if (!pageToken) break
  }

  return { query, totalCount, studies }
}

function detectSubtypes(text) {
  const tags = []
  if (/squamous\s+cell|\bpscc\b|epidermoid/i.test(text)) tags.push('Penile SCC (阴茎鳞癌)')
  if (/\bhpv\b|p16|human\s+papillomavirus|warty|basaloid/i.test(text)) tags.push('HPV-associated (HPV/p16相关)')
  if (/inguinal|pelvic|lymph\s+node|nodal|\blnd\b|\bilnd\b|\bdslnb\b/i.test(text)) tags.push('Inguinal/Pelvic Node+ (淋巴结受累)')
  if (/metastatic|advanced|unresectable|recurrent|relapsed/i.test(text)) tags.push('Locally Advanced/Metastatic (局部晚期/转移复发)')
  if (!tags.length) tags.push('Penile Neoplasm (阴茎肿瘤)')
  return tags
}

function detectBiomarkers(text) {
  const tags = []
  if (/pd-?1|pd-?l1|pembrolizumab|nivolumab|cemiplimab|atezolizumab|durvalumab|avelumab|toripalimab|sintilimab|tislelizumab|camrelizumab|retifanlimab/i.test(text)) tags.push('PD-1/PD-L1免疫检查点')
  if (/\bhpv\b|p16|e6|e7|therapeutic\s+vaccine/i.test(text)) tags.push('HPV/p16分型与靶向')
  if (/nectin-?4|enfortumab|tll1|trop-?2|sacituzumab|her2|egfr|cetuximab|panitumumab|nimotuzumab/i.test(text)) tags.push('ADC/EGFR(Enfortumab/Cetuximab等)')
  if (/paclitaxel|ifosfamide|cisplatin|carboplatin|\btip\b|5-?fu|fluorouracil|docetaxel/i.test(text)) tags.push('铂类/紫杉类化疗(TIP/PF)')
  if (/radiotherapy|radiation|chemoradiation|chemoradiotherapy|sbrt|imrt/i.test(text)) tags.push('放疗/同步放化疗')
  if (/lymphadenectomy|sentinel|\bdslnb\b|inguinal\s+dissection|organ-?sparing|glansectomy/i.test(text)) tags.push('外科清扫/前哨活检/保器官手术')
  return tags
}

function normalizeStudy(raw, matchedQueries, retrievedAt) {
  const p = raw.protocolSection || {}
  const idMod = p.identificationModule || {}
  const statusMod = p.statusModule || {}
  const sponsorMod = p.sponsorCollaboratorsModule || {}
  const designMod = p.designModule || {}
  const condMod = p.conditionsModule || {}
  const armsMod = p.armsInterventionsModule || {}
  const eligMod = p.eligibilityModule || {}
  const locMod = p.contactsLocationsModule || {}

  const nctId = idMod.nctId
  if (!nctId) return null

  const title = idMod.briefTitle || idMod.officialTitle || nctId
  const officialTitle = idMod.officialTitle || title
  const conditions = Array.isArray(condMod.conditions) ? condMod.conditions : []
  const interventions = Array.isArray(armsMod.interventions)
    ? armsMod.interventions.map((i) => ({
        type: i.type || '',
        name: i.name || '',
      }))
    : []

  const searchBlob = [
    title,
    officialTitle,
    conditions.join(' '),
    interventions.map((i) => i.name).join(' '),
  ].join(' ')
  const eligText = eligMod.eligibilityCriteria || ''
  const fullBlob = `${searchBlob} ${eligText}`

  const isHealthyOnly =
    eligMod.healthyVolunteers === true
  if (isHealthyOnly) return { excluded: true, reason: 'healthy_volunteers_only', nctId }
  if (PREVENTIVE_VACCINE_RE.test(searchBlob)) {
    return { excluded: true, reason: 'preventive_vaccine', nctId }
  }
  if (!RELEVANT_RE.test(fullBlob)) {
    return { excluded: true, reason: 'not_penile_cancer', nctId }
  }

  const locations = Array.isArray(locMod.locations) ? locMod.locations : []
  const countries = [...new Set(locations.map((l) => l.country).filter(Boolean))].sort()
  const chinaSites = locations
    .filter((l) => /china|hong kong|taiwan/i.test(l.country || ''))
    .map((l) => ({
      facility: l.facility || '',
      city: l.city || '',
      state: l.state || '',
      country: l.country || '',
      status: l.status || '',
    }))

  const sponsor = {
    lead: sponsorMod.leadSponsor?.name || 'Unknown',
    leadClass: sponsorMod.leadSponsor?.class || null,
    collaborators: (sponsorMod.collaborators || []).map((c) => c.name).filter(Boolean),
  }

  const registryNumbers = {
    nctId,
    orgStudyId: idMod.orgStudyIdInfo?.id || null,
    secondaryIds: (idMod.secondaryIdInfos || []).map((s) => s.id).filter(Boolean),
  }

  const dates = {
    startDate: statusMod.startDateStruct?.date || null,
    primaryCompletionDate: statusMod.primaryCompletionDateStruct?.date || null,
    completionDate: statusMod.completionDateStruct?.date || null,
    lastUpdatePostDate: statusMod.lastUpdatePostDateStruct?.date || null,
  }

  const phases = Array.isArray(designMod.phases) && designMod.phases.length
    ? designMod.phases
    : ['NA']
  const status = statusMod.overallStatus || 'UNKNOWN'
  const studyType = designMod.studyType || 'UNKNOWN'
  const combinedForTags = `${searchBlob} ${eligText.slice(0, 1200)}`

  return {
    excluded: false,
    record: {
      recordId: nctId,
      mergedSources: [SOURCE_ID],
      sourceId: SOURCE_ID,
      title,
      officialTitle,
      studyType,
      sponsor,
      registryNumbers,
      dates,
      sourceUrl: `https://clinicaltrials.gov/study/${nctId}`,
      retrievedAt,
      statusNote: status,
      snapshotDate: SNAPSHOT_DATE,
      nctId,
      status,
      phases,
      conditions,
      interventions,
      countries,
      hasChinaSite: chinaSites.length > 0,
      chinaSites,
      sex: eligMod.sex || 'MALE',
      minimumAge: eligMod.minimumAge || null,
      maximumAge: eligMod.maximumAge || null,
      healthyVolunteers: Boolean(eligMod.healthyVolunteers),
      eligibilityCriteria: eligText,
      subtypeTags: detectSubtypes(combinedForTags),
      biomarkerTags: detectBiomarkers(combinedForTags),
      matchedQueries: [...matchedQueries].sort(),
    },
  }
}

async function main() {
  const retrievedAt = new Date().toISOString()
  const byNct = new Map()
  const queryMatches = new Map()
  const sourceStatuses = []

  console.log(`Fetching Penile Cancer trials from ClinicalTrials.gov API v2 (${SNAPSHOT_DATE})...`)
  for (const query of QUERIES) {
    try {
      const res = await fetchQuery(query)
      console.log(`  [${query}] totalCount=${res.totalCount}, fetched=${res.studies.length}`)
      sourceStatuses.push({
        query,
        source_id: SOURCE_ID,
        state: 'ok',
        total_count: res.totalCount,
        fetched_count: res.studies.length,
        retrieved_at: retrievedAt,
      })
      for (const s of res.studies) {
        const nct = s.protocolSection?.identificationModule?.nctId
        if (!nct) continue
        if (!byNct.has(nct)) byNct.set(nct, s)
        if (!queryMatches.has(nct)) queryMatches.set(nct, new Set())
        queryMatches.get(nct).add(query)
      }
    } catch (err) {
      console.error(`  [${query}] FAILED: ${err.message}`)
      sourceStatuses.push({
        query,
        source_id: SOURCE_ID,
        state: 'error',
        total_count: 0,
        fetched_count: 0,
        retrieved_at: retrievedAt,
      })
      throw err
    }
  }

  const records = []
  const excluded = []
  for (const [nct, raw] of byNct.entries()) {
    const norm = normalizeStudy(raw, queryMatches.get(nct), retrievedAt)
    if (!norm) continue
    if (norm.excluded) excluded.push(norm)
    else records.push(norm.record)
  }

  records.sort((a, b) => a.recordId.localeCompare(b.recordId))
  console.log(`Unique raw active studies: ${byNct.size}, kept: ${records.length}, excluded: ${excluded.length}`)

  await mkdir(OUT_DIR, { recursive: true })

  // 1. trials.jsonl
  const jsonlPath = join(OUT_DIR, 'trials.jsonl')
  const jsonlContent = records.map((r) => JSON.stringify(r)).join('\n') + '\n'
  await writeFile(jsonlPath, jsonlContent, 'utf8')

  // 2. trials.sqlite
  const dbPath = join(OUT_DIR, 'trials.sqlite')
  await rm(dbPath, { force: true })
  const db = new DatabaseSync(dbPath)
  db.exec(`
    CREATE TABLE trials (
      record_id TEXT PRIMARY KEY,
      merged_sources TEXT NOT NULL,
      source_id TEXT NOT NULL,
      title TEXT NOT NULL,
      study_type TEXT NOT NULL,
      sponsors TEXT NOT NULL,
      registry_numbers TEXT NOT NULL,
      dates TEXT NOT NULL,
      source_url TEXT NOT NULL,
      retrieved_at TEXT NOT NULL,
      status_note TEXT NOT NULL,
      snapshot_date TEXT NOT NULL,
      phases TEXT NOT NULL,
      conditions TEXT NOT NULL,
      interventions TEXT NOT NULL,
      countries TEXT NOT NULL,
      has_china_site INTEGER NOT NULL,
      subtype_tags TEXT NOT NULL,
      biomarker_tags TEXT NOT NULL,
      eligibility_criteria TEXT
    );
    CREATE TABLE source_statuses (
      query TEXT NOT NULL,
      source_id TEXT NOT NULL,
      state TEXT NOT NULL,
      total_count INTEGER NOT NULL,
      fetched_count INTEGER NOT NULL,
      retrieved_at TEXT NOT NULL,
      PRIMARY KEY (query, source_id)
    );
  `)

  const insertTrial = db.prepare(`
    INSERT INTO trials (
      record_id, merged_sources, source_id, title, study_type, sponsors,
      registry_numbers, dates, source_url, retrieved_at, status_note, snapshot_date,
      phases, conditions, interventions, countries, has_china_site,
      subtype_tags, biomarker_tags, eligibility_criteria
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `)
  for (const r of records) {
    insertTrial.run(
      r.recordId,
      JSON.stringify(r.mergedSources),
      r.sourceId,
      r.title,
      r.studyType,
      JSON.stringify(r.sponsor),
      JSON.stringify(r.registryNumbers),
      JSON.stringify(r.dates),
      r.sourceUrl,
      r.retrievedAt,
      r.statusNote,
      r.snapshotDate,
      JSON.stringify(r.phases),
      JSON.stringify(r.conditions),
      JSON.stringify(r.interventions),
      JSON.stringify(r.countries),
      r.hasChinaSite ? 1 : 0,
      JSON.stringify(r.subtypeTags),
      JSON.stringify(r.biomarkerTags),
      r.eligibilityCriteria,
    )
  }

  const insertStatus = db.prepare(`
    INSERT INTO source_statuses (query, source_id, state, total_count, fetched_count, retrieved_at)
    VALUES (?, ?, ?, ?, ?, ?)
  `)
  for (const st of sourceStatuses) {
    insertStatus.run(st.query, st.source_id, st.state, st.total_count, st.fetched_count, st.retrieved_at)
  }
  db.close()

  // Compute summary stats
  const countBy = (arr, fn) => {
    const m = {}
    for (const item of arr) {
      const keys = fn(item)
      for (const k of Array.isArray(keys) ? keys : [keys]) {
        m[k] = (m[k] || 0) + 1
      }
    }
    return m
  }
  const byStatus = countBy(records, (r) => r.status)
  const byStudyType = countBy(records, (r) => r.studyType)
  const byPhase = countBy(records, (r) => r.phases)
  const bySubtype = countBy(records, (r) => r.subtypeTags)
  const byBiomarker = countBy(records, (r) => r.biomarkerTags)
  const chinaTrials = records.filter((r) => r.hasChinaSite)

  // 3. SUMMARY.md
  const summaryLines = [
    `# 阴茎癌（Penile Cancer / Penile Squamous Cell Carcinoma）临床试验快照汇总`,
    ``,
    `- 快照日期：\`${SNAPSHOT_DATE}\``,
    `- 抓取时间：\`${retrievedAt}\``,
    `- 数据源：ClinicalTrials.gov API v2（仅活动状态：${ACTIVE_STATUSES.join(' / ')}）`,
    `- 检索去重前活动研究数：${byNct.size} 条`,
    `- 过滤排除：${excluded.length} 条（非阴茎癌适应症 / 健康受试者专收 / 预防性疫苗）`,
    `- 最终入库有效试验数：**${records.length} 条**（其中含中国/港澳台研究中心 **${chinaTrials.length} 条**）`,
    ``,
    `> 声明：本快照仅反映抓取当日 ClinicalTrials.gov 公开登记信息，属于「未核实」静态快照，不构成入组资格判定；具体入排与招募状态以官方登记页及研究医生确认为准。`,
    ``,
    `## 1. 检索式与召回统计`,
    ``,
    `| 检索式（query.cond） | 状态过滤 | API 返回总数 | 实际抓取条数 | 状态 |`,
    `|---|---|---:|---:|---|`,
    ...sourceStatuses.map(
      (s) => `| \`${s.query}\` | 活动 4 态 | ${s.total_count} | ${s.fetched_count} | ${s.state} |`,
    ),
    ``,
    `## 2. 招募状态分布`,
    ``,
    `| 状态 | 条数 |`,
    `|---|---:|`,
    ...Object.entries(byStatus)
      .sort((a, b) => b[1] - a[1])
      .map(([k, v]) => `| ${k} | ${v} |`),
    ``,
    `## 3. 研究类型与临床分期分布`,
    ``,
    `| 研究类型 | 条数 |`,
    `|---|---:|`,
    ...Object.entries(byStudyType)
      .sort((a, b) => b[1] - a[1])
      .map(([k, v]) => `| ${k} | ${v} |`),
    ``,
    `| 分期（Phase） | 条数（一项试验可跨多期） |`,
    `|---|---:|`,
    ...Object.entries(byPhase)
      .sort((a, b) => b[1] - a[1])
      .map(([k, v]) => `| ${k} | ${v} |`),
    ``,
    `## 4. 亚型与常见通路/靶点/手段标签（关键词粗标，仅作检索辅助）`,
    ``,
    `| 亚型/人群标签 | 覆盖条数 |`,
    `|---|---:|`,
    ...Object.entries(bySubtype)
      .sort((a, b) => b[1] - a[1])
      .map(([k, v]) => `| ${k} | ${v} |`),
    ``,
    `| 通路/靶点/手段标签 | 覆盖条数 |`,
    `|---|---:|`,
    ...Object.entries(byBiomarker)
      .sort((a, b) => b[1] - a[1])
      .map(([k, v]) => `| ${k} | ${v} |`),
    ``,
    `## 5. 含中国/港澳台研究中心试验（${chinaTrials.length} 条）`,
    ``,
    ...(chinaTrials.length
      ? [
          `| NCT 编号 | 状态 | 分期 | 标题 | 中国站点 |`,
          `|---|---|---|---|---|`,
          ...chinaTrials.slice(0, 30).map((t) => {
            const sites = t.chinaSites
              .map((s) => [s.city, s.facility].filter(Boolean).join(' '))
              .slice(0, 3)
              .join('；')
            return `| [${t.nctId}](${t.sourceUrl}) | ${t.status} | ${t.phases.join('/')} | ${t.title.replace(/\|/g, '/')} | ${sites || 'China'} |`
          }),
        ]
      : ['本次活动快照中暂未检索到中国大陆/港澳台登记研究中心。']),
    ``,
  ]
  const summaryPath = join(OUT_DIR, 'SUMMARY.md')
  await writeFile(summaryPath, summaryLines.join('\n'), 'utf8')

  // 4. manifest.json
  const filesMeta = {}
  for (const fname of ['trials.jsonl', 'trials.sqlite', 'SUMMARY.md']) {
    const buf = await readFile(join(OUT_DIR, fname))
    filesMeta[fname] = { sha256: sha256(buf), bytes: buf.length }
  }
  const manifest = {
    schemaVersion: 1,
    disease: 'Penile Cancer (Penile Squamous Cell Carcinoma / Penile Neoplasm)',
    snapshotDate: SNAPSHOT_DATE,
    retrievedAt,
    source: SOURCE_ID,
    activeStatuses: ACTIVE_STATUSES,
    queries: QUERIES,
    rawUniqueCount: byNct.size,
    excludedCount: excluded.length,
    recordCount: records.length,
    dbCount: records.length,
    sourceStatusRows: sourceStatuses.length,
    chinaSiteCount: chinaTrials.length,
    files: filesMeta,
  }
  await writeFile(join(OUT_DIR, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n', 'utf8')

  // 5. research/trials-snapshot.json
  const snapshotBundle = {
    snapshotDate: SNAPSHOT_DATE,
    retrievedAt,
    source: 'ClinicalTrials.gov API v2',
    disease: '阴茎癌（Penile Cancer / Penile Squamous Cell Carcinoma）',
    disclaimer:
      '本快照为离线静态公开登记数据（未核实），不构成入组资格判定；一切以官方登记页与主治医生核实为准。',
    queries: QUERIES,
    activeStatuses: ACTIVE_STATUSES,
    rawUniqueCount: byNct.size,
    excludedCount: excluded.length,
    count: records.length,
    stats: {
      byStatus,
      byStudyType,
      byPhase,
      bySubtype,
      byBiomarker,
      chinaSiteCount: chinaTrials.length,
    },
    trials: records,
  }
  await writeFile(SNAPSHOT_JSON, JSON.stringify(snapshotBundle, null, 2) + '\n', 'utf8')

  console.log(`Done! Generated research/penile/{manifest.json,trials.jsonl,trials.sqlite,SUMMARY.md} and research/trials-snapshot.json`)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
