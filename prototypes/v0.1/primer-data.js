/* 36 号 · 疾病概要（阴茎癌 Penile Cancer · 小茎宝 PeniPal · NCCN #38）
 * 四段固定顺序：definition → evidence → landscape → trend
 * 仅陈述公开指南与实采事实，不作诊断或个体推荐。 */
window.DISEASE_PRIMER = {
  disease: '阴茎癌（Penile Cancer · ICD-10: C60）',
  name: '阴茎癌',
  en: 'Penile Cancer · NCCN #38',
  brand: '小茎宝 PeniPal',
  updated: '2026-11-25',
  disclaimer: '本概要基于公开医学指南与本地整理资料撰写（当前 0 患者访谈 · 0 临床审核），仅供背景认知与复诊沟通准备，不构成诊断或个体化治疗选择。',
  sections: [
    {
      id: 'definition',
      title: '1. 定义',
      intro: '阴茎癌是指原发于阴茎龟头、冠状沟、包皮内板或阴茎体的恶性肿瘤，病理类型中 95% 以上为鳞状细胞癌（PSCC），在临床病理分类上常按是否与高危型人乳头瘤病毒（HPV，尤其是 HPV16）及 p16 过表达相关分为 HPV 相关型与非 HPV 相关型。',
      points: [
        '病理分期与切缘原话照录：现代阴茎癌病理报告通常记录原发灶浸润深度（AJCC pT 分期）、组织学分级、脉管癌栓（LVI）、神经周围侵犯（PNI）、HPV/p16 状态以及手术切缘距离；本工作台仅原话照录病历内容，绝不自动推算分期。',
        '腹股沟与盆腔淋巴结评估是随访核心：阴茎癌最常见的区域转移路径为双侧腹股沟淋巴结，其次为盆腔淋巴结；临床可触及肿大淋巴结或中高危原发灶常涉及高频超声、动态前哨淋巴结活检（DSLNB）或腹股沟/盆腔淋巴结清扫后的长期追踪。',
        '功能保留与生活质量照护：排尿通畅度（尿流率 Qmax、尿道口狭窄观察）、创面愈合、淋巴结清扫后的下肢淋巴水肿周径监测及私密体像心理适应，均需在长期随访中持续关注。'
      ],
      sources: [
        {
          org: 'NCCN Clinical Practice Guidelines in Oncology',
          doc: 'Penile Cancer (NCCN #38)',
          version: '公开指南条目',
          entry: true,
          url: 'https://www.nccn.org/guidelines/guidelines-detail?category=1&id=1456',
          note: '官方入口（需注册访问原件）'
        },
        {
          org: 'National Cancer Institute (NCI)',
          doc: 'Penile Cancer Treatment (PDQ) — Patient Version',
          version: '2025–2026 公开科普',
          original: false,
          secondaryUrl: 'https://www.cancer.gov/types/penile',
          note: 'NCI 阴茎癌患者科普与分期概念入口'
        }
      ]
    },
    {
      id: 'evidence',
      title: '2. 医学资料规范和指南情况',
      intro: '本工作台仅对照公开权威指南整理客观字段结构，明确标注来源与原件取得状态，所有病理解读、淋巴结影像判断与治疗方案均归泌尿肿瘤外科及多学科团队主诊医生。',
      table: {
        head: ['机构', '文件', '版本 / 年份', '原件状态', '本台的用途'],
        rows: [
          ['NCCN', 'Penile Cancer Guidelines (#38)', '公开条目', { url: 'https://www.nccn.org/guidelines/guidelines-detail?category=1&id=1456', kind: 'hub', text: '官方入口（需自行注册）↗', note: 'NCCN 临床版需在官网注册登录后阅读，本台未随包分发原件' }, '对齐原发灶保器官手术、DSLNB、新辅助 TIP 化疗、腹股沟/盆腔淋巴结清扫与随访节奏'],
          ['EAU-ASCO', 'Collaborative Guidelines on Penile Cancer', '2023–2025 联合更新', { url: 'https://uroweb.org/guidelines/penile-cancer', kind: 'hub', text: '官方指南入口 ↗', note: '欧洲泌尿外科学会与 ASCO 联合指南公开目录页' }, '核对 HPV/p16 病理分型字段、腹股沟淋巴结短径测量与下肢淋巴水肿随访口径'],
          ['NCI CTCAE', 'Common Terminology Criteria for Adverse Events', 'v5.0', { url: 'https://ctep.cancer.gov/protocoldevelopment/electronic_applications/docs/CTCAE_v5_Quick_Reference_5x7.pdf', kind: 'pdf', text: '官方 PDF 原件 ↗' }, '肢体淋巴水肿、顺铂相关急性肾损伤（eGFR 下降）、中性粒细胞减少与贫血不良反应对照'],
          ['ClinicalTrials.gov', 'API v2 离线快照', '2026-11-25', { url: 'https://clinicaltrials.gov/search?cond=Penile%20Cancer', kind: 'hub', text: '官方检索入口 ↗', note: '官方检索入口，本台仅保存离线快照供粗筛对账' }, '展示研究三要素与粗筛符合度（登记状态未核实）']
        ]
      },
      sources: [
        {
          org: 'NCCN',
          doc: 'Penile Cancer Guidelines (#38)',
          version: '官方入口',
          entry: true,
          url: 'https://www.nccn.org/guidelines/guidelines-detail?category=1&id=1456',
          note: 'NCCN 官网目录入口（需注册）'
        },
        {
          org: 'NCI CTCAE',
          doc: 'CTCAE v5.0 Quick Reference',
          version: 'v5.0',
          original: true,
          kind: 'pdf',
          url: 'https://ctep.cancer.gov/protocoldevelopment/electronic_applications/docs/CTCAE_v5_Quick_Reference_5x7.pdf',
          note: '公开 PDF 原件'
        }
      ]
    },
    {
      id: 'landscape',
      title: '3. 目前治疗全景概要',
      ordering: {
        mode: 'source-order',
        sourceUrl: 'https://www.cancer.gov/types/penile',
        rationale: '严格按照 NCCN #38 与 NCI 公开分类，依次呈现保器官局部手术、部分/全阴茎切除、腹股沟前哨活检（DSLNB）与清扫、新辅助/系统化疗（TIP 等）以及放疗/免疫治疗，不作个体排序推荐。'
      },
      intro: '阴茎癌强调原发灶控制与区域淋巴结分期处理并重：早期病灶重视在肿瘤学安全前提下保留器官与排尿功能，淋巴结阳性病例常采取多学科综合管理。',
      points: [
        '原发灶手术与保器官策略：早期浅表或局限龟头病灶可由医生评估激光、局部切除、龟头表面置换或部分龟头切除等保器官术式；浸润较深者涉及部分或全阴茎切除与尿道造口重建。',
        '腹股沟与盆腔淋巴结管理：临床淋巴结阴性但中高危原发灶常采用双侧动态前哨淋巴结活检（DSLNB）或改良腹股沟淋巴结清扫；体积较大或多发固定腹股沟淋巴结转移常在多学科讨论下采用新辅助 TIP 化疗（紫杉醇 + 异环磷酰胺 + 顺铂）后行腹股沟/盆腔淋巴结清扫，高危病理特征者可能联合辅助放疗或免疫治疗。',
        '4 组 8 项核心监测：肿瘤标志与腹股沟淋巴结（SCC_AG、INGUINAL_LN_SHORT）、下肢水肿与排尿功能（LOWER_LIMB_CIRC_DIFF、QMAX_URINE）、顺铂/TIP 肾功与骨髓安全（EGFR_RENAL、ANC）及血红蛋白与创面排尿自评（HB、PENILE_WOUND_VOIDING 离散节点）。',
        '以上仅为公开指南中的常见治疗路径与监测框架，不代表任何一项适合你；具体术式、化疗水化与放免随访计划需要问你的医生。'
      ],
      sources: [
        {
          org: 'National Cancer Institute (NCI)',
          doc: 'Penile Cancer Treatment (PDQ)',
          version: '2025–2026',
          original: false,
          url: 'https://www.cancer.gov/types/penile',
          secondaryUrl: 'https://www.cancer.gov/types/penile',
          note: '手术、淋巴结管理、化疗与放疗循证科普'
        }
      ]
    },
    {
      id: 'trend',
      title: '4. 发展趋势',
      intro: '近年公开指南与临床研究登记记录了多项已发生的变化，包括 2023 年 EAU-ASCO 首次联合发布阴茎癌指南、HPV/p16 分子分层纳入病理报告常规，以及多项针对局部晚期或转移性阴茎鳞癌的免疫检查点抑制剂与抗体偶联药物（ADC）II 期临床研究完成登记。',
      points: [
        '微创与前哨活检普及：腹腔镜/机器人辅助视频内镜腹股沟淋巴结清扫（VEIL）及动态前哨淋巴结活检（DSLNB）已在多中心队列中记录为降低皮瓣坏死与下肢淋巴水肿并发症的已发表术式。',
        '系统治疗与生物标志物研究：ClinicalTrials.gov 公开登记库已收录多项 PD-1/PD-L1 抑制剂联合铂类化疗、EGFR 靶向及 Nectin-4/Trop-2 ADC 在阴茎鳞癌中的 II 期研究记录。',
        '本台临床试验检索采用「研究目的 / 给药方式 / 用药方案与关键入排」三要素展示，并严格执行健康人群/预防性疫苗红线排除（直接判定「硬性条件不满足」pct: 0）。'
      ],
      sources: [
        {
          org: 'ClinicalTrials.gov',
          doc: 'Penile Cancer / Penile Squamous Cell Carcinoma Studies Snapshot',
          version: 'API v2',
          entry: true,
          url: 'https://clinicaltrials.gov/search?cond=Penile%20Cancer',
          note: '公开试验检索入口，具体入组资格以研究中心现场核实为准'
        }
      ]
    }
  ]
};
