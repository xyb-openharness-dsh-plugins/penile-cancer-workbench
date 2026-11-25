#!/usr/bin/env node
/**
 * capture-shots.mjs — 生成小茎宝 PeniPal 10 张 1280×860 2x 高清真实渲染截图墙
 * 输出目录：docs/shots/v0.1/*.png（供 README.md 截图墙与验收核查）
 */
import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { existsSync, mkdirSync } from 'node:fs'
import { dirname, extname, join, normalize, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createRequire } from 'node:module'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const PORT = Number(process.env.PORT || 0)
const OUT_DIR = join(ROOT, 'docs', 'shots', 'v0.1')
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.json': 'application/json',
}

const server = createServer(async (req, rsp) => {
  const path = decodeURIComponent((req.url || '/').split('?')[0])
  if (path === '/favicon.ico') { rsp.writeHead(204).end(); return }
  const file = join(ROOT, normalize(path).replace(/^([/\\])+/, ''))
  try {
    const b = await readFile(file)
    rsp.writeHead(200, { 'content-type': MIME[extname(file)] || 'application/octet-stream' }).end(b)
  } catch { rsp.writeHead(404).end() }
})

const chrome = [
  process.env.CHROME_PATH,
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/Applications/Chromium.app/Contents/MacOS/Chromium',
].filter(Boolean).find(existsSync)

let puppeteer
try {
  puppeteer = createRequire('/Users/qinxiaoqiang/.workbuddy/binaries/node/workspace/')('puppeteer-core')
} catch {
  puppeteer = createRequire(import.meta.url)('puppeteer-core')
}

await new Promise((r) => server.listen(PORT, '127.0.0.1', r))
const actualPort = server.address().port
const browser = await puppeteer.launch({ executablePath: chrome, headless: 'new', args: ['--no-sandbox', '--disable-dev-shm-usage'] })
const page = await browser.newPage()
await page.setViewport({ width: 1280, height: 860, deviceScaleFactor: 2 })
const base = `http://127.0.0.1:${actualPort}/prototypes/v0.1/index.html`
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
mkdirSync(OUT_DIR, { recursive: true })
const shot = async (name) => {
  await page.screenshot({ path: join(OUT_DIR, name) })
  console.log('saved docs/shots/v0.1/' + name)
}

try {
  await page.goto(base, { waitUntil: 'networkidle0' })
  await page.waitForSelector('.brand-name')
  await sleep(300)

  // 01: 看板总览（档案 A 陈明远 · pT1bN0M0 HPV16(+) 保器官 + DSLNB）
  await shot('01-dashboard-overview.png')

  // 02: 4组8项 194px 3D 翻转指标卡（档案 B 周建国 · pT2N2M0 新辅助 TIP + 清扫 + 放免）
  await page.evaluate(() => {
    window.PENILE_APP.state.profileId = 'profile-b'
    window.PENILE_APP.state.page = 'metrics'
    window.PENILE_APP.state.sub.metrics = 'cards'
    window.PENILE_APP.render()
    document.querySelector('.flip-card')?.click()
  })
  await sleep(350)
  await shot('02-metrics-cards-flip.png')

  // 03: 多指标一图秀（曲线 + 泳道 + 离散节点）
  await page.evaluate(() => {
    window.PENILE_APP.state.sel = ['SCC_AG', 'INGUINAL_LN_SHORT', 'LOWER_LIMB_CIRC_DIFF', 'PENILE_WOUND_VOIDING']
    window.PENILE_APP.state.page = 'timeline'
    window.PENILE_APP.state.sub.timeline = 'chart'
    window.PENILE_APP.render()
  })
  await sleep(300)
  await shot('03-timeline-chart.png')

  // 04: 治疗历程与新增治疗事件弹窗
  await page.evaluate(() => {
    window.PENILE_APP.state.page = 'treatment'
    window.PENILE_APP.state.sub.treatment = 'regimen_plan'
    window.PENILE_APP.render()
    document.querySelector('[data-action="add-treatment"]')?.click()
  })
  await sleep(250)
  await shot('04-treatment-dialog.png')
  await page.evaluate(() => document.getElementById('dialog-cancel')?.click())

  // 05: 病理分期与 HPV/p16 原话
  await page.evaluate(() => {
    window.PENILE_APP.state.page = 'treatment'
    window.PENILE_APP.state.sub.treatment = 'pathology'
    window.PENILE_APP.render()
  })
  await sleep(250)
  await shot('05-penile-pathology-hpv.png')

  // 06: 专护：下肢淋巴水肿周径与弹力袜
  await page.evaluate(() => {
    window.PENILE_APP.state.page = 'care'
    window.PENILE_APP.state.sub.care = 'lymphedema_care'
    window.PENILE_APP.render()
  })
  await sleep(250)
  await shot('06-care-lymphedema.png')

  // 07: 临床试验三要素 + 35号 .tc-score 评分方块
  await page.evaluate(() => {
    window.PENILE_APP.state.page = 'trials'
    window.PENILE_APP.state.sub.trials = 'match'
    window.PENILE_APP.render()
  })
  await sleep(250)
  await shot('07-trials-match.png')

  // 08: 资料与报告原文（PageView）
  await page.evaluate(() => {
    window.PENILE_APP.state.page = 'records'
    window.PENILE_APP.state.sub.records = 'docs'
    window.PENILE_APP.render()
  })
  await sleep(250)
  await shot('08-records-docs.png')

  // 09: 复诊问题与私密隔离区
  await page.evaluate(() => {
    window.PENILE_APP.state.page = 'visits'
    window.PENILE_APP.state.sub.visits = 'feelings'
    window.PENILE_APP.render()
  })
  await sleep(250)
  await shot('09-visits-private.png')

  // 10: 疾病概要抽屉（36号）
  await page.evaluate(() => {
    window.PENILE_APP.state.page = 'dashboard'
    window.PENILE_APP.state.sub.dashboard = 'overview'
    window.PENILE_APP.render()
    document.getElementById('btn-primer')?.click()
  })
  await sleep(300)
  await shot('10-disease-primer.png')
} finally {
  await browser.close()
  server.close()
}
