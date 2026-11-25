# 开发强约束清单（DEV-REQUIREMENTS-2026-11-25）

- **生效日期**：`2026-11-25`
- **适用仓库**：`@xyb-community/penile-cancer-workbench`（小茎宝 PeniPal · 阴茎癌工作台）
- **研究与临床核实声明**：**0 患者访谈 / 0 临床审核**。本清单中的临床术语与校验阈值均依据公开指南结构与工作台工程规范制定，未经患者访谈及临床医师审校。
- **约束原则**：每一条强约束均须可由自动化脚本、单元测试或浏览器探针复算验证。

---

## 1. 病种纯净度与文案边界强约束

| 编号 | 强约束条款 | 验证方式 |
|---|---|---|
| R-01 | 全仓文档、代码、原型与测试中**严禁出现**其他癌种、罕见病或底本工作台的品牌名与病种残留词（以 `scripts/check-derivative-leftovers.mjs` 词表及跨病种审计规则为准），且全局对象名必须为 `window.PENILE_APP` 与 `[penipal]` | `node scripts/check-derivative-leftovers.mjs .` + 全局 grep 零命中 |
| R-02 | 全仓患者可见文案**严禁**出现诊断结论、分期自动推导、预后评价（「预后差/恶性程度高/生存率」）、用药推荐（「建议/首选某药」）或入组概率预测 | `node scripts/check-wording.mjs .` |
| R-03 | 所有研究/设计/临床数据文档均须显式注明「**0 患者访谈 / 0 临床审核**」 | 文档人工与 grep 核对 |

---

## 2. 临床试验快照与四段链路强约束

| 编号 | 强约束条款 | 验证方式 |
|---|---|---|
| R-04 | `research/penile/` 必须包含 `manifest.json`、`trials.jsonl`、`trials.sqlite`、`SUMMARY.md` 四件套，且 SHA-256、记录数、SQLite 12 列与 `source_statuses` 表完全一致 | `node scripts/check-trial-snapshot.mjs .` 输出 `PASS snapshot consistency` |
| R-05 | 试验快照必须来自 ClinicalTrials.gov API v2 真实检索（快照日期 `2026-11-25`，3 条检索式：`Penile Cancer`、`Penile Squamous Cell Carcinoma`、`Penile Neoplasm`，活动 4 态过滤并排除健康受试者专收及预防性 HPV 疫苗试验），实测有效入库 **43 条**（含中国/港澳台站点 **10 条**），同步产出 `research/trials-snapshot.json` | 校验 `research/penile/manifest.json`（`recordCount: 43`）与 `research/trials-snapshot.json` |
| R-06 | 临床试验前端与匹配引擎必须满足 35 号四段链路（建档 → 检索 → 三态匹配 → 呈现/收藏），不得退化为裁剪说明页 | `node scripts/check-trial-chain.mjs .` |
| R-07 | 试验匹配引擎严禁出现 `eligible` 判读列、`match_score` 综合分、`suitability`/`适配度`/`入组概率` 命名；健康人群/预防性疫苗硬性排除（`pct: 0`）；药物靶点（PD-1/PD-L1、EGFR-ADC、Nectin-4、HPV 等）不得进入判据分母；可对照项 `< 2` 时必须令 `pct = null`；卡片必须展示「登记字段符合度」「n / m 项对得上」「不是入组资格」「未核实（快照 2026-11-25）」 | `node scripts/check-trial-matching.mjs .` |

---

## 3. 4 组 8 项核心指标与一图秀强约束

| 编号 | 强约束条款 | 验证方式 |
|---|---|---|
| R-08 | 核心指标必须覆盖 4 组 8 项 194px 定高 3D 翻转卡：肿瘤标志物与淋巴结影像（`SCC_AG`、`INGUINAL_LN_SHORT`）、功能康复与排尿水肿（`LOWER_LIMB_CIRC_DIFF`、`QMAX_URINE`）、顺铂肾功与造血安全（`EGFR_RENAL`、`ANC`）、造血与生活质量自评（`HB`、`PENILE_WOUND_VOIDING`［离散节点］） | `prototypes/v0.1/` 与 `public/` 数据模型 + 浏览器探针校验 |
| R-09 | 一图秀含横向指标胶囊、顶部系列图例、末点右侧数值、5 档日期刻度与底部治疗泳道图例（保器官切除/DSLNB、新辅助 TIP 化疗、双侧腹股沟清扫 ILND、同步放化疗、PD-1/EGFR-ADC 等），不自动输出「好转/恶化」医学结论 | `probe-penile-m2.mjs` + `probe-page-view.mjs` + 截图目检 |

---

## 4. 疾病概要、随包界面与宿主集成强约束

| 编号 | 强约束条款 | 验证方式 |
|---|---|---|
| R-10 | 疾病概要唯一源为 `primer-data.js`，四段 ID 固定为 `definition` / `evidence` / `landscape` / `trend` 且均带 `sources`；`landscape` 末条必须逐字包含肿瘤固定出口句「以上是文献与指南里列出的手段，按病期与线序排列，不代表任何一项适合你。选哪一个，这一句需要问你的医生。」；`trend` 段仅列带日期/版本号的已发生事实，零预测词 | `node scripts/probe-disease-primer.mjs` + `node scripts/check-primer-links.mjs` |
| R-11 | 完整 9 大一级菜单与 26 条叶子路由须在原型与 `public/` 中同步实现；提供 A/B 双演示档案（A 早期 HPV16+ `pT1bN0M0` 保器官手术+DSLNB、B 局部晚期 `pT3cN2M0` 新辅助 TIP 化疗+ILND/PLND）+「＋ 新建档案」；`dsh/index.js` 注册 API 与 UI 静态前缀路由；`src/client.js` 直接渲染原生 `conversation` | `node scripts/check-conformance.mjs .` + `node scripts/check-ui-parity.mjs .` |
| R-12 | `package.json` `check` 前两项固定为 `node scripts/check-frontend-syntax.mjs . && node scripts/check-css-classes.mjs .`（未定义类 ≤ 2），占位符清零、版本号字面量一致、Agent 面板契约全部通过 | `npm run check` + `npm run audit` |
| R-13 | 私密感受记录与复诊导出严格隔离：导出病历摘要、诊前打印或 AI 对话草稿时不得包含私密感受字段 | 单元测试 `test/*.test.mjs` + `probe-penile-m2.mjs` |
