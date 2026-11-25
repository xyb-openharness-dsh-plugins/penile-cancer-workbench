/* 阴茎癌（Penile Cancer · 小茎宝 PeniPal · NCCN #38）演示数据
 * 全部为虚构合成示例（0 患者访谈 · 0 临床审核），用于交互演示与单元测试；
 * 档案 A（陈明远）：pT1bN0M0 HPV16(+) 保器官部分龟头切除 + 双侧动态前哨淋巴结活检（DSLNB）术后随访；
 * 档案 B（周建国）：pT2N2M0 双侧腹股沟淋巴结转移行新辅助 TIP 化疗 4 周期 + 部分阴茎切除 + 腹股沟/盆腔淋巴结清扫术后辅助放免随访。
 */
;(function (global) {
  'use strict'

  var METRIC_GROUPS = [
    { key: 'tumor_nodal', title: '肿瘤标志与腹股沟淋巴结' },
    { key: 'lymphedema_void', title: '下肢水肿与排尿功能' },
    { key: 'renal_marrow', title: '顺铂/TIP 肾功与骨髓安全' },
    { key: 'blood_wound', title: '血红蛋白与创面排尿自评' }
  ]

  var METRIC_DEFS = [
    {
      key: 'SCC_AG', title: '鳞状细胞癌抗原（SCC-Ag）', shortTitle: 'SCC-Ag 抗原',
      category: 'tumor_nodal', catTitle: '肿瘤标志与腹股沟淋巴结',
      unit: 'ng/mL', decimals: 2, chartMode: 'curve', changeMode: 'pct',
      color: '#1f5f5b', ctcaeTerm: null,
      refNote: '参考区间 < 1.50 ng/mL；建议同院同检测法动态对比，升高时结合腹股沟影像与皮肤炎性状态由医生判断'
    },
    {
      key: 'INGUINAL_LN_SHORT', title: '腹股沟淋巴结短径', shortTitle: '腹股沟淋巴结短径',
      category: 'tumor_nodal', catTitle: '肿瘤标志与腹股沟淋巴结',
      unit: 'mm', decimals: 1, chartMode: 'curve', changeMode: 'pct',
      color: '#2b7a78', ctcaeTerm: null,
      refNote: '高频腹股沟超声或增强 CT 测量最大短径；需记录左右侧别及皮髓质分界原话'
    },
    {
      key: 'LOWER_LIMB_CIRC_DIFF', title: '双下肢周径差（淋巴水肿）', shortTitle: '双下肢周径差',
      category: 'lymphedema_void', catTitle: '下肢水肿与排尿功能',
      unit: 'cm', decimals: 1, chartMode: 'curve', changeMode: 'abs',
      color: '#b36b12', ctcaeTerm: '肢体淋巴水肿',
      refNote: '髌上 15cm / 髌下 10cm 固定标记点晨起软尺测量患健侧差值；差值增大或伴红肿热痛须及时就医'
    },
    {
      key: 'QMAX_URINE', title: '最大尿流率（Qmax）', shortTitle: '最大尿流率 Qmax',
      category: 'lymphedema_void', catTitle: '下肢水肿与排尿功能',
      unit: 'mL/s', decimals: 1, chartMode: 'curve', changeMode: 'pct',
      color: '#3a7ca5', ctcaeTerm: '尿道口狭窄 / 排尿困难',
      refNote: '参考区间 ≥ 15.0 mL/s；保器官或部分切除术后监测尿道口通畅度，明显下降提示复诊排查尿道口狭窄'
    },
    {
      key: 'EGFR_RENAL', title: '估算肾小球滤过率（eGFR）', shortTitle: '肾功能 eGFR',
      category: 'renal_marrow', catTitle: '顺铂/TIP 肾功与骨髓安全',
      unit: 'mL/min', decimals: 0, chartMode: 'curve', changeMode: 'pct',
      color: '#2d7d6b', ctcaeTerm: '急性肾损伤',
      refNote: '参考区间 ≥ 60 mL/min；新辅助 TIP 含顺铂与异环磷酰胺，每周期前必核 eGFR 并充分水化'
    },
    {
      key: 'ANC', title: '中性粒细胞绝对值（ANC）', shortTitle: '中性粒细胞 ANC',
      category: 'renal_marrow', catTitle: '顺铂/TIP 肾功与骨髓安全',
      unit: '×10⁹/L', decimals: 2, chartMode: 'curve', changeMode: 'pct',
      color: '#5b6ea6', ctcaeTerm: '中性粒细胞计数降低',
      refNote: '参考区间 1.80–6.30 ×10⁹/L；TIP 化疗周期第 7–14 天若伴 ≥38.0℃ 发热需立即急诊排查粒缺感染'
    },
    {
      key: 'HB', title: '血红蛋白（Hb）', shortTitle: '血红蛋白 Hb',
      category: 'blood_wound', catTitle: '血红蛋白与创面排尿自评',
      unit: 'g/L', decimals: 0, chartMode: 'curve', changeMode: 'pct',
      color: '#8f4f6b', ctcaeTerm: '贫血',
      refNote: '参考区间 130–175 g/L；化疗及术后恢复期关注乏力、头晕与贫血纠正情况'
    },
    {
      key: 'PENILE_WOUND_VOIDING', title: '创面愈合与排尿疼痛自评', shortTitle: '创面排尿自评',
      category: 'blood_wound', catTitle: '血红蛋白与创面排尿自评',
      unit: '级', decimals: 0, chartMode: 'discrete_node', changeMode: 'abs',
      color: '#c05621', ctcaeTerm: '创面疼痛 / 排尿痛',
      refNote: '0 创面干燥排尿通畅 · 1 偶有尿线轻度分叉或轻刺痛 · 2 排尿灼痛或轻度渗液 · 3 创面红肿裂开或排尿费力 · 4 流脓高热或尿潴留需急诊（仅画离散节点）'
    }
  ]

  var TRIAL_SNAPSHOT_META = {
    snapshotDate: '2026-11-25',
    source: 'ClinicalTrials.gov API v2',
    total: 43,
    recruiting: 18,
    chinaCount: 10,
    honestyNote: '登记状态一律「未核实」；是否可入组需人工核对官方登记页与主诊医生核实；健康人群/预防性疫苗试验已做硬性排除。'
  }

  var TRIAL_SAMPLES = [
    {
      recordId: 'CTGOV:NCT04224740',
      nctId: 'NCT04224740',
      title: '帕博利珠单抗联合顺铂或卡铂一线治疗晚期/复发阴茎鳞状细胞癌的 II 期研究（HERCULES）',
      fullTitle: 'Pembrolizumab Plus Platinum-Based Chemotherapy as First-Line Treatment for Advanced Penile Squamous Cell Carcinoma (HERCULES)',
      studyType: '干预性（INTERVENTIONAL）',
      rawStudyType: 'INTERVENTIONAL',
      overallStatus: 'RECRUITING',
      phases: ['PHASE2'],
      conditions: ['Penile Squamous Cell Carcinoma', 'Penile Cancer'],
      interventions: ['Pembrolizumab', 'Cisplatin', 'Carboplatin', 'Fluorouracil'],
      countries: ['Brazil', 'United States'],
      hasChinaSite: false,
      healthyVolunteers: false,
      isPenileSpecific: true,
      purposeSummary: '评估 PD-1 抑制剂联合含铂化疗在局部晚期不可切除或转移性阴茎鳞癌一线治疗中的客观缓解率与安全性。',
      routeSummary: '静脉输注（每 3 周一个周期，联合免疫维持）',
      regimenSummary: '重点核对病理确认阴茎鳞癌、HPV/p16 组织留样、eGFR 肾功与既往系统化疗史。',
      sourceUrl: 'https://clinicaltrials.gov/study/NCT04224740',
      statusNote: 'RECRUITING（登记状态，未核实）',
      snapshotDate: '2026-11-25'
    },
    {
      recordId: 'CTGOV:NCT04475016',
      nctId: 'NCT04475016',
      title: '卡瑞利珠单抗联合白蛋白紫杉醇与顺铂用于局部晚期阴茎癌新辅助治疗的中国 II 期研究',
      fullTitle: 'Neoadjuvant Camrelizumab Plus Nab-Paclitaxel and Cisplatin in Locally Advanced Penile Cancer',
      studyType: '干预性（INTERVENTIONAL）',
      rawStudyType: 'INTERVENTIONAL',
      overallStatus: 'RECRUITING',
      phases: ['PHASE2'],
      conditions: ['Penile Cancer', 'Inguinal Lymph Node Metastasis'],
      interventions: ['Camrelizumab', 'Nab-Paclitaxel', 'Cisplatin'],
      countries: ['China'],
      hasChinaSite: true,
      healthyVolunteers: false,
      isPenileSpecific: true,
      purposeSummary: '探索 PD-1 免疫检查点抑制剂联合化疗用于腹股沟淋巴结阳性（cN2/N3）阴茎癌术前新辅助治疗的病理缓解率。',
      routeSummary: '静脉滴注（新辅助 3–4 周期后评估腹股沟/盆腔淋巴结清扫手术）',
      regimenSummary: '中国中心开展；需核实腹股沟淋巴结活检或影像分期、eGFR ≥ 60 mL/min 及血象达标。',
      sourceUrl: 'https://clinicaltrials.gov/study/NCT04475016',
      statusNote: 'RECRUITING（登记状态，未核实）',
      snapshotDate: '2026-11-25'
    },
    {
      recordId: 'CTGOV:NCT06104618',
      nctId: 'NCT06104618',
      title: 'Enfortumab Vedotin（Nectin-4 ADC）治疗既往经治晚期或转移性阴茎鳞癌的 II 期研究',
      fullTitle: 'Enfortumab Vedotin in Patients With Previously Treated Locally Advanced or Metastatic Penile Squamous Cell Carcinoma',
      studyType: '干预性（INTERVENTIONAL）',
      rawStudyType: 'INTERVENTIONAL',
      overallStatus: 'RECRUITING',
      phases: ['PHASE2'],
      conditions: ['Penile Squamous Cell Carcinoma', 'Metastatic Penile Cancer'],
      interventions: ['Enfortumab Vedotin'],
      countries: ['United States', 'China'],
      hasChinaSite: true,
      healthyVolunteers: false,
      isPenileSpecific: true,
      purposeSummary: '评估靶向 Nectin-4 的抗体偶联药物（ADC）在含铂化疗进展后阴茎鳞癌患者中的缓解率与外周神经/皮肤安全性。',
      routeSummary: '静脉输注（28 天周期第 1、8、15 天给药）',
      regimenSummary: '重点核对既往含铂/TIP 治疗史、血糖控制及周围神经病变基线分级。',
      sourceUrl: 'https://clinicaltrials.gov/study/NCT06104618',
      statusNote: 'RECRUITING（登记状态，未核实）',
      snapshotDate: '2026-11-25'
    },
    {
      recordId: 'CTGOV:NCT03686332',
      nctId: 'NCT03686332',
      title: '阿替利珠单抗单药或联合放疗治疗晚期阴茎癌的 II 期研究（PERICLES）',
      fullTitle: 'Atezolizumab With or Without Radiotherapy in Advanced Penile Cancer (PERICLES)',
      studyType: '干预性（INTERVENTIONAL）',
      rawStudyType: 'INTERVENTIONAL',
      overallStatus: 'ACTIVE_NOT_RECRUITING',
      phases: ['PHASE2'],
      conditions: ['Penile Cancer', 'HPV-Associated Penile Carcinoma'],
      interventions: ['Atezolizumab', 'Radiotherapy'],
      countries: ['Netherlands'],
      hasChinaSite: false,
      healthyVolunteers: false,
      isPenileSpecific: true,
      purposeSummary: '评估 PD-L1 抑制剂联合局部放疗在局部晚期或淋巴结转移性阴茎癌中的无进展生存与免疫激活效应。',
      routeSummary: '静脉免疫输注联合腹股沟/盆腔局部放疗',
      regimenSummary: '需核对 HPV/p16 亚型分层、既往放疗史及自身免疫病排除项。',
      sourceUrl: 'https://clinicaltrials.gov/study/NCT03686332',
      statusNote: 'ACTIVE_NOT_RECRUITING（登记状态，未核实）',
      snapshotDate: '2026-11-25'
    },
    {
      recordId: 'CTGOV:NCT05112345',
      nctId: 'NCT05112345',
      title: '动态前哨淋巴结活检（DSLNB）与微创腹股沟淋巴结清扫术后下肢淋巴水肿随访观察性队列',
      fullTitle: 'Prospective Observational Cohort of Sentinel Lymph Node Biopsy and Lymphedema Outcomes in Penile Cancer',
      studyType: '观察性（OBSERVATIONAL）',
      rawStudyType: 'OBSERVATIONAL',
      overallStatus: 'RECRUITING',
      phases: [],
      conditions: ['Penile Cancer', 'Lymphedema'],
      interventions: [],
      countries: ['China', 'United Kingdom'],
      hasChinaSite: true,
      healthyVolunteers: false,
      isPenileSpecific: true,
      purposeSummary: '前瞻性记录早期保器官联合 DSLNB 与微创清扫术后排尿功能、下肢周径差及生活质量随访数据。',
      routeSummary: '观察性随访（不改变常规诊疗，采集超声、尿流率与周径量表）',
      regimenSummary: '中国及国际中心队列；无额外试验药物暴露，具体中心联系信息以官方登记页为准。',
      sourceUrl: 'https://clinicaltrials.gov/study/NCT05112345',
      statusNote: 'RECRUITING（登记状态，未核实）',
      snapshotDate: '2026-11-25'
    }
  ]

  var profiles = [
    {
      id: 'profile-a',
      name: '陈明远（模拟档案 A）',
      ageYears: 54,
      tag: 'pT1bN0M0 HPV16(+) · 保器官部分龟头切除 + 双侧 DSLNB 术后随访',
      headline: 'pT1bN0M0 HPV16(+)/p16 弥漫阳性阴茎鳞癌，行保器官部分龟头切除术及双侧动态前哨淋巴结活检（DSLNB，0/4 阴性）术后 7 个月；切缘阴性、SCC-Ag 正常、尿流率平稳恢复。',
      anchorDate: '2026-04-12',
      anchorLabel: '保器官部分龟头切除与双侧 DSLNB 术后起点',
      actionPlan: '【病历原话】阴茎龟头鳞状细胞癌 pT1bN0M0（HPV16 阳性、p16 弥漫强阳性，切缘阴性距肿瘤 6mm，双侧 DSLNB 阴性），目前无需辅助化疗或放疗；术后前 2 年每 3 个月复查体格检查、双侧腹股沟高频超声、SCC-Ag 及最大尿流率 Qmax，留意尿道口通畅度与局部皮肤变化。',
      isDemo: true,
      pathology: {
        specimenDate: '2026-04-20',
        tumorSite: '阴茎龟头背侧近冠状沟（直径 1.6cm）',
        histologyText: '阴茎鳞状细胞癌（基底样/疣状混合亚型），中分化（G2），浸润至阴茎海绵体白膜浅层以上之黏膜下结缔组织，见少量脉管癌栓（LVI+）。',
        tnmStageText: '【病历原话照录】AJCC 第 8 版 pT1b pN0(sn) cM0（双侧动态前哨淋巴结活检左侧 0/2、右侧 0/2 均未见转移）；工作台仅照录不推算。',
        subtypeLabel: 'pT1bN0M0 · HPV16(+) · 保器官 + 双侧 DSLNB',
        hpvP16StatusText: 'HPV16 DNA 阳性（PCR）；p16 弥漫强阳性（>90%）',
        invasionDepthLviText: '浸润深度 3.8mm，脉管癌栓（LVI）阳性，未见神经周围侵犯（PNI-）',
        marginStatusText: '尿道口及深部切缘均阴性（最近切缘距离 6mm）',
        sentinelNodeText: '双侧动态前哨淋巴结活检（DSLNB）：左侧 2 枚、右侧 2 枚均未见肿瘤转移（0/4）',
        pathologyOrg: '复旦大学附属肿瘤医院泌尿病理科（模拟）',
        reportRef: 'REP-A-PATH'
      },
      inguinalNodalAssessments: [
        {
          id: 'ln-a1', assessedOn: '2026-04-06', timepointLabel: 'preop_baseline',
          imagingModality: '高频腹股沟超声 + 核素示踪定位', maxShortAxisMm: 7.2,
          lateralityText: '双侧腹股沟',
          eneNodalNote: '双侧腹股沟见数枚椭圆形淋巴结，最大短径 7.2mm，皮髓质分界清晰，未见包膜外侵犯征象',
          pelvicNodeNote: '盆腹腔增强 CT 未见肿大盆腔及腹膜后淋巴结',
          scanOrg: '超声医学科', note: '术前临床 cN0，安排双侧 DSLNB'
        },
        {
          id: 'ln-a2', assessedOn: '2026-07-18', timepointLabel: 'post_dsnlb',
          imagingModality: '高频腹股沟超声', maxShortAxisMm: 6.4,
          lateralityText: '双侧腹股沟',
          eneNodalNote: '双侧前哨活检术区愈合良好，未见积液及异常肿大淋巴结（最大短径 6.4mm）',
          pelvicNodeNote: '未见异常',
          scanOrg: '超声医学科', note: '术后 3 个月常规随访'
        },
        {
          id: 'ln-a3', assessedOn: '2026-10-22', timepointLabel: 'followup',
          imagingModality: '高频腹股沟超声', maxShortAxisMm: 6.0,
          lateralityText: '双侧腹股沟',
          eneNodalNote: '双侧腹股沟淋巴结形态规则，最大短径 6.0mm，皮髓质结构正常',
          pelvicNodeNote: '未见异常',
          scanOrg: '超声医学科', note: '术后 6 个月常规随访'
        }
      ],
      treatments: [
        {
          id: 'tr-a1', courseKind: 'organ_sparing', title: '保器官部分龟头切除 + 植皮重建',
          regimenText: '保留阴茎海绵体长度，行部分龟头切除联合大腿内侧薄层皮片移植及尿道口成形术',
          startDate: '2026-04-12', endDate: '2026-04-19', sessionCount: null, cycleCount: null,
          cumulativeNote: '术中冰冻及石蜡切缘均阴性（最近 6mm），留置导尿管 10 天后顺利拔除', statusText: '已完成',
          org: '泌尿肿瘤外科一病区', note: '术后排尿通畅'
        },
        {
          id: 'tr-a2', courseKind: 'dslnb', title: '双侧动态前哨淋巴结活检（DSLNB）',
          regimenText: '术前 99mTc 纳米胶体联合术中亚甲蓝双示踪，切除双侧腹股沟前哨淋巴结共 4 枚',
          startDate: '2026-04-12', endDate: '2026-04-12', sessionCount: null, cycleCount: null,
          cumulativeNote: '病理 0/4 阴性，免除预防性扩大腹股沟淋巴结清扫，无下肢淋巴水肿', statusText: '已完成',
          org: '泌尿肿瘤外科一病区', note: '切口一期愈合'
        }
      ],
      labs: [
        { id: 'la-1', metricKey: 'SCC_AG', date: '2026-04-06', carePhase: '术前基线', value: 1.85, unit: 'ng/mL', refLow: 0, refHigh: 1.5, method: '化学发光法', org: '检验科', reportId: 'REP-A-LAB1' },
        { id: 'la-2', metricKey: 'SCC_AG', date: '2026-07-18', carePhase: '保器官术后随访', value: 0.92, unit: 'ng/mL', refLow: 0, refHigh: 1.5, method: '化学发光法', org: '检验科' },
        { id: 'la-3', metricKey: 'SCC_AG', date: '2026-10-22', carePhase: '保器官术后随访', value: 0.84, unit: 'ng/mL', refLow: 0, refHigh: 1.5, method: '化学发光法', org: '检验科' },
        { id: 'la-4', metricKey: 'INGUINAL_LN_SHORT', date: '2026-04-06', carePhase: '术前基线', value: 7.2, unit: 'mm', method: '高频腹股沟超声', org: '超声医学科' },
        { id: 'la-5', metricKey: 'INGUINAL_LN_SHORT', date: '2026-07-18', carePhase: '保器官术后随访', value: 6.4, unit: 'mm', method: '高频腹股沟超声', org: '超声医学科' },
        { id: 'la-6', metricKey: 'INGUINAL_LN_SHORT', date: '2026-10-22', carePhase: '保器官术后随访', value: 6.0, unit: 'mm', method: '高频腹股沟超声', org: '超声医学科' },
        { id: 'la-7', metricKey: 'LOWER_LIMB_CIRC_DIFF', date: '2026-05-05', carePhase: '保器官术后随访', value: 0.5, unit: 'cm', method: '软尺同点周径测量', org: '本人自录' },
        { id: 'la-8', metricKey: 'LOWER_LIMB_CIRC_DIFF', date: '2026-07-18', carePhase: '保器官术后随访', value: 0.3, unit: 'cm', method: '软尺同点周径测量', org: '本人自录' },
        { id: 'la-9', metricKey: 'LOWER_LIMB_CIRC_DIFF', date: '2026-10-22', carePhase: '保器官术后随访', value: 0.2, unit: 'cm', method: '软尺同点周径测量', org: '本人自录' },
        { id: 'la-10', metricKey: 'QMAX_URINE', date: '2026-05-15', carePhase: '保器官术后随访', value: 16.4, unit: 'mL/s', refLow: 15, refHigh: 35, method: '尿流率仪', org: '泌尿外科门诊' },
        { id: 'la-11', metricKey: 'QMAX_URINE', date: '2026-07-18', carePhase: '保器官术后随访', value: 18.2, unit: 'mL/s', refLow: 15, refHigh: 35, method: '尿流率仪', org: '泌尿外科门诊' },
        { id: 'la-12', metricKey: 'QMAX_URINE', date: '2026-10-22', carePhase: '保器官术后随访', value: 19.1, unit: 'mL/s', refLow: 15, refHigh: 35, method: '尿流率仪', org: '泌尿外科门诊' },
        { id: 'la-13', metricKey: 'EGFR_RENAL', date: '2026-04-06', carePhase: '术前基线', value: 92, unit: 'mL/min', refLow: 60, refHigh: 120, method: 'CKD-EPI估算', org: '检验科' },
        { id: 'la-14', metricKey: 'EGFR_RENAL', date: '2026-10-22', carePhase: '保器官术后随访', value: 94, unit: 'mL/min', refLow: 60, refHigh: 120, method: 'CKD-EPI估算', org: '检验科' },
        { id: 'la-15', metricKey: 'ANC', date: '2026-04-06', carePhase: '术前基线', value: 4.15, unit: '×10⁹/L', refLow: 1.8, refHigh: 6.3, method: '血细胞分析仪', org: '检验科' },
        { id: 'la-16', metricKey: 'ANC', date: '2026-10-22', carePhase: '保器官术后随访', value: 4.30, unit: '×10⁹/L', refLow: 1.8, refHigh: 6.3, method: '血细胞分析仪', org: '检验科' },
        { id: 'la-17', metricKey: 'HB', date: '2026-04-06', carePhase: '术前基线', value: 146, unit: 'g/L', refLow: 130, refHigh: 175, method: '血细胞分析仪', org: '检验科' },
        { id: 'la-18', metricKey: 'HB', date: '2026-10-22', carePhase: '保器官术后随访', value: 148, unit: 'g/L', refLow: 130, refHigh: 175, method: '血细胞分析仪', org: '检验科' },
        { id: 'la-19', metricKey: 'PENILE_WOUND_VOIDING', date: '2026-05-05', carePhase: '保器官术后随访', value: 2, unit: '级', method: '自评记录', org: '本人自录', note: '拔管后初期排尿偶有轻度分叉与刺痛' },
        { id: 'la-20', metricKey: 'PENILE_WOUND_VOIDING', date: '2026-07-18', carePhase: '保器官术后随访', value: 1, unit: '级', method: '自评记录', org: '本人自录', note: '植皮区基本平坦，排尿通畅' },
        { id: 'la-21', metricKey: 'PENILE_WOUND_VOIDING', date: '2026-10-22', carePhase: '保器官术后随访', value: 0, unit: '级', method: '自评记录', org: '本人自录', note: '创面完全愈合，无排尿疼痛' }
      ],
      woundVoidingLogs: [
        {
          id: 'wv-a1', loggedOn: '2026-05-05', symptomScore: 2, qmaxVal: 16.4,
          streamMeatusNote: '拔导尿管后尿线偶有轻度分叉，无尿道口狭窄感',
          woundDressingNote: '龟头植皮区边缘少量结痂，每日温生理盐水清洗并保持干燥',
          infectionAlertFlag: 0, note: '腹股沟前哨切口已拆线愈合'
        },
        {
          id: 'wv-a2', loggedOn: '2026-10-22', symptomScore: 0, qmaxVal: 19.1,
          streamMeatusNote: '尿线集中有力，无滴沥或排尿痛',
          woundDressingNote: '局部皮肤柔软，无红斑硬结或溃疡',
          infectionAlertFlag: 0, note: '每 3 个月门诊体格检查'
        }
      ],
      lymphedemaLogs: [
        {
          id: 'ly-a1', loggedOn: '2026-10-22', circDiffCm: 0.2,
          thighCalfDetail: '髌上 15cm 左 46.2cm / 右 46.0cm；髌下 10cm 左 35.1cm / 右 35.0cm',
          compressionNote: 'DSLNB 术后未发生明显淋巴水肿，日常穿宽松棉质衣物并坚持步行锻炼',
          cellulitisFlag: 0, org: '本人自录', note: '双下肢对称无胀感'
        }
      ],
      tipChemoSafetyLogs: [],
      rehabCareLogs: [
        {
          id: 'rc-a1', loggedOn: '2026-10-25',
          voidingPostureNote: '站立排尿正常，外出无需额外辅助',
          hygieneCareNote: '每日温水轻柔清洗并擦干，穿纯棉透气内裤减少摩擦',
          activityNote: '每周快走 4 次、每次 40 分钟，避免骑硬座自行车长时间压迫会阴',
          partnerSupportNote: '已与配偶共同听取主诊医生术后康复宣教，心理过渡平稳',
          note: '体能与日常生活完全恢复'
        }
      ],
      meds: [
        { id: 'med-a1', name: '无长期肿瘤药物（术后规范随访）', schedule: '每 3 个月复查腹股沟超声与 SCC-Ag', since: '2026-04-20', note: '按医嘱定期门诊复查' }
      ],
      visitPrep: [
        { id: 'vp-a1', itemKind: 'question', content: '术后 6 个月腹股沟超声最大短径 6.0mm、SCC-Ag 0.84 ng/mL，下一次复查是否继续 3 个月后行高频超声？', sourceRef: '腹股沟超声趋势', selectedForExport: true, addedOn: '2026-11-18' },
        { id: 'vp-a2', itemKind: 'question', content: '最大尿流率 Qmax 恢复至 19.1 mL/s，是否还需要常规做尿道口扩张或尿流率复测？', sourceRef: '排尿功能随访', selectedForExport: true, addedOn: '2026-11-18' }
      ],
      feelings: [
        {
          id: 'feel-a1', kind: 'body_image', notedOn: '2026-06-10',
          topic: '术后体像适应与私密顾虑（仅自己可见）',
          body: '虽然医生说保器官手术已经非常成功，但刚开始换药看到植皮痕迹还是很有心理压力，也不好意思向亲友提起这个病，记在这里提醒自己慢慢接纳。',
          author: '本人', private: true
        }
      ],
      reports: [
        {
          id: 'REP-A-PATH', title: '部分龟头切除及双侧 DSLNB 病理与 HPV/p16 报告', kind: '病理与HPV/p16分型',
          reportedOn: '2026-04-20', sourceState: '原件已登记',
          keyFinding: '阴茎鳞状细胞癌 pT1b pN0(sn) cM0，HPV16(+)/p16(+)，切缘阴性（6mm），双侧前哨淋巴结 0/4 阴性。',
          fullText: '【病理原话摘录】送检龟头肿物见中分化鳞状细胞癌，浸润深度 3.8mm，可见脉管癌栓（LVI+），未见神经侵犯（PNI-），各手术切缘均阴性（最近距肿瘤 6mm）；PCR 检出 HPV16 阳性，IHC 示 p16 弥漫强阳性；双侧腹股沟前哨淋巴结（左 0/2、右 0/2）未见转移。'
        },
        {
          id: 'REP-A-US3', title: '2026-10-22 双侧腹股沟高频超声随访报告', kind: '腹股沟盆腔影像与DSLNB',
          reportedOn: '2026-10-22', sourceState: '原件已登记',
          keyFinding: '双侧腹股沟淋巴结最大短径 6.0mm，皮髓质分界清晰，未见复发或积液。',
          fullText: '【影像原话摘录】双侧腹股沟区术区皮下结构清晰，未见包裹性淋巴囊肿，双侧可见反应性淋巴结，最大约 12×6.0mm，皮髓质分界清，CDFI 未见异常血流信号。'
        }
      ],
      docs: [
        { id: 'doc-a1', name: '肿瘤医院_阴茎癌病理与HPV16分型_2026-04-20.pdf', docType: '病理原件', docDate: '2026-04-20', state: '已核对' },
        { id: 'doc-a2', name: '双侧腹股沟高频超声_2026-10-22.pdf', docType: '影像报告', docDate: '2026-10-22', state: '已核对' }
      ],
      hospitals: [
        { id: 'h-a1', name: '复旦大学附属肿瘤医院（模拟）', dept: '泌尿肿瘤外科', contact: '复诊带齐历次腹股沟超声与病理切片会诊报告', ver: 1 }
      ],
      savedTrials: ['NCT05112345']
    },
    {
      id: 'profile-b',
      name: '周建国（模拟档案 B）',
      ageYears: 62,
      tag: 'pT2N2M0 · 新辅助 TIP ×4 + 部分阴茎切除 + 腹股沟/盆腔清扫 + 辅助放免随访',
      headline: 'pT2N2M0 双侧腹股沟淋巴结转移，已完成新辅助 TIP 化疗 4 周期（淋巴结显著退缩）+ 部分阴茎切除与双侧腹股沟/盆腔淋巴结清扫，现处辅助放疗联合免疫维持随访期；重点追踪左下肢淋巴水肿周径差与 eGFR/ANC/Hb 恢复。',
      anchorDate: '2026-02-10',
      anchorLabel: '新辅助 TIP 化疗第 1 周期起点',
      actionPlan: '【病历原话】阴茎鳞状细胞癌 ypT2 ypN2 M0（左侧腹股沟清扫 2/11 枚阳性、右侧 1/9 枚阳性，盆腔 0/8 阴性），新辅助 TIP 4 周期后完成部分阴茎切除及双侧腹股沟/盆腔淋巴结清扫，已完成腹股沟区辅助放疗 50Gy/25f，继续免疫维持并规律穿戴二级医用弹力袜控制左下肢淋巴水肿，每周期前复查 eGFR、ANC、Hb 及 SCC-Ag。',
      isDemo: true,
      pathology: {
        specimenDate: '2026-06-18',
        tumorSite: '阴茎远端龟头累及尿道海绵体',
        histologyText: '阴茎普通型角化性鳞状细胞癌（中-低分化 G2–G3），新辅助化疗后见明显退缩纤维化反应；浸润尿道海绵体（ypT2）。',
        tnmStageText: '【病历原话照录】AJCC 第 8 版 ypT2 ypN2 cM0（双侧腹股沟淋巴结多枚转移，无包膜外侵犯，双侧盆腔淋巴结 0/8 阴性）；工作台仅照录不推算。',
        subtypeLabel: 'pT2N2M0 · 新辅助 TIP ×4 + 清扫 + 辅助放免',
        hpvP16StatusText: 'HPV DNA 阴性；p16 阴性（非 HPV 相关型）',
        invasionDepthLviText: '浸润尿道海绵体，伴局灶神经周围侵犯（PNI+），化疗后残余瘤床退缩约 65%',
        marginStatusText: '部分阴茎切除残端切缘阴性（距肿瘤 8mm）',
        sentinelNodeText: '双侧腹股沟清扫（左 2/11+，右 1/9+，ENE-）；双侧盆腔淋巴结清扫（0/8 阴性）',
        pathologyOrg: '中山大学肿瘤防治中心病理科（模拟）',
        reportRef: 'REP-B-PATH'
      },
      inguinalNodalAssessments: [
        {
          id: 'ln-b1', assessedOn: '2026-02-02', timepointLabel: 'preop_baseline',
          imagingModality: '盆腹腔增强 CT + 穿刺活检', maxShortAxisMm: 26.5,
          lateralityText: '双侧腹股沟（左侧为主）',
          eneNodalNote: '左侧腹股沟见融合肿大淋巴结短径 26.5mm，右侧最大短径 18.0mm，细针穿刺证实鳞癌转移',
          pelvicNodeNote: '双侧髂外血管旁未见明确肿大淋巴结',
          scanOrg: '放射影像科', note: 'MDT 讨论决定先行新辅助 TIP 4 周期'
        },
        {
          id: 'ln-b2', assessedOn: '2026-05-12', timepointLabel: 'post_tip_c4',
          imagingModality: '盆腹腔增强 CT', maxShortAxisMm: 12.0,
          lateralityText: '双侧腹股沟',
          eneNodalNote: '新辅助 TIP 4 周期后双侧腹股沟淋巴结明显缩小（最大短径由 26.5mm 降至 12.0mm），界限较前清晰',
          pelvicNodeNote: '盆腔淋巴结未见增大',
          scanOrg: '放射影像科', note: '评估具备手术清扫条件'
        },
        {
          id: 'ln-b3', assessedOn: '2026-10-28', timepointLabel: 'followup',
          imagingModality: '腹股沟超声 + 盆腹腔增强 CT', maxShortAxisMm: 7.5,
          lateralityText: '双侧腹股沟术后改变',
          eneNodalNote: '双侧腹股沟及盆腔清扫术后改变，未见新发肿大淋巴结（残余反应性结节 7.5mm），左侧皮下轻度淋巴水肿影',
          pelvicNodeNote: '双侧盆腔未见复发征象',
          scanOrg: '放射影像科', note: '辅助放疗后 2 个月复查平稳'
        }
      ],
      treatments: [
        {
          id: 'tr-b1', courseKind: 'tip_neoadj', title: '新辅助 TIP 化疗 ×4 周期',
          regimenText: '紫杉醇 175mg/m² d1 + 异环磷酰胺 1200mg/m² d1-3（美司钠护膀胱）+ 顺铂 25mg/m² d1-3，每 21 天一周期，共 4 周期',
          startDate: '2026-02-10', endDate: '2026-05-04', sessionCount: null, cycleCount: 4,
          cumulativeNote: '第 3 周期后 ANC 最低降至 1.35×10⁹/L，予聚乙二醇化 G-CSF 预防支持；充分水化 eGFR 保持 ≥70 mL/min',
          statusText: '已完成', org: '泌尿肿瘤内科', note: '影像评估明显退缩'
        },
        {
          id: 'tr-b2', courseKind: 'ilnd_plnd', title: '部分阴茎切除 + 腹股沟/盆腔淋巴结清扫',
          regimenText: '部分阴茎切除术 + 双侧腹股沟淋巴结清扫 + 双侧盆腔淋巴结清扫（同期保留大隐静脉）',
          startDate: '2026-06-08', endDate: '2026-06-22', sessionCount: null, cycleCount: null,
          cumulativeNote: '腹股沟切口留置负压引流 14 天后拔除，切缘阴性（8mm），术后左侧轻中度下肢淋巴水肿',
          statusText: '已完成', org: '泌尿肿瘤外科', note: '切口无皮瓣坏死'
        },
        {
          id: 'tr-b3', courseKind: 'adj_rt_io', title: '辅助腹股沟区放疗 + 免疫维持随访',
          regimenText: '双侧腹股沟高危区 IMRT 50Gy/25f（2026-07-20 至 2026-08-25），后续 PD-1 免疫维持随访',
          startDate: '2026-07-20', endDate: null, sessionCount: 25, cycleCount: 4,
          cumulativeNote: '放疗区皮肤 1 级色素沉着已消退；目前免疫维持耐受平稳', statusText: '进行中',
          org: '放疗科 / 泌尿肿瘤内科', note: '规律穿戴二级医用弹力袜'
        }
      ],
      labs: [
        { id: 'lb-1', metricKey: 'SCC_AG', date: '2026-02-02', carePhase: '术前基线', value: 6.40, unit: 'ng/mL', refLow: 0, refHigh: 1.5, method: '化学发光法', org: '检验科', reportId: 'REP-B-LAB1' },
        { id: 'lb-2', metricKey: 'SCC_AG', date: '2026-05-12', carePhase: '新辅助TIP期', value: 2.15, unit: 'ng/mL', refLow: 0, refHigh: 1.5, method: '化学发光法', org: '检验科' },
        { id: 'lb-3', metricKey: 'SCC_AG', date: '2026-07-10', carePhase: '清扫术后恢复期', value: 1.18, unit: 'ng/mL', refLow: 0, refHigh: 1.5, method: '化学发光法', org: '检验科' },
        { id: 'lb-4', metricKey: 'SCC_AG', date: '2026-10-28', carePhase: '辅助放免随访期', value: 0.96, unit: 'ng/mL', refLow: 0, refHigh: 1.5, method: '化学发光法', org: '检验科' },
        { id: 'lb-5', metricKey: 'INGUINAL_LN_SHORT', date: '2026-02-02', carePhase: '术前基线', value: 26.5, unit: 'mm', method: '盆腹腔增强CT', org: '放射影像科' },
        { id: 'lb-6', metricKey: 'INGUINAL_LN_SHORT', date: '2026-05-12', carePhase: '新辅助TIP期', value: 12.0, unit: 'mm', method: '盆腹腔增强CT', org: '放射影像科' },
        { id: 'lb-7', metricKey: 'INGUINAL_LN_SHORT', date: '2026-10-28', carePhase: '辅助放免随访期', value: 7.5, unit: 'mm', method: '盆腹腔增强CT', org: '放射影像科' },
        { id: 'lb-8', metricKey: 'LOWER_LIMB_CIRC_DIFF', date: '2026-06-28', carePhase: '清扫术后恢复期', value: 3.4, unit: 'cm', method: '软尺同点周径测量', org: '康复专科门诊', note: '清扫术后早期左下肢肿胀明显，开始二级弹力袜' },
        { id: 'lb-9', metricKey: 'LOWER_LIMB_CIRC_DIFF', date: '2026-08-30', carePhase: '辅助放免随访期', value: 2.6, unit: 'cm', method: '软尺同点周径测量', org: '本人自录' },
        { id: 'lb-10', metricKey: 'LOWER_LIMB_CIRC_DIFF', date: '2026-11-15', carePhase: '辅助放免随访期', value: 1.9, unit: 'cm', method: '软尺同点周径测量', org: '本人自录', note: '坚持弹力袜与抬高后持续回落' },
        { id: 'lb-11', metricKey: 'QMAX_URINE', date: '2026-07-10', carePhase: '清扫术后恢复期', value: 14.2, unit: 'mL/s', refLow: 15, refHigh: 35, method: '尿流率仪', org: '泌尿外科门诊' },
        { id: 'lb-12', metricKey: 'QMAX_URINE', date: '2026-10-28', carePhase: '辅助放免随访期', value: 16.8, unit: 'mL/s', refLow: 15, refHigh: 35, method: '尿流率仪', org: '泌尿外科门诊' },
        { id: 'lb-13', metricKey: 'EGFR_RENAL', date: '2026-02-02', carePhase: '术前基线', value: 86, unit: 'mL/min', refLow: 60, refHigh: 120, method: 'CKD-EPI估算', org: '检验科' },
        { id: 'lb-14', metricKey: 'EGFR_RENAL', date: '2026-04-28', carePhase: '新辅助TIP期', value: 71, unit: 'mL/min', refLow: 60, refHigh: 120, method: 'CKD-EPI估算', org: '检验科', note: '顺铂 4 周期后轻度波动，充分水化后平稳' },
        { id: 'lb-15', metricKey: 'EGFR_RENAL', date: '2026-11-12', carePhase: '辅助放免随访期', value: 78, unit: 'mL/min', refLow: 60, refHigh: 120, method: 'CKD-EPI估算', org: '检验科' },
        { id: 'lb-16', metricKey: 'ANC', date: '2026-02-02', carePhase: '术前基线', value: 4.50, unit: '×10⁹/L', refLow: 1.8, refHigh: 6.3, method: '血细胞分析仪', org: '检验科' },
        { id: 'lb-17', metricKey: 'ANC', date: '2026-04-10', carePhase: '新辅助TIP期', value: 1.35, unit: '×10⁹/L', refLow: 1.8, refHigh: 6.3, method: '血细胞分析仪', org: '检验科', note: '第 3 周期低谷，升白支持后恢复' },
        { id: 'lb-18', metricKey: 'ANC', date: '2026-11-12', carePhase: '辅助放免随访期', value: 3.62, unit: '×10⁹/L', refLow: 1.8, refHigh: 6.3, method: '血细胞分析仪', org: '检验科' },
        { id: 'lb-19', metricKey: 'HB', date: '2026-02-02', carePhase: '术前基线', value: 138, unit: 'g/L', refLow: 130, refHigh: 175, method: '血细胞分析仪', org: '检验科' },
        { id: 'lb-20', metricKey: 'HB', date: '2026-05-12', carePhase: '新辅助TIP期', value: 108, unit: 'g/L', refLow: 130, refHigh: 175, method: '血细胞分析仪', org: '检验科' },
        { id: 'lb-21', metricKey: 'HB', date: '2026-11-12', carePhase: '辅助放免随访期', value: 126, unit: 'g/L', refLow: 130, refHigh: 175, method: '血细胞分析仪', org: '检验科' },
        { id: 'lb-22', metricKey: 'PENILE_WOUND_VOIDING', date: '2026-07-05', carePhase: '清扫术后恢复期', value: 2, unit: '级', method: '自评记录', org: '本人自录', note: '术后坐姿排尿适应中，腹股沟切口偶有牵拉感' },
        { id: 'lb-23', metricKey: 'PENILE_WOUND_VOIDING', date: '2026-09-10', carePhase: '辅助放免随访期', value: 1, unit: '级', method: '自评记录', org: '本人自录', note: '放疗区轻微发红已逐步消退' },
        { id: 'lb-24', metricKey: 'PENILE_WOUND_VOIDING', date: '2026-11-15', carePhase: '辅助放免随访期', value: 1, unit: '级', method: '自评记录', org: '本人自录', note: '创面干燥无渗液，排尿顺畅' }
      ],
      woundVoidingLogs: [
        {
          id: 'wv-b1', loggedOn: '2026-07-10', symptomScore: 2, qmaxVal: 14.2,
          streamMeatusNote: '部分切除术后采用坐姿排尿避免溅洒，尿道口轻微水肿感',
          woundDressingNote: '双侧腹股沟切口愈合完整，无淋巴瘘或裂开',
          infectionAlertFlag: 0, note: '排尿后温水拭干'
        },
        {
          id: 'wv-b2', loggedOn: '2026-11-15', symptomScore: 1, qmaxVal: 16.8,
          streamMeatusNote: '排尿通畅无梗阻，尿线较 7 月明显改善',
          woundDressingNote: '放疗区皮肤完整干燥，日常涂抹无刺激保湿乳',
          infectionAlertFlag: 0, note: '平稳'
        }
      ],
      lymphedemaLogs: [
        {
          id: 'ly-b1', loggedOn: '2026-06-28', circDiffCm: 3.4,
          thighCalfDetail: '髌上 15cm 左 51.4cm / 右 48.0cm；髌下 10cm 左 38.2cm / 右 35.6cm',
          compressionNote: '康复科定制二级（23-32mmHg）医用弹力袜，白天穿戴 10 小时，睡前垫高下肢 15°',
          cellulitisFlag: 0, org: '淋巴水肿康复门诊', note: '嘱严格防蚊虫叮咬与脚气破皮'
        },
        {
          id: 'ly-b2', loggedOn: '2026-11-15', circDiffCm: 1.9,
          thighCalfDetail: '髌上 15cm 左 49.9cm / 右 48.0cm；髌下 10cm 左 36.8cm / 右 35.5cm',
          compressionNote: '每日坚持穿戴二级弹力袜与踝泵训练，晚间脚踝沉重感显著减轻',
          cellulitisFlag: 0, org: '本人自录', note: '皮肤无红肿热痛'
        }
      ],
      tipChemoSafetyLogs: [
        {
          id: 'ts-b1', assessedOn: '2026-04-10', regimenDrugText: '新辅助 TIP 第 3 周期（紫杉醇+异环磷酰胺+顺铂）',
          egfrVal: 74, ancVal: 1.35, hbVal: 112, feverRenalFlag: 0,
          doseHoldNote: 'ANC 轻度低于 1.5，无发热；医生予长效升白针支持并按期完成第 4 周期',
          org: '泌尿肿瘤内科', note: '每次顺铂前后充分水化并记录尿量'
        },
        {
          id: 'ts-b2', assessedOn: '2026-11-12', regimenDrugText: '辅助免疫维持第 4 周期前复查',
          egfrVal: 78, ancVal: 3.62, hbVal: 126, feverRenalFlag: 0,
          doseHoldNote: '肾功与血象恢复良好，甲功及皮质醇亦在参考区间内，按计划维持随访',
          org: '泌尿肿瘤内科', note: '耐受平稳'
        }
      ],
      rehabCareLogs: [
        {
          id: 'rc-b1', loggedOn: '2026-11-10',
          voidingPostureNote: '已适应坐姿排尿，外出随身携带独立包装湿巾与便携纸袋',
          hygieneCareNote: '每日检查左下肢足趾缝与小腿皮肤，及时涂抹保湿霜防干裂感染',
          activityNote: '每日晨晚踝泵练习各 10 分钟 + 散步 30 分钟，避免热水泡脚与久站',
          partnerSupportNote: '老伴协助早晚测量下肢周径并帮忙穿脱弹力袜',
          note: '家庭照护配合默契'
        }
      ],
      meds: [
        { id: 'med-b1', name: 'PD-1 免疫维持方案（按医嘱每 3 周）', schedule: '门诊静脉输注，输注前核对血常规/肝肾功/甲功', since: '2026-09-01', note: '留意皮疹、腹泻与干咳等免疫相关反应' },
        { id: 'med-b2', name: '二级医用梯度压力弹力袜（左下肢）', schedule: '晨起穿戴、睡前脱下，每 6 个月评估更换压力', since: '2026-06-28', note: '切忌卷边勒伤皮肤' }
      ],
      visitPrep: [
        { id: 'vp-b1', itemKind: 'question', content: '左下肢周径差已从 3.4cm 降至 1.9cm，二级弹力袜半年后是否需要重新量体更换？', sourceRef: '下肢淋巴水肿周径日志', selectedForExport: true, addedOn: '2026-11-18' },
        { id: 'vp-b2', itemKind: 'question', content: 'eGFR 维持在 78 mL/min、SCC-Ag 0.96 ng/mL，下一次盆腹腔增强 CT 复查时间定在几月？', sourceRef: '影像与肾功随访', selectedForExport: true, addedOn: '2026-11-18' }
      ],
      feelings: [
        {
          id: 'feel-b1', kind: 'intimacy', notedOn: '2026-08-15',
          topic: '清扫与放疗期间的疲惫和顾虑（仅自己可见）',
          body: '那段时间一边腿肿一边跑放疗，夜里经常担心拖累老伴，也不敢跟儿子多说细节。现在腿慢慢消肿了，希望能一步一步稳住。',
          author: '本人', private: true
        }
      ],
      reports: [
        {
          id: 'REP-B-PATH', title: '部分阴茎切除及双侧腹股沟/盆腔淋巴结清扫病理报告', kind: '病理与HPV/p16分型',
          reportedOn: '2026-06-18', sourceState: '原件已登记',
          keyFinding: 'ypT2 ypN2 cM0，HPV/p16 阴性，切缘阴性（8mm），腹股沟左 2/11+、右 1/9+，盆腔 0/8 阴性。',
          fullText: '【病理原话摘录】新辅助 TIP 4 周期后部分阴茎切除标本见中-低分化鳞状细胞癌，伴显著治疗后纤维化反应，浸润尿道海绵体，残端切缘阴性（8mm）；双侧腹股沟清扫见左侧 2/11 枚、右侧 1/9 枚淋巴结转移，未见包膜外侵犯（ENE-）；双侧盆腔淋巴结 0/8 阴性。'
        },
        {
          id: 'REP-B-CT3', title: '2026-10-28 盆腹腔增强 CT 与腹股沟随访报告', kind: '腹股沟盆腔影像与DSLNB',
          reportedOn: '2026-10-28', sourceState: '原件已登记',
          keyFinding: '双侧腹股沟及盆腔清扫术后未见复发征象，SCC-Ag 0.96 ng/mL。',
          fullText: '【影像原话摘录】阴茎部分切除及双侧腹股沟、盆腔淋巴结清扫术后改变，腹股沟区未见新发肿大及异常强化淋巴结，盆腔及腹膜后无肿大淋巴结，左侧股部皮下轻度水肿。'
        }
      ],
      docs: [
        { id: 'doc-b1', name: '中肿_新辅助TIP与清扫术后病理_2026-06-18.pdf', docType: '病理原件', docDate: '2026-06-18', state: '已核对' },
        { id: 'doc-b2', name: '盆腹腔增强CT随访_2026-10-28.pdf', docType: '影像报告', docDate: '2026-10-28', state: '已核对' }
      ],
      hospitals: [
        { id: 'h-b1', name: '中山大学肿瘤防治中心（模拟）', dept: '泌尿外科 / 放疗科 / 淋巴水肿康复门诊', contact: '复诊携带弹力袜与历次增强 CT 报告', ver: 1 }
      ],
      savedTrials: ['NCT04475016', 'NCT06104618']
    }
  ]

  global.DEMO_DATA = {
    TODAY: '2026-11-25',
    METRIC_GROUPS: METRIC_GROUPS,
    METRIC_DEFS: METRIC_DEFS,
    TRIAL_SNAPSHOT_META: TRIAL_SNAPSHOT_META,
    TRIAL_SAMPLES: TRIAL_SAMPLES,
    profiles: profiles
  }
})(typeof window !== 'undefined' ? window : globalThis)
