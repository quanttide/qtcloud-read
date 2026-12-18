export interface Chapter {
  id: number
  short: string
  name: string
  color: string
  intro: string
}

export interface Term {
  id: string
  ch: number
  no: number
  cn: string
  en: string
}

/* 《国际贸易理论与实务（双语）》核心词汇表：11 章 / 197 个词条 */
export const CHAPTERS: Chapter[] = [
  {
    "id": 1,
    "short": "基本概念",
    "name": "基本概念与分类",
    "color": "#2563eb",
    "intro": "国际贸易的基本概念：贸易规模、贸易差额、依存度与贸易方式分类。"
  },
  {
    "id": 2,
    "short": "理论与政策",
    "name": "贸易政策与理论演变",
    "color": "#7c3aed",
    "intro": "贸易理论与政策演变：绝对优势、比较优势、重商主义、管理贸易与保护贸易。"
  },
  {
    "id": 3,
    "short": "关税措施",
    "name": "关税措施",
    "color": "#c2410c",
    "intro": "关税种类、税率、计征方式，以及海关、关境等相关制度。"
  },
  {
    "id": 4,
    "short": "非关税壁垒",
    "name": "非关税壁垒",
    "color": "#0d9488",
    "intro": "配额、许可证、技术壁垒、绿色壁垒等关税以外限制进口的措施。"
  },
  {
    "id": 5,
    "short": "鼓励出口",
    "name": "鼓励出口与出口管制",
    "color": "#be123c",
    "intro": "出口信贷、出口补贴、倾销类型与出口管制措施。"
  },
  {
    "id": 6,
    "short": "资本移动",
    "name": "国际资本移动",
    "color": "#4338ca",
    "intro": "直接投资、间接投资、跨国并购、合资与独资等国际资本流动形式。"
  },
  {
    "id": 7,
    "short": "跨国公司",
    "name": "跨国公司",
    "color": "#a16207",
    "intro": "跨国公司全球战略、全球供应链、组织形式与技术转让。"
  },
  {
    "id": 8,
    "short": "服务贸易",
    "name": "国际服务贸易",
    "color": "#0e7490",
    "intro": "GATS 四种服务提供模式及相关概念（商业存在、境外消费等）。"
  },
  {
    "id": 9,
    "short": "区域一体化",
    "name": "区域经济一体化",
    "color": "#4d7c0f",
    "intro": "区域经济一体化的形式、贸易效应与原产地规则。"
  },
  {
    "id": 10,
    "short": "WTO与中国",
    "name": "世界贸易组织与中国",
    "color": "#6d28d9",
    "intro": "GATT/WTO 基本原则、争端解决机制与主要条款。"
  },
  {
    "id": 11,
    "short": "贸易术语",
    "name": "国际贸易术语与惯例",
    "color": "#b91c1c",
    "intro": "Incoterms 国际贸易术语、交货方式与装运/到达合同。"
  }
]

