# 小茎宝 PeniPal · 阴茎癌工作台

> **定位声明**：面向阴茎癌（Penile Cancer · 小茎宝 PeniPal · NCCN #38 · ICD-10: C60）患者与照护者的本机优先病程整理与就诊准备工具。**仅做客观数据整理与复诊准备，绝不作诊断、不推算分期或疗效、不推荐处方用药；所有结论与解读归泌尿肿瘤外科与多学科主诊医生。**（当前文档与合成示例均为 `0 患者访谈 · 0 临床审核`。）

---

## 疾病概要

### 1. 定义
阴茎癌是指原发于阴茎龟头、冠状沟、包皮内板或阴茎体的恶性肿瘤，病理类型中 95% 以上为鳞状细胞癌（PSCC），临床常按高危型 HPV（尤其是 HPV16）及 p16 免疫组化状态区分为 HPV 相关型与非 HPV 相关型。本工作台仅客观照录 AJCC TNM 分期（pT/pN/M）、HPV/p16、脉管/神经侵犯、切缘距离与腹股沟淋巴结超声/DSLNB 病历原话，绝不系统推算。

### 2. 医学资料规范和指南情况
对齐 NCCN #38 阴茎癌临床实践指南、EAU-ASCO 联合阴茎癌指南及 NCI CTCAE v5.0 客观分级对照（肢体淋巴水肿、顺铂相关急性肾损伤 eGFR 下降、中性粒细胞减少与贫血等），所有数值解读与方案决策均归主诊医生。

### 3. 目前治疗全景概要
覆盖早期保器官手术（部分龟头切除/表面置换）、部分或全阴茎切除、双侧动态前哨淋巴结活检（DSLNB）、新辅助 TIP 化疗（紫杉醇 + 异环磷酰胺 + 顺铂）、腹股沟/盆腔淋巴结清扫（ILND/PLND）及辅助放疗/免疫维持；已通过 ClinicalTrials.gov API v2 实采去重 **43 条**阴茎癌相关活动登记研究（`research/penile/`，快照日期 `2026-11-25`，含中国/港澳台研究中心 10 条），粗筛严格排除健康人群与预防性 HPV 疫苗试验（判「硬性条件不满足」`pct: 0`）。

### 4. 发展趋势
面向 4 组 8 项核心指标（`SCC_AG`、`INGUINAL_LN_SHORT`、`LOWER_LIMB_CIRC_DIFF`、`QMAX_URINE`、`EGFR_RENAL`、`ANC`、`HB`、`PENILE_WOUND_VOIDING`［离散节点］）与创面排尿自评、下肢淋巴水肿周径/弹力袜护理、TIP 顺铂肾功与骨髓安全及术后功能康复的长期随访，结合私密记录三出口隔离（看板摘要 / 复诊导出 / AI 对话草稿）保护患者隐私。

---

## 界面实渲截图墙（v0.1.0 · 1280×860 @2x）

| 1. 档案 A 看板（pT1bN0M0 HPV16(+) · 保器官 + DSLNB） | 2. 4 组 8 项 194px 定高 3D 翻转指标卡 |
| :---: | :---: |
| ![档案 A 看板](docs/shots/v0.1/01-dashboard-overview.png) | ![3D 翻转指标卡](docs/shots/v0.1/02-metrics-cards-flip.png) |
| 3. 多指标一图秀（曲线 + 泳道 + 离散节点） | 4. 治疗历程与新增治疗事件弹窗 |
| ![病情一图秀](docs/shots/v0.1/03-timeline-chart.png) | ![新增治疗事件](docs/shots/v0.1/04-treatment-dialog.png) |
| 5. 病理分期与 HPV/p16 原话 | 6. 专护：下肢淋巴水肿周径与弹力袜 |
| ![病理分期原话](docs/shots/v0.1/05-penile-pathology-hpv.png) | ![下肢淋巴水肿护理](docs/shots/v0.1/06-care-lymphedema.png) |
| 7. 临床试验三要素与 35 号 `.tc-score` 方块 | 8. 资料库与病理/腹股沟超声报告原文 |
| ![临床试验对账](docs/shots/v0.1/07-trials-match.png) | ![资料报告](docs/shots/v0.1/08-records-docs.png) |
| 9. 私密记录区（三出口代码级隔离） | 10. `? 疾病概要` 整页浮窗（36 号） |
| ![私密隔离区](docs/shots/v0.1/09-visits-private.png) | ![疾病概要浮窗](docs/shots/v0.1/10-disease-primer.png) |

---

## 开发顺序与架构

- **数据层（`schema/` & `lib/db.mjs`）**：25 张规范化 SQLite 表，0 判读列；`lib/privacy.mjs` 的 `filterPublicRecords()` 负责看板摘要 / 复诊导出 / AI 对话草稿三出口私密隔离；支持 A/B 演示档案（`is_demo=1`）与「＋ 新建档案」（`is_demo=0`）并存。
- **前端工作台（`prototypes/v0.1/` → `public/`）**：9 大一级菜单 × 26 条叶子路由、250px 侧边栏、温润青松石/沉稳深海青主题（`#1f5f5b` / `#164643` / `#f4f7f6`）、194px 3D 翻转指标卡、全期独立归一化一图秀、治疗事件 `<dialog id="dialog">` 表单真实 POST 落库。
- **DSH 宿主插件（`dsh/` & `src/client.js` → `lib/client.js`）**：`customFrame: true`（业务区 65% / 原生 AI 面板 35%），直接挂载宿主 `conversation` 元素（不使用 `h(conversation)`），`agent-draft` 草稿只填不自动发送。

## 本地验证与打包

```bash
npm test
npm run check
npm run audit
node scripts/probe-penile-m2.mjs
npm pack
```

感谢小x宝社区与 DataElement 社区。
