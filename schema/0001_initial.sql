/* 阴茎癌（Penile Cancer · 小茎宝 PeniPal · NCCN #38）规范化数据模型（schema.sql / 0001_initial）
 *
 * 家族四条契约：
 *   1. 看法恒不为结论（viewpoints 只是患者/照护者视角记录，无 is_conclusion 列）；
 *   2. 显式 null ≠ 0：未知日期、缺失测量值一律 NULL，不用空串或 0 冒充；
 *   3. 更正只新增版本，不覆盖（事实表带 ver 与 superseded_by，历史行保留）；
 *   4. 事实四层不合并（原始文件 / 导入候选 / 核对事实 / 指标观测分表存放）。
 *
 * 阴茎癌数据层红线（0 判读列）：
 *   A. 全库不设任何判读类、分期推算类、危险度类或入选资格类列名；
 *   B. AJCC TNM 分期（pT/pN/M）、HPV16/p16 分型、切缘距离与腹股沟淋巴结影像/DSLNB 结论仅在对应原文照录字段保存，工作台绝不推算；
 *   C. SCC-Ag、腹股沟淋巴结短径、双下肢周径差、最大尿流率 Qmax、eGFR、ANC、血红蛋白 Hb 与创面排尿自评仅存客观数值与自带参考区间，不作自动判定；
 *   D. 临床试验匹配仅存核对项数（matched_count / checked_count / unknown_count），pct 读时计算；
 *   E. 私密记录三出口隔离：所有含隐私敏感风险的表均设 is_private（feelings_logs 缺省为 1），
 *      读模型看板摘要 / 复诊导出 / AI 上下文三出口共用同一 filterPublicRecords() 强制排除 is_private=1。
 */

PRAGMA foreign_keys = ON;

/* ---------- 一、档案与页面目录（4） ---------- */

