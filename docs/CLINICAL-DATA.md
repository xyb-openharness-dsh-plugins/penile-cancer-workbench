# 临床参考数据与试验快照说明（CLINICAL-DATA）

- **项目**：小茎宝 PeniPal · 阴茎癌工作台（Penile Cancer: Penile Squamous Cell Carcinoma · NCCN #38）
- **快照日期**：`2026-11-25`
- **研究与临床核实声明**：**0 患者访谈 / 0 临床审核**。本文档记录的指南索引、临床指标口径与临床试验快照均来自公开渠道，尚未经泌尿外科/肿瘤内科/放疗科临床医师审校，所有数据均为「未核实」静态参考，一切以主治医生及官方登记页为准。

---

## 1. 权威医学规范与指南参考索引（公开目录）

| 机构 | 文件名称 | 版本 / 年份 | 原件获取状态 | 本台用途 |
|---|---|---|---|---|
| NCCN | NCCN Clinical Practice Guidelines in Oncology: Penile Cancer | 公开目录条目（#38，涵盖原发灶保器官/切除、动态前哨活检 DSLNB、腹股沟/盆腔淋巴结清扫与新辅助/辅助 TIP 化疗框架，具体最新版页码待核） | 未取得完整原件（据公开框架整理） | 原发灶与腹股沟淋巴结管理路径、全身化疗与放免类别清单 |
| WHO | WHO Classification of Tumours: Urinary and Male Genital Tumours（第 5 版：阴茎肿瘤章节） | 2022 第 5 版框架 | 未取得原件（据公开目录整理） | HPV 相关性阴茎鳞状细胞癌与非 HPV 相关性阴茎鳞状细胞癌二元分类及 `p16` 检测依据 |
| AJCC | AJCC Cancer Staging Manual（第 8 版：Penis 章节） | 2017 第 8 版（2018 生效） | 据公开分期表整理 | `pT1a/pT1b`、`pT2`（尿道海绵体浸润）与 `pT3`（阴茎海绵体浸润）区分，以及 `cN1–cN3` / `pN1–pN3`（结外侵犯 ENE）原话记录结构 |
| EAU-ASCO | EAU-ASCO Collaborative Guidelines on Penile Cancer | 2023 公开合作指南（European Urology 发表） | 据公开文献摘要整理 | 保器官手术切缘随访、DSLNB 适应人群、下肢淋巴水肿康复与随访频率背景 |

> 说明：未取得原件的指南仅用于字段结构设计与术语命名对齐，不在工作台内引用具体条文、剂量或推荐等级。

---

## 2. 4 组 8 项核心指标临床数据口径

| 分组 | 字段键 | 显示名称 | 常见单位 | 数据来源 | 边界说明 |
|---|---|---|---|---|---|
| 肿瘤标志物与淋巴结影像 | `SCC_AG` | 鳞状细胞癌相关抗原 (SCC-Ag) | ng/mL | 血清肿瘤标志物检验单 | 原样记录检验单数值与参考上限，不自动判定复发或缓解 |
| 肿瘤标志物与淋巴结影像 | `INGUINAL_LN_SHORT` | 腹股沟靶淋巴结最大短径 | mm | 腹股沟超声 / 盆腹腔增强 CT 或 MRI 报告 | 原样记录报告中主靶淋巴结短径，不自动推导 N 分期 |
| 功能康复与排尿水肿 | `LOWER_LIMB_CIRC_DIFF` | 双侧大腿周径差 | cm | 居家或康复门诊软尺测量（髌骨上 10cm） | 记录患侧与健侧周径差值，辅助腹股沟清扫/放疗后下肢淋巴水肿随访 |
| 功能康复与排尿水肿 | `QMAX_URINE` | 最大尿流率 (Qmax) | mL/s | 泌尿外科尿流率检查报告 | 保器官手术或尿道口成形术后监测排尿通畅度，不指导自行扩尿道 |
| 顺铂肾功与造血安全 | `EGFR_RENAL` | 估算肾小球滤过率 (eGFR) | mL/min/1.73m² | 肾功能生化检验单 | TIP（顺铂）化疗或增强造影前后肾功能监测项，不作调量计算 |
| 顺铂肾功与造血安全 | `ANC` | 中性粒细胞绝对值 (ANC) | ×10⁹/L | 血常规检验单 | 化疗期骨髓抑制与粒缺发热风险核心监测项 |
| 造血与生活质量自评 | `HB` | 血红蛋白 (HB) | g/L | 血常规检验单 | 围手术期与多周期铂类化疗/放化疗贫血监测项 |
| 造血与生活质量自评 | `PENILE_WOUND_VOIDING` | 创面疼痛与排尿不适自评 | 0–10 分（离散节点） | 患者每日/每次自评 | 主观感受评分（一图秀离散节点呈现），与客观化验分区展示 |

---

## 3. 临床试验快照实测报告（M4 · 2026-11-25）

