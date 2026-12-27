export interface PublishedArticle {
  id: string;
  slug: string;
  title: string;
  description: string;
  volume: string;
  category: string;
  primaryKeyword: string;
  datePublished: string;
  dateModified: string;
  summary: string;
  relatedBrands: string[];
}

/**
 * 正式发布文章集合（严禁在前台展示内部规划、草稿或流程标签）。
 */
export const publishedArticles: PublishedArticle[] = [
  {
    "id": "ART-001",
    "slug": "2027-airport-selection-framework",
    "title": "2027 机场选购决策框架：预算、计费周期与线路口径四步拆解",
    "description": "面向2027年的代理服务理性选型方法论：跳过主观榜单排名，依次从单次预付上限、计费周期与有效单价核算、线路协议兼容到短周期双轨试运行完成四步账面筛选，建立可复核的决策漏斗。",
    "volume": "VOL.01",
    "category": "综合决策指南",
    "primaryKeyword": "机场推荐 2027",
    "datePublished": "2026-12-27",
    "dateModified": "2026-12-27",
    "summary": "与其在各类主观榜单间反复横跳，不如先搭一套可复核的账面漏斗。本文把2027年选购流程拆为预付周期、有效容量单价、线路协议匹配与短周期试运行四个步骤，帮读者用公开价格数据筛出契合自身消耗节奏的方案。",
    "relatedBrands": [
      "huanqiuti",
      "dalaoyun",
      "shanyue",
      "lingdongyun",
      "muguangjiasu",
      "sujie"
    ]
  },
  {
    "id": "ART-002",
    "slug": "iepl-iplc-bgp-and-traffic-multiplier",
    "title": "IEPL、IPLC 与 BGP 中转概念辨析及流量倍率计算入门",
    "description": "从全链路数据包走向出发，辨析 IEPL、IPLC 与 BGP 多线中转各自所处的网络层级，并用具体算例拆解节点流量倍率如何改变真实可用额度与每 GB 成本。",
    "volume": "VOL.03",
    "category": "基础概念解释",
    "primaryKeyword": "IEPL IPLC BGP 区别",
    "datePublished": "2026-12-27",
    "dateModified": "2026-12-27",
    "summary": "「专线」和「倍率」是代理参数表里最容易被孤立解读的两组标签。本文把 IEPL、IPLC、BGP 中转与节点扣费倍率放到同一张理解图谱上，讲清各自管辖的网络段落，并给出可直接套用的倍率折算公式。",
    "relatedBrands": [
      "huanqiuti",
      "dalaoyun",
      "shanyue",
      "feiv",
      "muguangjiasu",
      "langwang"
    ]
  },
  {
    "id": "ART-003",
    "slug": "huanqiuti-ten-tier-structure-guide",
    "title": "环球梯十档套餐结构与八折参考价口径深度解析",
    "description": "逐档核算环球梯全部十款套餐的原价、八折参考估算、每GB成本与边际单价拐点，拆解月付五档、学生年付与四款买断包的盈亏平衡线及适用节奏。",
    "volume": "VOL.01",
    "category": "品牌深度评测",
    "primaryKeyword": "环球梯套餐解析",
    "datePublished": "2026-12-27",
    "dateModified": "2026-12-27",
    "summary": "从边际单价拐点、跨周期盈亏阈值与同价位分叉三个切面，完整解剖环球梯十款在录档位的真实账面结构，明确八折估算口径与实付收银台核计边界。",
    "relatedBrands": [
      "huanqiuti"
    ]
  },
  {
    "id": "ART-004",
    "slug": "dalaoyun-seven-tier-plans-analysis",
    "title": "大佬云七档原价套餐实用场景与不限时随心包定位",
    "description": "严格按原价口径逐一拆解大佬云七款在录套餐的定价阶梯、边际成本波动与买断随心包定位，揭示年付叠加随心包的低成本互补方案。",
    "volume": "VOL.01",
    "category": "品牌深度评测",
    "primaryKeyword": "大佬云套餐分析",
    "datePublished": "2026-12-27",
    "dateModified": "2026-12-27",
    "summary": "在纯原价账面准则下解析大佬云四档月付、一档年付与双档买断随心包的真实分工，找出月付阶梯中反直觉的边际拐点与 ¥195 混合组合解法。",
    "relatedBrands": [
      "dalaoyun"
    ]
  },
  {
    "id": "ART-005",
    "slug": "windows-clash-verge-rev-setup-guide",
    "title": "Windows Clash Verge Rev 订阅导入与基础分流配置实操",
    "description": "面向 Windows 10 与 Windows 11 桌面环境的 Clash Verge Rev 实操配置指南，完整拆解内核前提、订阅快照管理、规则与全局分流差异、流量接管权限边界与异常回滚方法。",
    "volume": "VOL.03",
    "category": "实操配置教程",
    "primaryKeyword": "Clash Verge Rev 教程",
    "datePublished": "2026-12-27",
    "dateModified": "2026-12-27",
    "summary": "这份桌面端操作文档按实际落地顺序梳理 Clash Verge Rev 在 Windows 系统中的部署步骤，覆盖运行环境核对、远端配置快照保存、三种出站分流判定、图形接管与虚拟网卡的权限界限，以及误改规则后的即时回退路线。",
    "relatedBrands": [
      "jilianyun",
      "lingdongyun",
      "langwang"
    ]
  },
  {
    "id": "ART-006",
    "slug": "subscription-timeout-eight-step-diagnosis",
    "title": "订阅拉取失败与节点超时八步定位排错手册",
    "description": "面向桌面与移动场景的八步分层故障排查手册，依序覆盖本地联网基线、系统时钟校验、订阅链接完整性、内核协议兼容、虚拟网卡冲突、DNS 与 Fake-IP、防火墙及 MTU、策略组与日志判读。",
    "volume": "VOL.03",
    "category": "故障排查指南",
    "primaryKeyword": "机场订阅失败排查",
    "datePublished": "2026-12-27",
    "dateModified": "2026-12-27",
    "summary": "遇上配置拉不下来或者整排节点齐刷刷无响应，光靠反复换节点或卸软重装大多是白费工夫。这里按先本地后远端、由浅入深的顺序拆出八个实操排查步，帮你快速锁定问题究竟卡在时钟误差、地址缺字、核心过旧、网卡撞车、域名解析还是远端分组。",
    "relatedBrands": [
      "jilianyun",
      "lingdongyun",
      "langwang"
    ]
  },
  {
    "id": "ART-007",
    "slug": "huanqiuti-vs-dalaoyun-plan-comparison",
    "title": "环球梯与大佬云套餐周期、流量梯度及单 GB 成本横向对比",
    "description": "基于 2026-12 归档数据，在严守环球梯八折参考标价与大佬云纯原价前提下，对两家品牌的月付、年付及买断弹性包按相近流量档配对核算每 GB 支出与结构差异。",
    "volume": "VOL.02",
    "category": "横向对比评测",
    "primaryKeyword": "环球梯 大佬云 对比",
    "datePublished": "2026-12-27",
    "dateModified": "2026-12-27",
    "summary": "环球梯与大佬云分别位列站内名录第一、第二席，两者同样采用 VLESS 接入协议与专线架构，却在档位密度、价格展示口径以及大额买断包覆盖上拉开了明显距离。本文把环球梯十档与大佬云七档拆分到相同容量区间，并行展示原始标价与 HQ66 参考折后数值，帮助读者看清每一档位的真实单 GB 成本落点。",
    "relatedBrands": [
      "huanqiuti",
      "dalaoyun"
    ]
  },
  {
    "id": "ART-008",
    "slug": "annual-monthly-reset-vs-annual-total-pool",
    "title": "按月重置年付 vs 全年共用总流量：两种年度计费真实成本对照",
    "description": "结合闪跃、灵动云、暮光加速、速界、光年梯、云界线与快狸的真实原价方案，用四条淡旺季流量曲线推演逐月清零年包与整年合并流量池的实际有效单 GB 成本。",
    "volume": "VOL.02",
    "category": "计费模型分析",
    "primaryKeyword": "年付总流量与按月重置区别",
    "datePublished": "2026-12-27",
    "dateModified": "2026-12-27",
    "summary": "许多年付方案在标价接近百元时，背后其实藏着两套截然不同的额度发放规则：一类把全年配额切分成十二份并逐月清零，另一类则放进整年共享池允许跨月自由调剂。本文只采纳各家真实挂牌价，借助均衡办公、淡旺季交替、极轻备用与集中爆发四条使用曲线，量化算出标称单价与实际有效成本之间的真实差距。",
    "relatedBrands": [
      "shanyue",
      "lingdongyun",
      "muguangjiasu",
      "sujie",
      "guangnianti",
      "yunjixiexian",
      "kuaili"
    ]
  },
  {
    "id": "ART-009",
    "slug": "long-term-subscription-risk-control",
    "title": "控制长期订阅风险与服务商域名异常冷静应对清单",
    "description": "面向理性读者的预付额度上限控制方法、账号与账单离线备份习惯，以及面对域名失联或订阅超时时的四类异常辨析与六步核验流程。",
    "volume": "VOL.03",
    "category": "风险避坑指南",
    "primaryKeyword": "机场避坑与风险控制",
    "datePublished": "2026-12-27",
    "dateModified": "2026-12-27",
    "summary": "跨周期订阅的本质是用时间承诺换取更低单价，而风险管理的核心在于事先划清可承受的资金上限，并在访问出现波动时按顺序排除本地与链路问题，避免恐慌之下做出重复下单或误点仿冒页等高代价决策。",
    "relatedBrands": [
      "huanqiuti",
      "dalaoyun",
      "guangnianti",
      "tiziyun"
    ]
  },
  {
    "id": "ART-010",
    "slug": "dual-track-light-office-and-backup-strategy",
    "title": "轻度办公与出差备用双轨搭配策略：主副通道预算分配法",
    "description": "结合真实收录套餐原价与环球梯八折参考口径，拆解低成本月度重置主通道叠加买断不清零副通道的五组预算搭配方案与客户端切换要点。",
    "volume": "VOL.02",
    "category": "场景选购方案",
    "primaryKeyword": "备用机场搭配方案",
    "datePublished": "2026-12-27",
    "dateModified": "2026-12-27",
    "summary": "与其为了偶尔两周的出差高峰硬把主力套餐升级到几百 GB 的大额月付，不如把预算拆成“低单价日常主线 + 不清零买断副线”。通过五组真实档位演算与两年折算视角，能直观找到兼顾容错率与总支出的轻量双轨方案。",
    "relatedBrands": [
      "huanqiuti",
      "dalaoyun",
      "yunjixiexian",
      "guangnianti",
      "tiziyun",
      "kuaili",
      "feiv",
      "langwang",
      "lingdongyun"
    ]
  }
];