CREATE TABLE IF NOT EXISTS subjects (
  profile_key   TEXT PRIMARY KEY,
  name          TEXT NOT NULL,
  age_years     INTEGER,
  meta          TEXT,            -- 侧栏第二行（如 pT1bN0M0 HPV16(+) 保器官+DSLNB / pT2N2M0 新辅助TIP+清扫+放免）
  headline      TEXT,            -- 看板顶部客观事实摘要
  anchor_date   TEXT,            -- 手术或新辅助启治锚点（YYYY-MM-DD，无则 NULL）
  anchor_label  TEXT,            -- 如「保器官部分龟头切除与 DSLNB 术后起点」「新辅助 TIP 化疗与淋巴结清扫起点」
  action_plan   TEXT,            -- 医生行动计划【原话照录】，界面不生成；无则 NULL
  dash_keys     TEXT,            -- JSON 数组：看板快捷卡键序
  created_on    TEXT,
  is_demo       INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS section_titles (
  profile_key TEXT NOT NULL REFERENCES subjects(profile_key),
  key         TEXT NOT NULL,
  title       TEXT NOT NULL,
  ord         INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (profile_key, key)
);

CREATE TABLE IF NOT EXISTS metric_defs (
  key           TEXT PRIMARY KEY,
  title         TEXT NOT NULL,
  category      TEXT NOT NULL,   -- tumor_nodal / lymphedema_void / renal_marrow / blood_wound
  unit          TEXT NOT NULL,
  decimals      INTEGER NOT NULL DEFAULT 1,
  chart_mode    TEXT NOT NULL DEFAULT 'curve', -- curve（数值平滑曲线） / discrete_node（分类自评只画节点不连线）
  change_mode   TEXT NOT NULL DEFAULT 'pct',   -- pct（化验/短径百分比） / abs（周径差/自评绝对差值）
  color         TEXT NOT NULL,
  ctcae_term    TEXT,            -- 关联 CTCAE v5.0 条目（如 肢体水肿 / 中性粒细胞计数降低 / 急性肾损伤），无则 NULL
  note          TEXT,
  ord           INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS metric_group_titles (
  profile_key TEXT NOT NULL REFERENCES subjects(profile_key),
  category    TEXT NOT NULL,
  title       TEXT NOT NULL,
  ord         INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (profile_key, category)
);

/* ---------- 二、核心化验与监测指标（1） ---------- */

/* 影像测量、水肿周径、尿流率与化验时序：可比组 = care_phase + method + org + unit，不做跨组合并 */
CREATE TABLE IF NOT EXISTS lab_results (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  metric_key    TEXT NOT NULL REFERENCES metric_defs(key),
  measured_on   TEXT,            -- YYYY-MM-DD，未知则 NULL
  care_phase    TEXT,            -- 术前基线 / 保器官术后随访 / 新辅助TIP期 / 清扫术后恢复期 / 辅助放免随访期
  value         REAL,            -- 数值型测量值
  value_text    TEXT,            -- 补充文本，与 value 可并存或二选一
  unit          TEXT,
  ref_low       REAL,            -- 本张检验/评估单自带参考下限
  ref_high      REAL,            -- 本张检验/评估单自带参考上限
  method        TEXT,            -- 化学发光法 / 高频腹股沟超声 / 软尺同点周径测量 / 尿流率仪 / 血细胞分析仪 / 自评记录
  org           TEXT,            -- 检验/影像机构或「本人自录」
  report_id     TEXT,
  is_private    INTEGER NOT NULL DEFAULT 0,
  note          TEXT,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER
);

/* ---------- 三、阴茎癌专属临床实体（7） ---------- */

/* 1. 阴茎癌病理分期、HPV/p16 状态与手术切缘原话照录 */
CREATE TABLE IF NOT EXISTS penile_pathology (
  id                        INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key               TEXT NOT NULL REFERENCES subjects(profile_key),
  specimen_date             TEXT,            -- 病理报告日期
  tumor_site                TEXT NOT NULL,   -- 如 龟头及冠状沟 / 阴茎远端海绵体
  histology_text            TEXT NOT NULL,   -- 组织学亚型与分化程度原话（如 鳞状细胞癌，普通型/基底样型）
  tnm_stage_text            TEXT,            -- AJCC TNM 分期病历原话照录（如 pT1bN0M0 / pT2N2M0，工作台绝不推算）
  hpv_p16_status_text       TEXT,            -- HPV16 / p16 免疫组化状态原话
  invasion_depth_lvi_text   TEXT,            -- 浸润深度、脉管癌栓（LVI）及神经周围侵犯（PNI）原话
  margin_status_text        TEXT,            -- 手术切缘状态与切缘距离原话（如 切缘阴性，距肿瘤 5mm）
  sentinel_node_text        TEXT,            -- 动态前哨淋巴结活检（DSLNB）或腹股沟清扫淋巴结病理原话
  pathology_org             TEXT,
  report_ref                TEXT,
  is_private                INTEGER NOT NULL DEFAULT 0,
  ver                       INTEGER NOT NULL DEFAULT 1,
  superseded_by             INTEGER,
  created_on                TEXT
);

/* 2. 腹股沟/盆腔淋巴结超声、CT/MRI 与 DSLNB 随访评估记录 */
CREATE TABLE IF NOT EXISTS inguinal_nodal_assessments (
  id                    INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key           TEXT NOT NULL REFERENCES subjects(profile_key),
  assessed_on           TEXT NOT NULL,
  timepoint_label       TEXT NOT NULL,   -- preop_baseline / post_dsnlb / post_tip_c2 / post_tip_c4 / post_ilnd / followup
  imaging_modality      TEXT,            -- 高频腹股沟超声 / 盆腹腔增强CT / PET-CT / DSLNB
  max_short_axis_mm     REAL,            -- 最大腹股沟淋巴结短径（mm）
  laterality_text       TEXT,            -- 左侧 / 右侧 / 双侧
  ene_nodal_note        TEXT,            -- 淋巴结形态、皮髓质分界及包膜外侵犯（ENE）影像原话
  pelvic_node_note      TEXT,            -- 盆腔/髂血管旁淋巴结评估原话
  scan_org              TEXT,
  note                  TEXT,
  is_private            INTEGER NOT NULL DEFAULT 0,
  ver                   INTEGER NOT NULL DEFAULT 1,
  superseded_by         INTEGER,
  created_on            TEXT
);

/* 3. 保器官手术、DSLNB、新辅助 TIP 化疗、腹股沟/盆腔淋巴结清扫与放免治疗历程 */
CREATE TABLE IF NOT EXISTS treatment_courses (
  id               INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key      TEXT NOT NULL REFERENCES subjects(profile_key),
  course_kind      TEXT NOT NULL,     -- organ_sparing / partial_penectomy / dslnb / tip_neoadj / ilnd_plnd / adj_rt_io / systemic_io / other
  title            TEXT NOT NULL,     -- 简短标签（用于一图秀泳道，如 保器官部分龟头切除 / 双侧 DSLNB / 新辅助 TIP ×4）
  regimen_text     TEXT,              -- 完整方案原话（如 紫杉醇 175mg/m² d1 + 异环磷酰胺 1200mg/m² d1-3 + 顺铂 25mg/m² d1-3 q21d）
  start_date       TEXT NOT NULL,
  end_date         TEXT,              -- NULL 表示进行中
  session_count    INTEGER,           -- 放疗总分次数（非放疗则为 NULL）
  cycle_count      INTEGER,           -- 化疗或免疫周期数
  cumulative_note  TEXT,              -- 累积剂量、切缘或清扫淋巴结枚数备注
  status_text      TEXT,              -- 已完成 / 进行中 / 计划中 / 维持随访中
  org              TEXT,
  note             TEXT,
  is_private       INTEGER NOT NULL DEFAULT 0,
  ver              INTEGER NOT NULL DEFAULT 1,
  superseded_by    INTEGER,
  created_on       TEXT
);

/* 4. 创面愈合、尿道口通畅与排尿疼痛自评日志 */
CREATE TABLE IF NOT EXISTS wound_voiding_logs (
  id                   INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key          TEXT NOT NULL REFERENCES subjects(profile_key),
  logged_on            TEXT NOT NULL,
  symptom_score        INTEGER,         -- 创面愈合与排尿疼痛自评（0–4 离散节点）
  qmax_val             REAL,            -- 当次测得最大尿流率 Qmax（mL/s，无则 NULL）
  stream_meatus_note   TEXT,            -- 尿线分叉、尿道口狭窄感或排尿滴沥客观记录
  wound_dressing_note  TEXT,            -- 创面干燥结痂、换药清洗或腹股沟切口引流/愈合备注
  infection_alert_flag INTEGER DEFAULT 0, -- 是否出现红肿流脓、持续发热或急性尿潴留需急诊评估（0 否 / 1 是）
  note                 TEXT,
  is_private           INTEGER NOT NULL DEFAULT 0,
  ver                  INTEGER NOT NULL DEFAULT 1,
  superseded_by        INTEGER
);

/* 5. 下肢淋巴水肿周径监测与弹力袜/皮肤防护日志 */
CREATE TABLE IF NOT EXISTS lymphedema_logs (
  id                   INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key          TEXT NOT NULL REFERENCES subjects(profile_key),
  logged_on            TEXT NOT NULL,
  circ_diff_cm         REAL,            -- 患侧与健侧同水平最大周径差（cm）
  thigh_calf_detail    TEXT,            -- 髌上 15cm / 髌下 10cm 左右侧周径客观测量记录
  compression_note     TEXT,            -- 医用弹力袜压力等级、每日穿戴时长与晚间抬高下肢记录
  cellulitis_flag      INTEGER DEFAULT 0, -- 是否出现下肢红肿热痛、皮肤破损或丹毒样表现需及时就医（0 否 / 1 是）
  org                  TEXT,
  note                 TEXT,
  is_private           INTEGER NOT NULL DEFAULT 0,
  ver                  INTEGER NOT NULL DEFAULT 1,
  superseded_by        INTEGER
);

/* 6. TIP 顺铂化疗肾功能（eGFR）、骨髓抑制（ANC/Hb）与放免安全随访日志 */
CREATE TABLE IF NOT EXISTS tip_chemo_safety_logs (
  id                   INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key          TEXT NOT NULL REFERENCES subjects(profile_key),
  assessed_on          TEXT NOT NULL,
  regimen_drug_text    TEXT,            -- 新辅助 TIP 化疗 / 辅助放疗 / 免疫检查点抑制剂
  egfr_val             REAL,            -- 估算肾小球滤过率 eGFR（mL/min）
  anc_val              REAL,            -- 中性粒细胞 ANC（×10⁹/L）
  hb_val               REAL,            -- 血红蛋白 Hb（g/L）
  fever_renal_flag     INTEGER DEFAULT 0, -- 是否出现 ≥38.0℃ 粒缺发热、少尿水肿或耳鸣麻木（0 否 / 1 是）
  dose_hold_note       TEXT,            -- 医生关于水化、升白支持、顺铂减量或延迟周期的原话
  org                  TEXT,
  note                 TEXT,
  is_private           INTEGER NOT NULL DEFAULT 0,
  ver                  INTEGER NOT NULL DEFAULT 1,
  superseded_by        INTEGER
);

/* 7. 术后功能康复、日常照护与伴侣沟通日志 */
CREATE TABLE IF NOT EXISTS rehab_care_logs (
  id                   INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key          TEXT NOT NULL REFERENCES subjects(profile_key),
  logged_on            TEXT NOT NULL,
  voiding_posture_note TEXT,            -- 术后排尿姿势适应与外出卫生准备
  hygiene_care_note    TEXT,            -- 局部温水清洁、透气衣物与皮肤保湿护理
  activity_note        TEXT,            -- 步行锻炼、避免久站负重与下肢淋巴回流操打卡
  partner_support_note TEXT,            -- 伴侣或家属照护协作与心理支持安排
  note                 TEXT,
  is_private           INTEGER NOT NULL DEFAULT 0,
  ver                  INTEGER NOT NULL DEFAULT 1,
  superseded_by        INTEGER
);

/* ---------- 四、私密感受、复诊准备与临床试验（4） ---------- */

/* 私密与心理感受日志（缺省 is_private=1，强隔离） */
CREATE TABLE IF NOT EXISTS feelings_logs (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  kind          TEXT NOT NULL,   -- feel / body_image / intimacy / family
  noted_on      TEXT NOT NULL,
  topic         TEXT,            -- 体像适应与自尊 / 亲密关系顾虑 / 复查腹股沟超声前紧张 / 照护沟通
  body          TEXT NOT NULL,
  author        TEXT,            -- 本人 / 伴侣 / 家属
  is_private    INTEGER NOT NULL DEFAULT 1,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER
);

/* 复诊准备条目与问题清单 */
CREATE TABLE IF NOT EXISTS visit_prep_items (
  id                  INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key         TEXT NOT NULL REFERENCES subjects(profile_key),
  item_kind           TEXT NOT NULL, -- question / checklist / reminder
  content             TEXT NOT NULL,
  source_ref          TEXT,          -- 来源说明（如 腹股沟超声短径 / 下肢周径差 / 尿流率 Qmax / eGFR）
  selected_for_export INTEGER NOT NULL DEFAULT 1,
  added_on            TEXT,
  answered_on         TEXT,          -- NULL = 待问
  is_private          INTEGER NOT NULL DEFAULT 0,
  ver                 INTEGER NOT NULL DEFAULT 1,
  superseded_by       INTEGER
);

/* 临床试验匹配线索与本地收藏（pct 只在展示层计算） */
CREATE TABLE IF NOT EXISTS trials_matches (
  id                INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key       TEXT NOT NULL REFERENCES subjects(profile_key),
  nct_id            TEXT NOT NULL,
  record_id         TEXT NOT NULL,
  snapshot_date     TEXT NOT NULL,
  tier_label        TEXT NOT NULL, -- 字段都对得上 / 部分对得上 / 需补充信息 / 硬性条件不满足
  matched_count     INTEGER NOT NULL DEFAULT 0,
  checked_count     INTEGER NOT NULL DEFAULT 0,
  unknown_count     INTEGER NOT NULL DEFAULT 0,
  evidence_json     TEXT,          -- JSON 数组：逐条判据三态证据链
  status_note       TEXT NOT NULL DEFAULT '登记状态，未核实',
  is_saved          INTEGER NOT NULL DEFAULT 0,
  user_track_state  TEXT,          -- 在跟 / 准备问 / 已归档
  saved_on          TEXT,
  note              TEXT,
  UNIQUE (profile_key, nct_id)
);

/* 患者/照护者看法（恒不为结论） */
CREATE TABLE IF NOT EXISTS viewpoints (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  scope         TEXT,
  body          TEXT NOT NULL,
  author        TEXT,
  is_private    INTEGER NOT NULL DEFAULT 0,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER
);

/* ---------- 五、资料档案、用药、医院与导入闭环（8） ---------- */

CREATE TABLE IF NOT EXISTS reports (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  report_key    TEXT,
  title         TEXT NOT NULL,
  kind          TEXT,            -- 病理与HPV/p16分型 / 腹股沟盆腔影像与DSLNB / 肿瘤标志与生化血象 / 手术与放免小结
  reported_on   TEXT,
  source_state  TEXT,            -- 原件已登记 / 官方入口 / 未取得原件 / 仅题录
  key_finding   TEXT,            -- 报告原话摘录
  is_private    INTEGER NOT NULL DEFAULT 0,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER,
  created_on    TEXT
);

CREATE TABLE IF NOT EXISTS hospitals (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  name          TEXT NOT NULL,
  dept          TEXT,
  contact       TEXT,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER,
  created_on    TEXT
);

CREATE TABLE IF NOT EXISTS documents (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  name          TEXT NOT NULL,
  doc_type      TEXT,
  doc_date      TEXT,
  state         TEXT,            -- 已登记 / 已核对 / 待核对
  file_path     TEXT,
  is_private    INTEGER NOT NULL DEFAULT 0,
  created_on    TEXT
);

CREATE TABLE IF NOT EXISTS meds (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  name          TEXT NOT NULL,
  schedule_text TEXT,            -- 处方医嘱原文照录
  since_on      TEXT,
  note          TEXT,
  is_private    INTEGER NOT NULL DEFAULT 0,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER
);

CREATE TABLE IF NOT EXISTS profile_facts (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  fact_key      TEXT NOT NULL,
  fact_value    TEXT NOT NULL,
  fact_date     TEXT,
  is_private    INTEGER NOT NULL DEFAULT 0,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER,
  UNIQUE (profile_key, fact_key, ver)
);

CREATE TABLE IF NOT EXISTS import_batches (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  imported_on   TEXT,
  source_desc   TEXT,
  status        TEXT             -- pending / partial / done / failed
);

CREATE TABLE IF NOT EXISTS import_candidates (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  batch_id      INTEGER NOT NULL REFERENCES import_batches(id),
  target_table  TEXT NOT NULL,
  payload       TEXT NOT NULL,
  in_use        INTEGER NOT NULL DEFAULT 0, -- 核对采用才置 1；未采用不进事实层
  is_private    INTEGER NOT NULL DEFAULT 0,
  review_note   TEXT
);

CREATE TABLE IF NOT EXISTS import_conflicts (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  batch_id      INTEGER NOT NULL REFERENCES import_batches(id),
  candidate_id  INTEGER REFERENCES import_candidates(id),
  conflict_kind TEXT,            -- duplicate / unit_mismatch / method_mismatch
  detail        TEXT,
  resolved_on   TEXT
);

CREATE TABLE IF NOT EXISTS app_setting (
  key        TEXT PRIMARY KEY,
  value      TEXT,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

/* ---------- 六、查询索引 ---------- */

CREATE INDEX IF NOT EXISTS idx_lab_profile_metric ON lab_results(profile_key, metric_key, measured_on);
CREATE INDEX IF NOT EXISTS idx_penile_pathology_profile ON penile_pathology(profile_key, specimen_date);
CREATE INDEX IF NOT EXISTS idx_inguinal_nodal_profile ON inguinal_nodal_assessments(profile_key, assessed_on);
CREATE INDEX IF NOT EXISTS idx_treatments_profile ON treatment_courses(profile_key, start_date);
CREATE INDEX IF NOT EXISTS idx_wound_voiding_profile ON wound_voiding_logs(profile_key, logged_on);
CREATE INDEX IF NOT EXISTS idx_lymphedema_profile ON lymphedema_logs(profile_key, logged_on);
CREATE INDEX IF NOT EXISTS idx_tip_safety_profile ON tip_chemo_safety_logs(profile_key, assessed_on);
CREATE INDEX IF NOT EXISTS idx_rehab_care_profile ON rehab_care_logs(profile_key, logged_on);
CREATE INDEX IF NOT EXISTS idx_feelings_profile ON feelings_logs(profile_key, noted_on, is_private);
CREATE INDEX IF NOT EXISTS idx_visits_profile ON visit_prep_items(profile_key, added_on);
CREATE INDEX IF NOT EXISTS idx_trials_profile ON trials_matches(profile_key, is_saved);