/* 每章词条：[中文, English]，顺序与原表序号一致 */
export const RAW: Record<number, [string, string][]> = {
  "1": [
    [
      "国际贸易",
      "International Trade"
    ],
    [
      "对外贸易",
      "Foreign Trade"
    ],
    [
      "海外贸易",
      "Overseas Trade"
    ],
    [
      "对外贸易额",
      "Foreign Trade Volume"
    ],
    [
      "贸易差额",
      "Trade Balance"
    ],
    [
      "对外贸易量",
      "Quantum of Trade"
    ],
    [
      "贸易条件",
      "Terms of Trade (ToT)"
    ],
    [
      "对外贸易依存度",
      "Foreign Trade Dependence"
    ],
    [
      "对外贸易商品结构",
      "Foreign Trade Commodity Structure"
    ],
    [
      "贸易顺差",
      "Trade Surplus (Favorable Balance)"
    ],
    [
      "贸易逆差",
      "Trade Deficit (Adverse Balance)"
    ],
    [
      "出口贸易",
      "Export Trade"
    ],
    [
      "进口贸易",
      "Import Trade"
    ],
    [
      "过境贸易",
      "Transit Trade"
    ],
    [
      "直接贸易",
      "Direct Trade"
    ],
    [
      "间接贸易",
      "Indirect Trade"
    ],
    [
      "转口贸易",
      "Entrepot Trade"
    ],
    [
      "总贸易",
      "General Trade"
    ],
    [
      "专门贸易",
      "Special Trade"
    ],
    [
      "有形贸易",
      "Visible Trade"
    ],
    [
      "无形贸易",
      "Invisible Trade"
    ],
    [
      "自由结汇贸易",
      "Free-liquidation Trade"
    ],
    [
      "易货贸易",
      "Barter Trade"
    ],
    [
      "初级产品",
      "Primary Products"
    ],
    [
      "工业制成品",
      "Manufactured Goods"
    ]
  ],
  "2": [
    [
      "绝对优势理论",
      "Absolute Advantage Theory"
    ],
    [
      "比较优势理论",
      "Comparative Advantage Theory"
    ],
    [
      "跨境电子商务",
      "Cross-border E-commerce"
    ],
    [
      "对外贸易乘数",
      "Foreign Trade Multiplier"
    ],
    [
      "对外贸易政策",
      "Foreign Trade Policy"
    ],
    [
      "自由贸易政策",
      "Free Trade Policy"
    ],
    [
      "幼稚工业保护",
      "Infant Industry Protection"
    ],
    [
      "国际分工",
      "International Specialization"
    ],
    [
      "管理贸易政策",
      "Managed Trade Policy"
    ],
    [
      "边际消费倾向",
      "Marginal Propensity to Consume"
    ],
    [
      "边际储蓄倾向",
      "Marginal Propensity to Save"
    ],
    [
      "重商主义",
      "Mercantilism"
    ],
    [
      "新贸易保护主义",
      "New Trade Protectionism"
    ],
    [
      "机会成本",
      "Opportunity Cost"
    ],
    [
      "订单碎片化",
      "Order Fragmentation"
    ],
    [
      "生产力理论",
      "Productivity Theory"
    ],
    [
      "保护贸易政策",
      "Protective Trade Policy"
    ],
    [
      "301条款",
      "Section 301"
    ],
    [
      "斯穆特-霍利关税法",
      "Smoot-Hawley Tariff Act"
    ],
    [
      "超保护贸易主义",
      "Ultra-Protectionism"
    ]
  ],
  "3": [
    [
      "反倾销税",
      "Anti-dumping Duty"
    ],
    [
      "反补贴税",
      "Countervailing Duty"
    ],
    [
      "关境",
      "Customs Area / Frontier"
    ],
    [
      "海关",
      "Customs Authority"
    ],
    [
      "出口税",
      "Export Duty"
    ],
    [
      "普通税率",
      "General Duty Rate"
    ],
    [
      "普惠制",
      "GSP (Generalized System of Preferences)"
    ],
    [
      "HS协调制度",
      "Harmonized System (HS)"
    ],
    [
      "进口税",
      "Import Duty"
    ],
    [
      "进口附加税",
      "Import Surtax"
    ],
    [
      "间接税",
      "Indirect Tax"
    ],
    [
      "洛美协定",
      "Lomé Convention"
    ],
    [
      "最惠国税率",
      "MFN (Most Favored Nation) Rate"
    ],
    [
      "混合税/选择税",
      "Mixed / Alternative Duty"
    ],
    [
      "税收客体",
      "Object of Taxation"
    ],
    [
      "特惠税",
      "Preferential Duty"
    ],
    [
      "保护关税",
      "Protection Tariff"
    ],
    [
      "财政关税",
      "Revenue Tariff"
    ],
    [
      "从量税/从价税",
      "Specific / Ad Valorem Duty"
    ],
    [
      "税收主体/客体",
      "Subject / Object of Taxation"
    ],
    [
      "税收主体",
      "Subject of Taxation"
    ],
    [
      "关税",
      "Tariff / Customs Duty"
    ],
    [
      "过境税",
      "Transit Duty"
    ],
    [
      "差价税/滑动税",
      "Variable / Sliding-scale Duty"
    ]
  ],
  "4": [
    [
      "绝对配额/关税配额",
      "Absolute Quota / Tariff Quota"
    ],
    [
      "企业社会责任/SA8000",
      "CSR / Social Accountability 8000"
    ],
    [
      "海关估价制",
      "Customs Valuation System"
    ],
    [
      "歧视性政府采购",
      "Discriminatory Government Procurement"
    ],
    [
      "外汇管制",
      "Foreign Exchange Control"
    ],
    [
      "全球/国别/进口商配额",
      "Global / Country / Importer Quota"
    ],
    [
      "绿色环境标志",
      "Green Environment Symbol"
    ],
    [
      "绿色贸易壁垒",
      "Green Trade Barrier"
    ],
    [
      "卫生检疫规定",
      "Health Quarantine Regulations"
    ],
    [
      "进口押金制",
      "Import Advance Deposit"
    ],
    [
      "进口许可证制",
      "Import Licence System"
    ],
    [
      "进口配额制",
      "Import Quota"
    ],
    [
      "国内税",
      "Internal Tax"
    ],
    [
      "最低限价制",
      "Minimum Price"
    ],
    [
      "非关税壁垒",
      "Non-tariff Barrier (NTB)"
    ],
    [
      "公开一般许可证",
      "Open General Licence"
    ],
    [
      "禁止进口",
      "Prohibitive Import"
    ],
    [
      "特种进口许可证",
      "Specific Licence"
    ],
    [
      "进出口国家垄断",
      "State Monopoly on Import & Export"
    ],
    [
      "关税壁垒",
      "Tariff Barrier"
    ],
    [
      "技术性贸易壁垒",
      "Technical Barriers to Trade (TBT)"
    ],
    [
      "增值税",
      "Value Added Tax (VAT)"
    ],
    [
      "“自动”出口配额制",
      "Voluntary Export Restraint (VER)"
    ]
  ],
  "5": [
    [
      "可申诉补贴",
      "Actionable Subsidies"
    ],
    [
      "买方信贷",
      "Buyer's Credit"
    ],
    [
      "反补贴措施",
      "Countervailing Measures"
    ],
    [
      "直接补贴/间接补贴",
      "Direct / Indirect Subsidy"
    ],
    [
      "商品倾销",
      "Dumping"
    ],
    [
      "外汇倾销",
      "Exchange Dumping"
    ],
    [
      "出口管制",
      "Export Control"
    ],
    [
      "出口信贷",
      "Export Credit"
    ],
    [
      "出口补贴/出口津贴",
      "Export Subsidy / Export Bounty"
    ],
    [
      "长期性倾销",
      "Long-run Dumping"
    ],
    [
      "鼓励出口的措施",
      "Measures to Encourage Export"
    ],
    [
      "不可申诉补贴",
      "Non-actionable Subsidies"
    ],
    [
      "掠夺性倾销",
      "Predatory Dumping"
    ],
    [
      "禁止性补贴",
      "Prohibited Subsidies"
    ],
    [
      "偶然性倾销",
      "Sporadic Dumping"
    ],
    [
      "战略物资",
      "Strategic Materials"
    ],
    [
      "卖方信贷",
      "Supplier's Credit"
    ],
    [
      "约束性贷款",
      "Tied Loan"
    ],
    [
      "“自动”出口限制",
      "Voluntary Export Restraint (VER)"
    ]
  ],
  "6": [
    [
      "股权合资/契约合资",
      "Equity JV / Contractual JV"
    ],
    [
      "对外直接投资",
      "Foreign Direct Investment (FDI)"
    ],
    [
      "对外间接投资",
      "Foreign Indirect Investment"
    ],
    [
      "政府援助贷款",
      "Government Aid Loans"
    ],
    [
      "新建投资（绿地投资）",
      "Greenfield Investment"
    ],
    [
      "母国/东道国",
      "Home Country / Host Country"
    ],
    [
      "国际资本移动",
      "International Capital Movement"
    ],
    [
      "国际开发协会",
      "International Development Association"
    ],
    [
      "跨国并购",
      "International Mergers & Acquisitions"
    ],
    [
      "合资经营",
      "Joint Venture"
    ],
    [
      "借贷资本输出",
      "Loan Capital Output"
    ],
    [
      "证券投资",
      "Portfolio Investment"
    ],
    [
      "独资经营",
      "Sole Proprietorship"
    ]
  ],
  "7": [
    [
      "集中统一管理",
      "Centralised & Unified Management"
    ],
    [
      "比较优势",
      "Comparative Advantage"
    ],
    [
      "全球战略",
      "Global Strategy"
    ],
    [
      "全球供应链",
      "Global Supply Chain"
    ],
    [
      "国际垄断组织",
      "International Monopoly Organisation"
    ],
    [
      "许可证",
      "Licensing"
    ],
    [
      "管理合同",
      "Managerial Contract"
    ],
    [
      "母公司/子公司",
      "Parent Company / Subsidiary"
    ],
    [
      "研发中心",
      "R&D Centre"
    ],
    [
      "控股",
      "Shareholding / Holding"
    ],
    [
      "技术转让",
      "Technology Transfer"
    ],
    [
      "跨国公司",
      "Transnational Corporation (TNC)"
    ],
    [
      "世界工厂",
      "World Factory"
    ]
  ],
  "8": [
    [
      "国际收支平衡表",
      "Balance of Payments"
    ],
    [
      "商业服务",
      "Business Services"
    ],
    [
      "商业存在",
      "Commercial Presence (Mode 3)"
    ],
    [
      "复合产品",
      "Composite Product"
    ],
    [
      "境外消费",
      "Consumption Abroad (Mode 2)"
    ],
    [
      "跨境交付",
      "Cross-border Supply (Mode 1)"
    ],
    [
      "金融服务",
      "Financial Services"
    ],
    [
      "《服务贸易总协定》",
      "GATS - Trade in Services Agreement"
    ],
    [
      "国际服务贸易",
      "International Trade in Services"
    ],
    [
      "服务硬性化",
      "Materialisation of Services"
    ],
    [
      "自然人流动",
      "Presence of Natural Persons (Mode 4)"
    ],
    [
      "服务/劳务",
      "Service / Labour Service"
    ],
    [
      "服务业",
      "Service Sector"
    ],
    [
      "商品软化",
      "Softening of Goods"
    ],
    [
      "第三产业",
      "Tertiary Sector / Industry"
    ]
  ],
  "9": [
    [
      "中国—东盟自贸区",
      "China-ASEAN Free Trade Area (CAFTA)"
    ],
    [
      "共同市场",
      "Common Market"
    ],
    [
      "完全经济一体化",
      "Complete Economic Integration"
    ],
    [
      "关税同盟",
      "Customs Union"
    ],
    [
      "部门一体化",
      "Departmental Integration"
    ],
    [
      "经济同盟",
      "Economic Union"
    ],
    [
      "自由贸易区",
      "Free Trade Area (FTA)"
    ],
    [
      "水平一体化",
      "Horizontal Integration"
    ],
    [
      "全盘一体化",
      "Overall Integration"
    ],
    [
      "优惠贸易安排",
      "Preferential Trade Arrangement"
    ],
    [
      "区域经济一体化",
      "Regional Economic Integration"
    ],
    [
      "原产地规则",
      "Rules of Origin"
    ],
    [
      "贸易创造",
      "Trade Creation"
    ],
    [
      "贸易转移",
      "Trade Diversion"
    ],
    [
      "垂直一体化",
      "Vertical Integration"
    ]
  ],
  "10": [
    [
      "布雷顿森林会议",
      "Bretton Woods Conference"
    ],
    [
      "争端解决机构",
      "Dispute Settlement Body (DSB)"
    ],
    [
      "关税及贸易总协定",
      "General Agreement on Tariffs & Trade (GATT)"
    ],
    [
      "普惠制",
      "Generalised System of Preferences (GSP)"
    ],
    [
      "市场准入",
      "Market Access"
    ],
    [
      "缔约方大会",
      "Meeting of the CONTRACTING PARTIES"
    ],
    [
      "最惠国待遇",
      "Most-Favoured-Nation Treatment (MFN)"
    ],
    [
      "国民待遇",
      "National Treatment"
    ],
    [
      "数量限制",
      "Quantitative Restriction"
    ],
    [
      "复关/入世",
      "Resumption of GATT Seat / WTO Accession"
    ],
    [
      "301条款",
      "Section 301 (Trade Act of 1974)"
    ],
    [
      "关税减让",
      "Tariff Concession / Reduction"
    ],
    [
      "透明度原则",
      "Transparency Principle"
    ],
    [
      "乌拉圭回合",
      "Uruguay Round"
    ],
    [
      "世界贸易组织",
      "World Trade Organization (WTO)"
    ]
  ],
  "11": [
    [
      "运费保费付至",
      "Carriage & Insurance Paid (CIP)"
    ],
    [
      "成本加运费",
      "Cost and Freight (CFR)"
    ],
    [
      "成本保险加运费",
      "Cost, Insurance & Freight (CIF)"
    ],
    [
      "目的地交货",
      "Delivered at Place (DAP)"
    ],
    [
      "完税后交货",
      "Delivered Duty Paid (DDP)"
    ],
    [
      "工厂交货",
      "Ex Works (EXW)"
    ],
    [
      "船边交货",
      "Free Alongside Ship (FAS)"
    ],
    [
      "货交承运人",
      "Free Carrier (FCA)"
    ],
    [
      "船上交货",
      "Free on Board (FOB)"
    ],
    [
      "国际贸易术语解释通则",
      "Incoterms (ICC Rules)"
    ],
    [
      "国际贸易惯例",
      "International Trade Usage"
    ],
    [
      "实际交货",
      "Physical Delivery"
    ],
    [
      "装运合同/到达合同",
      "Shipment / Arrival Contract"
    ],
    [
      "象征性交货",
      "Symbolic Delivery"
    ],
    [
      "贸易术语",
      "Trade Term (Price Term)"
    ]
  ]
}

