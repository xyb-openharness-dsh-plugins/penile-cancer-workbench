# 开发实施计划（DEV-PLAN）

- **项目**：小茎宝 PeniPal · 阴茎癌工作台（`@xyb-community/penile-cancer-workbench`）
- **日期**：`2026-11-25`
- **研究与临床核实声明**：**0 患者访谈 / 0 临床审核**。本计划按 M0–M6 阶段拆分交付物、文件边界与验收门禁。

---

## 1. 里程碑与分工矩阵

| 里程碑 | 目标与交付物 | 负责角色 | 文件边界 | 验收门禁 |
|---|---|---|---|---|
| **M0–M1 规格与临床研究文档** | 补全 10 份本病种原创文档（`SPEC`、`DEV-REQUIREMENTS`、`DEV-REQUIREMENTS-2026-11-25`、`DIFF-MATRIX`、`PATIENT-FLOW`、`SCENARIOS`、`USER-RESEARCH`、`INTERACTION-DESIGN`、`CLINICAL-DATA`、`DEV-PLAN`），注明 0 患者访谈/0 临床审核，零他病种残留 | `penile-analyst` | `docs/*.md` | `check-conformance.mjs` 文档项全绿；全局 grep 无他病种残留词 |
| **M4 临床试验快照库** | 编写 `scripts/fetch-penile-trials-2026.mjs`，从 ClinicalTrials.gov API v2 抓取真实活动研究，产出 `research/penile/` 四件套（`manifest.json`, `trials.jsonl`, `trials.sqlite`, `SUMMARY.md`）与 `research/trials-snapshot.json`（实测 **43 条**，含 10 条中国/港澳台站点） | `penile-analyst` | `scripts/fetch-penile-trials-2026.mjs`, `research/penile/*`, `research/trials-snapshot.json` | `node scripts/check-trial-snapshot.mjs .` 返回 `PASS` |
| **M2 原型基线（v0.1）** | 交付可交互 `prototypes/v0.1/`：沉稳深海青蓝/松石靛青主题（`#1f5f5b` / `#164643` / `#f4f7f6`）、9 大一级菜单、26 条叶子路由、A/B 双档案+新建档案、4 组 8 项 194px 3D 翻转卡与一图秀、顶/底 `add-treatment` + `<dialog>`、下肢淋巴水肿与排尿伤口专护、35 号四段临床试验匹配、唯一源 `primer-data.js` | `penile-builder` | `prototypes/v0.1/*` | `probe-penile-m2.mjs`、`probe-disease-primer.mjs`、`probe-page-view.mjs`、`check-css-classes.mjs` |
| **M3 生产装配与后端契约** | 将原型同步提升至 `public/`（全局名 `window.PENILE_APP` 与 `[penipal]`），完善 `dsh/index.js`（API + UI 静态路由）、`src/client.js`（原生直挂 `conversation`）、`lib/trial-match.js`（三态匹配纯函数）及 `README.md` 四段疾病概要与 10 张截图墙 | `penile-builder` | `public/*`, `dsh/*`, `lib/*`, `src/*`, `README.md` | `check-ui-parity.mjs`、`check-trial-chain.mjs`、`check-trial-matching.mjs`、`check-agent-pane-contract.mjs` |
| **M5 测试与全量门禁** | 编写 `test/*.test.mjs` 覆盖档案 CRUD、8 项指标归一化、三态试验匹配（健康人群/预防性疫苗排除 `pct: 0` 与 `<2` 守卫）、私密感受三出口零泄漏、API 路由与 UI 静态服务 | `penile-builder` / `penile-auditor` | `test/*.test.mjs` | `npm run check` + `npm run audit` 全绿 |
| **M6 视觉截图、打包与独立审计** | 运行 `capture-shots.mjs` 生成 10 张 `docs/shots/v0.1/` 截图，`npm pack` 打出 `xyb-community-penile-cancer-workbench-0.1.0.tgz`，由 `penile-auditor` 完成 5 项独立只读验收 | `penile-builder` / `penile-auditor` | `docs/shots/v0.1/*`, `*.tgz` | 三套探针全过、截图实看无缺陷、0 他病种残留 |

---

## 2. 关键风险与缓解措施

1. **病理分型与淋巴结分期复杂性风险**：阴茎癌涉及 WHO 第 5 版 HPV 相关性（`p16+`）与非 HPV 相关性（`p16-`）二元分型，以及 AJCC 第 8 版 `pT2`（尿道海绵体）与 `pT3`（阴茎海绵体）、`pN1–pN3`（结外侵犯 ENE）等精细病理概念。
   - **缓解**：所有病理亚型、免疫组化（`p16` / `PD-L1` / `EGFR`）、切缘距离与淋巴结分期均采用「医生原话录入 + 确认状态」双字段，工作台绝不代医生做分期自动推导或手术/化疗方案推荐。
2. **试验匹配误导与预防性疫苗混入风险**：公开数据库中检索阴茎癌易混入健康男性的预防性 HPV 疫苗试验，且干预性试验对既往铂类化疗及 EGFR/HPV 表达有严格限制。
   - **缓解**：在 `fetch-penile-trials-2026.mjs` 抓取层与 `trial-match.js` 匹配层双重硬性排除健康受试者专收及预防性疫苗（`pct: 0`）；药物靶点单列展示不进分母，可对照项 `< 2` 不输出百分数，固定展示「不是入组资格」与快照日期 `2026-11-25`。
3. **跨仓底本残留与私密泄漏风险**：阴茎癌患者对隐私高度敏感，且多仓并行易出现他病种词残留。
   - **缓解**：私密感受区在导出、打印与 AI 草稿三出口强制隔离并由单测与浏览器探针双重校验；全仓新建文档与代码均以 `check-derivative-leftovers.mjs` 与跨病种禁用词表做硬门禁扫描，确保零命中。