### 3.1 抓取方法与产出物
- **抓取脚本**：[fetch-penile-trials-2026.mjs](file:///Users/qinxiaoqiang/Downloads/penile-cancer-workbench/scripts/fetch-penile-trials-2026.mjs)
- **数据源**：ClinicalTrials.gov API v2（`https://clinicaltrials.gov/api/v2/studies`）
- **快照日期**：`2026-11-25`
- **活动状态过滤**：`RECRUITING`、`NOT_YET_RECRUITING`、`ACTIVE_NOT_RECRUITING`、`ENROLLING_BY_INVITATION`
- **排除规则**：排除健康受试者专收（`healthyVolunteers === true`）、预防性 HPV 疫苗（如 4 价/9 价 HPV 疫苗健康男性试验）及非阴茎癌适应症。
- **产出文件**：
  - [manifest.json](file:///Users/qinxiaoqiang/Downloads/penile-cancer-workbench/research/penile/manifest.json)（SHA-256 校验清单与统计元数据）
  - [trials.jsonl](file:///Users/qinxiaoqiang/Downloads/penile-cancer-workbench/research/penile/trials.jsonl)（43 条标准化 JSONL 记录）
  - [trials.sqlite](file:///Users/qinxiaoqiang/Downloads/penile-cancer-workbench/research/penile/trials.sqlite)（`trials` 表 43 行 + `source_statuses` 表 3 行，已通过 `node scripts/check-trial-snapshot.mjs .` 校验）
  - [SUMMARY.md](file:///Users/qinxiaoqiang/Downloads/penile-cancer-workbench/research/penile/SUMMARY.md)（统计汇总）
  - [trials-snapshot.json](file:///Users/qinxiaoqiang/Downloads/penile-cancer-workbench/research/trials-snapshot.json)（前端/后端直接读取的离线聚合包）

### 3.2 实测统计数据（共 43 条活动研究）
- **检索式召回**：
  - `Penile Cancer`：51 条
  - `Penile Squamous Cell Carcinoma`：27 条
  - `Penile Neoplasm`：51 条
  - 合并去重后活动研究 52 条 → 过滤排除 9 条（含健康志愿者/预防性 9 价 HPV 疫苗试验等） → **有效入库 43 条**。
- **招募状态**：`RECRUITING` 22 条 / `ACTIVE_NOT_RECRUITING` 15 条 / `NOT_YET_RECRUITING` 6 条。
- **研究类型**：干预性（`INTERVENTIONAL`）40 条 / 观察性（`OBSERVATIONAL`）3 条。
- **临床分期（可跨多期）**：`PHASE2` 28 条 / `PHASE1` 11 条 / `NA` 6 条 / `PHASE3` 1 条。
- **人群/亚型覆盖（关键词粗标）**：局部晚期/转移复发 38 条 / 阴茎鳞癌（Penile SCC）32 条 / HPV/p16 相关 10 条 / 腹股沟或盆腔淋巴结受累 9 条。
- **通路/靶点/手段标签（关键词粗标）**：`PD-1/PD-L1免疫检查点` 21 条 / `ADC/EGFR(Enfortumab/Cetuximab等)` 11 条 / `放疗/同步放化疗` 9 条 / `HPV/p16分型与靶向` 8 条 / `铂类/紫杉类化疗(TIP/PF)` 5 条 / `外科清扫/前哨活检/保器官手术` 4 条。
- **中国/港澳台研究中心**：**10 条**（涵盖复旦大学附属肿瘤医院、中山大学肿瘤防治中心、四川大学华西医院、中国科学技术大学附属第一医院［安徽省肿瘤医院］、青岛大学附属医院等），代表性在研方案包括：
  - 靶向 EGFR 的 ADC **维贝柯妥塔单抗（Becotatug Vedotin / MRG003）联合普特利单抗（Pucotenlimab / HX008）** 一线或新辅助治疗 EGFR 阳性局部晚期/转移性阴茎鳞癌的多项 II 期研究（NCT07054307、NCT07497919、NCT07518979、NCT07767266）；
  - 靶向 TROP-2 的 ADC **芦康沙妥珠单抗（Sacituzumab Tirumotecan）联合特瑞普利单抗（Toripalimab）** 治疗铂类化疗后进展的晚期阴茎癌（NCT07907861）；
  - 双特异性抗体组合 **艾托组合抗体（QL1706）联合仑伐替尼** 二线治疗晚期阴茎癌（NCT07384416）及 **依沃西单抗（Ivonescimab）** 治疗晚期肿瘤队列（NCT06683846）；
  - **白蛋白紫杉醇 + 异环磷酰胺 + 顺铂（改良 TIP）** II 期研究（NCT06684327）；
  - 针对 HPV 阳性实体瘤/阴茎癌的 **SCG142 TCR-T 细胞疗法**（NCT06544720）与 **HRYZ-T101 注射液**（NCT05952947）。

### 3.3 刷新与核实策略
- 本快照为离线静态快照，前端与设置页固定显示 `快照日期：2026-11-25 · 未核实`。
- 如需更新，可再次运行 `node scripts/fetch-penile-trials-2026.mjs` 并执行 `node scripts/check-trial-snapshot.mjs .` 校验一致性；拉取成功不等于医学核实，所有入排条件与招募状态仍须以官方登记页及研究医生确认为准。