/* 每个词条的「记忆要点 / 易混辨析」，键为词条 id（章-序号） */
export const NOTES: Record<string, string> = {
  "1-5": "贸易差额 = 出口额 − 进口额；为正时称贸易顺差（出超），为负时称贸易逆差（入超）。",
  "1-6": "对外贸易额按货币金额统计；对外贸易量剔除价格变动影响，用固定价格/指数反映实际数量规模。",
  "1-7": "贸易条件（ToT）= 出口价格指数 ÷ 进口价格指数 × 100；数值上升表示贸易条件改善。",
  "1-8": "对外贸易依存度 = 进出口总额 ÷ 国内生产总值（GDP），衡量国民经济对国际市场的依赖程度。",
  "1-10": "出口额大于进口额为贸易顺差（Favorable Balance）；反之为贸易逆差（Adverse Balance）。",
  "1-14": "过境贸易：货物途经本国境内但不在本国市场销售，仅作转运，不改变货物的所有权归属。",
  "1-17": "转口贸易：货物经第三国转手再出口，第三国分别与生产国、消费国发生买卖关系。",
  "1-18": "总贸易以国境为界限统计进出口；专门贸易以关境为界限统计进出口。",
  "1-20": "有形贸易指货物进出口；无形贸易指服务、技术、知识产权等非货物贸易。",
  "1-22": "自由结汇贸易以可兑换货币自由结算；易货贸易不使用外汇，以货换货、进出口同时发生。",
  "1-24": "初级产品是未经加工或仅初步加工的农矿产品；工业制成品是经加工制造的工业产品。",
  "2-1": "绝对优势：各国生产同种产品的效率存在绝对差异，应专业化生产并出口自己绝对效率更高的产品。",
  "2-2": "比较优势：即使一国两种产品都处于绝对劣势，也可按“两优取其重、两劣取其轻”参与国际分工——核心是比较机会成本。",
  "2-4": "对外贸易乘数：出口增加引起国民收入成倍增加，倍数 = 1 ÷（1 − 边际消费倾向 + 边际进口倾向）。",
  "2-6": "自由贸易政策：减少政府干预，取消关税与贸易限制，让市场自由竞争。",
  "2-7": "幼稚工业保护：李斯特提出，对处于发展初期、缺乏竞争力的产业给予临时性的关税保护。",
  "2-8": "国际分工：各国按比较优势进行专业化生产，是国际贸易和世界经济联系的基础。",
  "2-9": "管理贸易政策：政府通过规则与协调对贸易进行有管理的干预，介于自由贸易与保护贸易之间。",
  "2-10": "边际消费倾向（MPC）与边际储蓄倾向（MPS）之和等于 1：MPC + MPS = 1。",
  "2-12": "重商主义：认为金银即财富，主张奖出限入、追求贸易顺差。",
  "2-13": "新贸易保护主义：20 世纪 70 年代后兴起，以非关税壁垒、绿色壁垒等更隐蔽的手段为主。",
  "2-14": "机会成本：把资源用于某种用途时所放弃的其他用途中的最高收益。",
  "2-15": "订单碎片化：跨境电商发展下，订单呈现小批量、高频次、多批次的特征。",
  "2-18": "301 条款：美国《1974 年贸易法》第 301 条，授权对贸易伙伴的不公平贸易做法进行调查与报复。",
  "2-19": "《斯穆特—霍利关税法》：1930 年美国大幅提高关税，加剧了经济大萧条与各国之间的贸易战。",
  "2-20": "超保护贸易主义：保护对象从幼稚工业扩展到垄断工业，强调奖出限入、争夺国际市场。",
  "3-1": "反倾销税：对低于正常价值的倾销进口商品征收的附加税；反补贴税则针对出口国政府给予的补贴。",
  "3-3": "关境是海关征收关税的领域；国境是国家的领土范围。两者可能不一致（如自由贸易区、关税同盟）。",
  "3-4": "海关是负责监管进出口、征收关税的行政管理机构；关境是其管辖的地域范围。",
  "3-7": "普惠制（GSP）：发达国家对发展中国家出口的制成品、半成品给予普遍、非歧视、非互惠的优惠关税制度。",
  "3-8": "HS 协调制度：《商品名称及编码协调制度》，世界海关组织制定的国际商品分类编码体系。",
  "3-13": "最惠国税率适用于与本国签有最惠国待遇条款的国家；普通税率适用于未订约国家，税率更高。",
  "3-14": "混合税：从量税和从价税同时征收；选择税：在从价税和从量税中选择税额较高者征收。",
  "3-16": "特惠税：对特定国家或地区给予的特别优惠关税，典型如洛美协定、普惠制。",
  "3-17": "保护关税以限制进口保护本国产业为目的；财政关税以增加财政收入为目的，税率通常不宜过高。",
  "3-19": "从量税按货物数量（重量/件数）计征；从价税按货物价格计征；复合税二者并用。",
  "3-22": "关税：进出口商品经过关境时，由海关征收的税收，是最传统的主要贸易壁垒。",
  "3-24": "差价税：国内价格高于进口价格时按差额征收；滑动税：税率随价格升降而调整。",
  "4-1": "绝对配额规定最高进口数量，超过即禁止进口；关税配额超过配额后仍可进口，但需缴纳较高关税。",
  "4-2": "SA8000 企业社会责任标准：涉及劳工权益、安全生产等，常被用作隐性贸易壁垒。",
  "4-3": "海关估价制：海关对进口商品核定完税价格，若高估价格则变相提高了关税。",
  "4-4": "歧视性政府采购：政府采购优先购买本国产品，或对进口产品设置限制，构成贸易壁垒。",
  "4-6": "全球配额不限来源地，按申请先后发放；国别配额按来源国分配；进口商配额直接分配给进口商。",
  "4-7": "绿色环境标志：对符合环保要求的产品授予标志，未获标志的产品可能被限制进口。",
  "4-8": "绿色贸易壁垒：以环境保护、人类与动植物健康为由制定的技术标准和检疫要求，限制外国产品进入。",
  "4-9": "卫生检疫规定：对进口食品、动植物及其产品实施卫生检疫，不合格者禁止进口。",
  "4-10": "进口押金制：进口商须向银行预存一定比例货款，增加其资金占用与进口成本。",
  "4-11": "进口许可证制：进口须事先申请许可证；分为公开一般许可证与特种进口许可证。",
  "4-12": "进口配额制：直接限制一定时期内的进口数量或金额，是最典型的非关税壁垒形式之一。",
  "4-14": "最低限价制：规定进口商品的最低售价，低于该价格则征收附加税或禁止进口。",
  "4-15": "非关税壁垒（NTB）：关税以外的各种限制进口措施，如配额、许可证、技术壁垒、绿色壁垒等。",
  "4-16": "公开一般许可证：无需逐笔审批即可进口的许可证；特种进口许可证须逐笔申请、严格审批。",
  "4-19": "进出口国家垄断：国家指定机构对某些商品的进出口实行专营。",
  "4-21": "技术性贸易壁垒（TBT）：通过技术标准、法规、包装标签、认证等要求限制进口。",
  "4-23": "“自动”出口配额制（VER）：出口国在进口国压力下“自愿”限制出口数量，实为变相配额。",
  "5-1": "补贴分三类：禁止性补贴（红灯）、可申诉补贴（黄灯）、不可申诉补贴（绿灯）。可申诉补贴指可能损害他国利益、可被申诉的补贴。",
  "5-2": "买方信贷：出口国银行直接向进口方（或进口国银行）提供贷款，用于支付出口货款。",
  "5-4": "直接补贴：直接给出口企业现金补贴；间接补贴：通过税收减免、出口退税等方式间接支持。",
  "5-5": "商品倾销：以低于正常价值的价格向国外出口商品；类型含偶然性、掠夺性、长期性倾销等。",
  "5-6": "外汇倾销：通过本币贬值降低出口商品的外币价格、提高进口商品的本币价格，从而扩大出口。",
  "5-8": "出口信贷：为鼓励出口，对本国出口商或外国进口商提供的优惠贷款（含卖方信贷、买方信贷）。",
  "5-10": "长期性倾销：持续以低价向国外出口，多为占领市场或消化过剩产能。",
  "5-12": "不可申诉补贴：不具有专向性、普遍适用的补贴（如研发、环保补贴），其他成员一般不能申诉。",
  "5-13": "掠夺性倾销：先以极低价格挤垮竞争对手，再提价获取垄断利润。",
  "5-14": "禁止性补贴：出口补贴和进口替代补贴，WTO《补贴与反补贴措施协议》明令禁止。",
  "5-15": "偶然性倾销：为处理积压库存而临时性地低价倾销。",
  "5-17": "卖方信贷：出口方银行向本国出口商提供贷款，出口商据此向进口商提供延期付款。",
  "5-18": "约束性贷款（限制性贷款）：规定贷款必须用于购买贷款国商品或服务的贷款。",
  "5-19": "“自动”出口限制（VER）：出口国自行限制出口数量，常被进口国用作贸易保护工具。",
  "6-2": "对外直接投资（FDI）：以获得国外企业经营管理权和控制权为目的的投资；对外间接投资（FII）仅购买证券，不追求控制权。",
  "6-5": "新建投资（绿地投资）：在东道国新建企业；与之相对的是跨国并购。",
  "6-6": "母国是投资输出国；东道国是投资接受（流入）国。",
  "6-9": "跨国并购：通过收购东道国现有企业股权或资产实现跨国投资，速度快、可利用现有渠道。",
  "6-10": "合资经营（Joint Venture）：两个及以上投资者共同出资、共担风险、共享利润。",
  "6-11": "借贷资本输出：以贷款形式输出资本；与之对应的是生产资本输出（对外直接投资）。",
  "6-12": "证券投资（Portfolio Investment）：购买外国股票、债券等有价证券，不参与企业经营管理。",
  "6-13": "独资经营：投资者单独出资、独自经营、独享利润并独立承担风险。",
  "7-1": "集中统一管理：母公司对全球子公司的战略、财务、人事进行统一协调与管理。",
  "7-2": "比较优势：跨国公司依据各国要素禀赋差异安排生产与投资布局。",
  "7-4": "全球供应链：在全球范围内整合采购、生产、物流、销售等环节的网络体系。",
  "7-6": "许可证（Licensing）：许可方将专利、商标、技术等使用权有偿转让给被许可方。",
  "7-7": "管理合同：一方为另一方提供管理服务并收取费用的契约安排。",
  "7-8": "母公司控制子公司；子公司具有独立法人地位、独立承担民事责任。",
  "7-12": "跨国公司（TNC）：通过对外直接投资，在两个或以上国家设立分支机构或子公司，从事国际化生产经营的企业。",
  "8-1": "国际收支平衡表：系统记录一国居民与非居民之间经济交易的报表，含经常账户、资本和金融账户等。",
  "8-3": "商业存在（Mode 3）：通过在另一成员境内设立商业机构提供服务，如设立分公司、子公司。",
  "8-5": "境外消费（Mode 2）：消费者到另一成员境内接受服务，如出境旅游、留学。",
  "8-6": "跨境交付（Mode 1）：服务本身跨越国境提供，如跨境电信、远程教育。",
  "8-8": "《服务贸易总协定》（GATS）：WTO 框架下规范国际服务贸易的多边协定。",
  "8-10": "服务硬性化：服务通过物化载体（如软件、光盘）实现可贸易化。",
  "8-11": "自然人流动（Mode 4）：一成员的自然人到另一成员境内提供服务，如专家讲学、劳务输出。",
  "8-14": "商品软化：商品中服务含量上升、服务附加值提高的趋势。",
  "9-2": "一体化程度由低到高：优惠贸易安排 < 自由贸易区 < 关税同盟 < 共同市场 < 经济同盟 < 完全经济一体化。",
  "9-4": "关税同盟：成员之间取消关税，对外实行统一关税。",
  "9-6": "经济同盟：在共同市场基础上，进一步协调乃至统一经济政策、货币与财政政策。",
  "9-7": "自由贸易区（FTA）：成员之间取消关税与贸易限制，但各自保留对外的关税。",
  "9-12": "原产地规则：判定商品原产地的标准，是享受自贸区优惠关税的前提。",
  "9-13": "贸易创造：区内贸易替代本国高成本生产，提高资源配置效率、增加福利。",
  "9-14": "贸易转移：进口从区外低成本来源转向区内较高成本来源，可能降低福利。",
  "10-2": "争端解决机构（DSB）：WTO 负责审理成员间贸易争端、作出裁决的机构。",
  "10-3": "GATT：关税及贸易总协定，1947 年签订，1995 年由 WTO 取代。",
  "10-4": "普惠制（GSP）：发达国家对发展中国家给予的普遍、非歧视、非互惠优惠关税。",
  "10-7": "最惠国待遇（MFN）：一成员给予任何国家的优惠，应立即无条件地给予其他成员。",
  "10-8": "国民待遇：进口产品在进口国境内应享受与本国同类产品同等的待遇。",
  "10-9": "数量限制：通过配额、许可证等直接限制进口数量，WTO 原则上禁止。",
  "10-11": "301 条款：美国《1974 年贸易法》授权政府对贸易伙伴的“不公平贸易”采取报复措施。",
  "10-13": "透明度原则：成员应及时公布贸易法规、政策，保持公开透明。",
  "10-14": "乌拉圭回合：1986—1994 年 GATT 第八轮多边谈判，促成 WTO 成立。",
  "10-15": "世界贸易组织（WTO）：1995 年成立，负责管理多边贸易体制的正式国际组织。",
  "11-1": "CIP：运费、保险费付至（指定目的地），适用于任何运输方式，卖方负责办理保险。",
  "11-2": "CFR：成本加运费（指定目的港），卖方负责订舱运至目的港，买方自行办理保险。",
  "11-3": "CIF：成本、保险费加运费（指定目的港），卖方负责运输并办理保险。",
  "11-4": "DAP：目的地交货，卖方将货物运至指定目的地交买方处置，但未卸货、未办理进口清关。",
  "11-5": "DDP：完税后交货，卖方承担最大责任，包括进口清关与税费。",
  "11-6": "EXW：工厂交货，卖方责任最小，买方自行提货并承担全部费用与风险。",
  "11-7": "FAS：船边交货（指定装运港），适用于海运/内河航运，卖方将货物交至船边。",
  "11-8": "FCA：货交承运人（指定地点），适用于任何运输方式。",
  "11-9": "FOB：船上交货（指定装运港），适用于海运/内河航运，风险自货物装上船时转移。",
  "11-10": "Incoterms（国际贸易术语解释通则）：国际商会（ICC）制定的贸易术语解释规则，现行版本为 Incoterms 2020。",
  "11-12": "实际交货：卖方把货物实物交给买方；象征性交货：以交付单据（如提单）代替实物交付。",
  "11-13": "装运合同（F 组、C 组）：卖方在装运地完成交货义务；到达合同（D 组）：卖方须将货物运至约定目的地。",
  "11-14": "象征性交货：卖方按合同交付全套装运单据即视为完成交货，常见于 CIF、CFR 等术语。"
}

export const TERMS: Term[] = []
for (const c of CHAPTERS) {
  (RAW[c.id] || []).forEach((pair, i) => {
    TERMS.push({ id: c.id + '-' + (i + 1), ch: c.id, no: i + 1, cn: pair[0], en: pair[1] })
  })
}

export const TERM_MAP: Record<string, Term> = {}
export const CHAPTER_TERMS: Record<number, Term[]> = {}
for (const t of TERMS) {
  TERM_MAP[t.id] = t
  ;(CHAPTER_TERMS[t.ch] = CHAPTER_TERMS[t.ch] || []).push(t)
}

export const TOTAL_TERMS = TERMS.length
