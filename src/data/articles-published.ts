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
  },
  {
    "id": "ART-011",
    "slug": "provider-dossier-yunjixiexian-analysis",
    "title": "云界线 归档套餐结构、VLESS 协议适配与适用人群剖析",
    "description": "拆解云界线两档极简原价方案与 150GB 月付、60GB/月年付的边界分工，结合 IEPL 专线与单协议 VLESS 部署条件，给出清晰的决策减负评估框架。",
    "volume": "VOL.01",
    "category": "品牌深度评测",
    "primaryKeyword": "云界线 评测与套餐",
    "datePublished": "2026-12-27",
    "dateModified": "2026-12-27",
    "summary": "在普遍堆叠四到六档方案的同类条目里，云界线仅保留原价 ¥22 月付 150GB 与原价 ¥96 年付特惠 60GB/月两个入口。本文从决策疲劳抑制、有效单价拐点、单一 VLESS 协议部署及无买断包局限四个维度，还原它的真实定位。",
    "relatedBrands": [
      "yunjixiexian"
    ]
  },
  {
    "id": "ART-012",
    "slug": "provider-dossier-shenxingjiasu-analysis",
    "title": "神行加速 归档套餐结构、VLESS 协议适配与适用人群剖析",
    "description": "从边际扩容单价出发解析神行加速四档原价套餐，重点拆解 120GB 至 260GB 再到 520GB 的线性阶梯规律，并核验 IEPL / IPLC 专线与 VLESS 客户端条件。",
    "volume": "VOL.01",
    "category": "品牌深度评测",
    "primaryKeyword": "神行加速 评测与套餐",
    "datePublished": "2026-12-27",
    "dateModified": "2026-12-27",
    "summary": "神行加速收录了三款月付阶梯（120GB / 260GB / 520GB）与一款年付特惠（60GB/月），最突出的特征是两次升档的边际扩容单价几乎锁死在 ¥0.121 至 ¥0.123/GB。本文以增量算账视角检验各档性价比与部署门槛。",
    "relatedBrands": [
      "shenxingjiasu"
    ]
  },
  {
    "id": "ART-013",
    "slug": "provider-dossier-shandianshu-analysis",
    "title": "闪电鼠 归档套餐结构、VLESS 协议适配与适用人群剖析",
    "description": "通过入门到旗舰的跨度倍率与整数倍扩容杠杆，透视闪电鼠四款原价方案的定价节奏，辨析限时钜惠小包的真实年度周期规则，并梳理 IEPL / IPLC 专线与 VLESS 终端配置要点。",
    "volume": "VOL.01",
    "category": "品牌深度评测",
    "primaryKeyword": "闪电鼠 评测与套餐",
    "datePublished": "2026-12-27",
    "dateModified": "2026-12-27",
    "summary": "闪电鼠以原价 ¥22 / 120GB 起步、¥40 / 250GB 承中、¥70 / 500GB 封顶，并附带一款容易被名字误导的 ¥96 年付 60GB/月。本文重点量化其 4.17 倍容量跃升杠杆与跨档性价比拐点。",
    "relatedBrands": [
      "shandianshu"
    ]
  },
  {
    "id": "ART-014",
    "slug": "provider-dossier-liulianyun-analysis",
    "title": "榴莲云 归档套餐结构、VLESS 协议适配与适用人群剖析",
    "description": "聚焦榴莲云 750GB 高容量月付余量与逐级下探的边际单价曲线，揭示榴莲王与年付特惠版同处约 ¥0.133/GB 的稀缺定价现象，并梳理 VLESS 适配条件。",
    "volume": "VOL.01",
    "category": "品牌深度评测",
    "primaryKeyword": "榴莲云 评测与套餐",
    "datePublished": "2026-12-27",
    "dateModified": "2026-12-27",
    "summary": "榴莲云收录五档原价方案，将月度配额一路拉升至 750GB（榴莲王 ¥100），且三次月付升档的边际成本呈现 0.133 → 0.125 → 0.121 的罕见递减斜率。本文剖析其重度余量价值与协议部署要点。",
    "relatedBrands": [
      "liulianyun"
    ]
  },
  {
    "id": "ART-015",
    "slug": "provider-dossier-shanyue-analysis",
    "title": "闪跃 归档套餐结构、VLESS 协议适配与适用人群剖析",
    "description": "深度拆解闪跃六档原价方案：揭示主流月付遵循的 ¥4 + 2/15×GB 线性公式、微光 Mini 5GB 的周期陷阱，以及跃迁 Warp 1TB 全年总池与 60GB 月度年付的本质差异。",
    "volume": "VOL.01",
    "category": "品牌深度评测",
    "primaryKeyword": "闪跃 评测与套餐",
    "datePublished": "2026-12-27",
    "dateModified": "2026-12-27",
    "summary": "在榜单前十中段，闪跃拥有最丰富的六档形态：从极简的微光 Mini 5GB（¥8）一路跨到 600GB 月付，还罕见地并列了 60GB/月年付与跃迁 Warp 1TB 全年总量池。本文逐项拆解其线性定价规律与弹性容量价值。",
    "relatedBrands": [
      "shanyue"
    ]
  },
  {
    "id": "ART-016",
    "slug": "provider-dossier-jilianyun-analysis",
    "title": "极连云 归档套餐结构、Trojan/VLESS 协议适配与适用人群剖析",
    "description": "围绕极连云 2026-12-20 入口更新、三档月付倒挂单价曲线及 Trojan/VLESS 双协议兼容性展开深度账面分析，拆解无年付无买断架构下的真实选型边界。",
    "volume": "VOL.01",
    "category": "品牌深度评测",
    "primaryKeyword": "极连云 评测与套餐",
    "datePublished": "2026-12-27",
    "dateModified": "2026-12-27",
    "summary": "本文严格依照原价口径审视极连云三款月付方案，揭示轻量 60GB 优于标准 100GB 的反常单价斜率，核对 2026-12-20 更新入口与邀请码，并评估双协议对老旧终端的容错价值。",
    "relatedBrands": [
      "jilianyun"
    ]
  },
  {
    "id": "ART-017",
    "slug": "provider-dossier-guangsuyun-analysis",
    "title": "光速云 归档套餐结构、VLESS 协议适配与适用人群剖析",
    "description": "深度解析光速云独有的独立官方域名 gscloud.icu 与推广链接区分口径，核算 ¥18、¥28 与 ¥96 三档原价阶梯的十元扩容逻辑及单一 VLESS 内核适配清单。",
    "volume": "VOL.01",
    "category": "品牌深度评测",
    "primaryKeyword": "光速云 评测与套餐",
    "datePublished": "2026-12-27",
    "dateModified": "2026-12-27",
    "summary": "作为站内二十家名录中唯一收录独立主域名的条目，光速云在链接透明度与线性月付定价上极具辨识度。本文梳理其双轨入口、十元翻倍边际成本及单月接力年付的实操路线。",
    "relatedBrands": [
      "guangsuyun"
    ]
  },
  {
    "id": "ART-018",
    "slug": "provider-dossier-lingdongyun-analysis",
    "title": "灵动云 归档套餐结构、VLESS/Trojan 协议适配与适用人群剖析",
    "description": "全面剖析灵动云无优惠码纯原价四档矩阵，重点拆解 70GB 全年共享总池与 150GB 买断永存包的时间维度差异，并核对 VLESS/Trojan 双协议兼容性。",
    "volume": "VOL.01",
    "category": "品牌深度评测",
    "primaryKeyword": "灵动云 评测与套餐",
    "datePublished": "2026-12-27",
    "dateModified": "2026-12-27",
    "summary": "灵动云在零公开优惠码前提下给出月付、全年共享总池与买断永存三种计费形态，配合 VLESS 与 Trojan 双协议覆盖从低频冷备到中度办公的完整光谱。",
    "relatedBrands": [
      "lingdongyun"
    ]
  },
  {
    "id": "ART-019",
    "slug": "provider-dossier-kuaili-analysis",
    "title": "快狸 归档套餐结构、VLESS 协议适配与适用人群剖析",
    "description": "针对快狸全站唯一的单一区间年付档位（30~50GB/月，原价 ¥120）展开保守下限记账分析，给出 30/40/50GB 敏感性对照矩阵并评估单 SKU 锁定期风险。",
    "volume": "VOL.01",
    "category": "品牌深度评测",
    "primaryKeyword": "快狸 评测与套餐",
    "datePublished": "2026-12-27",
    "dateModified": "2026-12-27",
    "summary": "快狸是名录中罕见的单 SKU 品牌，只提供原价 ¥120/年的「30~50GB/月」区间年付。本文坚持 30GB 下限保守算账，通过三档情景敏感性矩阵与横向年付对标厘清其选型边界。",
    "relatedBrands": [
      "kuaili"
    ]
  },
  {
    "id": "ART-020",
    "slug": "provider-dossier-yinxingren-analysis",
    "title": "隐形人 归档套餐结构、VLESS 协议适配与适用人群剖析",
    "description": "拆解隐形人无优惠码纯原价四档结构，重点核算 2 倍月费换取 2.5 倍容量的杠杆效应、年付 80GB/月全场最低单价以及 ¥229 买断包与两年年付的资金交锋。",
    "volume": "VOL.01",
    "category": "品牌深度评测",
    "primaryKeyword": "隐形人 评测与套餐",
    "datePublished": "2026-12-27",
    "dateModified": "2026-12-27",
    "summary": "隐形人在无公开优惠码的裸价体系下配齐两款月付、一款 80GB/月年付及一款 160GB 买断包。本文用日均配额与两年总账视角剖析其倍率杠杆和时间溢价。",
    "relatedBrands": [
      "yinxingren"
    ]
  },
  {
    "id": "ART-021",
    "slug": "provider-dossier-guangnianti-analysis",
    "title": "光年梯 归档套餐结构、VLESS 协议适配与适用人群剖析",
    "description": "依据 2026-12-20 入口更新记录与纯原价档案，拆解光年梯三档套餐的容量翻倍逻辑、IEPL 与 VLESS 适配要求及低门槛年付横向坐标。",
    "volume": "VOL.01",
    "category": "品牌深度评测",
    "primaryKeyword": "光年梯 评测与套餐",
    "datePublished": "2026-12-27",
    "dateModified": "2026-12-27",
    "summary": "围绕光年梯最新入口覆写信息、二十元内入门档与晋级翻倍差额展开原价推演，对比相近价位方案并说明单一协议部署要点。",
    "relatedBrands": [
      "guangnianti"
    ]
  },
  {
    "id": "ART-022",
    "slug": "provider-dossier-sujie-analysis",
    "title": "速界 归档套餐结构、VLESS 协议适配与适用人群剖析",
    "description": "深度解析速界极简双档哑铃结构：¥25 月付 150GB 与 ¥90 年付 70GB/月（全年 840GB）的盈亏交点、与可信云及暮光加速的差异辨析。",
    "volume": "VOL.01",
    "category": "品牌深度评测",
    "primaryKeyword": "速界 评测与套餐",
    "datePublished": "2026-12-27",
    "dateModified": "2026-12-27",
    "summary": "聚焦速界只有两档的极简格局，测算全站原价年付单价地板 ¥0.107/GB，拆解同名“70GB”语义陷阱与单月 150GB 天花板。",
    "relatedBrands": [
      "sujie"
    ]
  },
  {
    "id": "ART-023",
    "slug": "provider-dossier-feiv-analysis",
    "title": "飞V 归档套餐结构、VLESS 协议适配与适用人群剖析",
    "description": "拆解飞V无券码四档原价结构：揭示进阶 380GB 比高端 800GB 更低的反直觉单价倒挂，横比五家买断包定位与缺乏年付的应对策略。",
    "volume": "VOL.01",
    "category": "品牌深度评测",
    "primaryKeyword": "飞V 评测与套餐",
    "datePublished": "2026-12-27",
    "dateModified": "2026-12-27",
    "summary": "解析飞V无年付、无优惠码的高容量月付体系，指出 380GB 与 800GB 的价格倒挂规律，并定位 130GB 买断包在五家横比中的坐标。",
    "relatedBrands": [
      "feiv"
    ]
  },
  {
    "id": "ART-024",
    "slug": "provider-dossier-kexinyun-analysis",
    "title": "可信云 归档套餐结构、VLESS 协议适配与适用人群剖析",
    "description": "围绕可信云两档原价方案展开测算：折算 ¥25 基础版与 ¥96 年费礼包的日均额度，检视 ¥96/60GB 基准带定位与速界 ¥6 差额取舍。",
    "volume": "VOL.01",
    "category": "品牌深度评测",
    "primaryKeyword": "可信云 评测与套餐",
    "datePublished": "2026-12-27",
    "dateModified": "2026-12-27",
    "summary": "解析可信云两档标准结构与日均流量配额，将其放入全站 ¥96 年付锚点带与速界横向对照，并理清双码分离核验及入口保管要点。",
    "relatedBrands": [
      "kexinyun"
    ]
  },
  {
    "id": "ART-025",
    "slug": "provider-dossier-muguangjiasu-analysis",
    "title": "暮光加速 归档套餐结构、VLESS 协议适配与适用人群剖析",
    "description": "全面解剖暮光加速无券码四象限矩阵：拆解 ¥20/120GB 与 ¥40/300GB 月付竞争力，辨清 70GB/年共享池与多付 ¥110 买断永久额度的逻辑。",
    "volume": "VOL.01",
    "category": "品牌深度评测",
    "primaryKeyword": "暮光加速 评测与套餐",
    "datePublished": "2026-12-27",
    "dateModified": "2026-12-27",
    "summary": "解析暮光加速四类周期全覆盖格局，对比 ¥20 与 ¥40 月付在目录里的容量优势，厘清共享年池与永久买断包之间的 ¥110 溢价价值。",
    "relatedBrands": [
      "muguangjiasu"
    ]
  },
  {
    "id": "ART-026",
    "slug": "provider-dossier-tiziyun-analysis",
    "title": "梯子云 归档套餐结构、VLESS 协议适配与适用人群剖析",
    "description": "逐档核算梯子云四款在录套餐的纯原价、每GB开销、升级边际成本与回本节点，结合IEPL与IPLC专线及VLESS单协议要求，给出轻度备用、均衡办公与大流量用户的适配参考。",
    "volume": "VOL.01",
    "category": "品牌深度评测",
    "primaryKeyword": "梯子云 评测与套餐",
    "datePublished": "2026-12-27",
    "dateModified": "2026-12-27",
    "summary": "梯子云在站内名录排第18位，无公开优惠码，全部四档方案均按纯原价核算。本文从月付差价斜率、¥89年付保活档的竞争坐标及¥169买断包回本门槛切入，梳理其专线协议兼容边界与不同用网节奏下的选择思路。",
    "relatedBrands": [
      "tiziyun"
    ]
  },
  {
    "id": "ART-027",
    "slug": "provider-dossier-langwang-analysis",
    "title": "浪网 归档套餐结构、VLESS/Trojan 协议适配与适用人群剖析",
    "description": "完整拆解浪网四款纯原价方案、精确单GB账本与BGP多线专线出口定位，重点剖析其VLESS与Trojan双协议在后十名名录中的独有适配优势，以及180GB买断包的低单价竞争力。",
    "volume": "VOL.01",
    "category": "品牌深度评测",
    "primaryKeyword": "浪网 评测与套餐",
    "datePublished": "2026-12-27",
    "dateModified": "2026-12-27",
    "summary": "浪网在2027机场百科位列第19名，无公开优惠码，四档资费统一按纯原价呈现。它既是第11至20位中唯一同时覆盖VLESS与Trojan双协议的条目，也凭借¥239/180GB拿下了后半区买断包的最低每GB原价。",
    "relatedBrands": [
      "langwang"
    ]
  },
  {
    "id": "ART-028",
    "slug": "provider-dossier-bianyuanjiedian-analysis",
    "title": "边缘节点 归档套餐结构、VLESS 协议适配与适用人群剖析",
    "description": "拆解边缘节点仅有的两款纯原价方案，揭示其月付与年付每GB成本几乎重合的反常识特征，厘清优惠码 xk808 与邀请标识 mLLL6h6F 的填写区别，并给出轻度选型建议。",
    "volume": "VOL.01",
    "category": "品牌深度评测",
    "primaryKeyword": "边缘节点 评测与套餐",
    "datePublished": "2026-12-27",
    "dateModified": "2026-12-27",
    "summary": "边缘节点排在2027机场百科第20位，产品线极简，只保留标准120GB（¥22/月）与年付45GB/月（¥98/年）两款方案。本文全程以纯原价核算，剖析两档单价几乎相等的账面特点、优惠口令与邀请标识的区分，以及轻度场景的实操边界。",
    "relatedBrands": [
      "bianyuanjiedian"
    ]
  },
  {
    "id": "ART-029",
    "slug": "macos-clash-verge-rev-guide",
    "title": "macOS Clash Verge Rev 安装、权限授权与规则更新指南",
    "description": "面向 Apple Silicon 与 Intel 芯片 Mac 用户，梳理 Clash Verge Rev 选包、Gatekeeper 安全放行、守护服务授权、订阅拉取及自定义规则覆写保护，附系统代理异常断网恢复路径。",
    "volume": "VOL.03",
    "category": "实操配置教程",
    "primaryKeyword": "macOS Clash 配置",
    "datePublished": "2026-12-27",
    "dateModified": "2026-12-27",
    "summary": "在 macOS 上部署开源代理桌面客户端，最容易卡住新手的往往不是填订阅，而是芯片架构选包、系统安全拦截、增强模式提权以及远端刷新冲掉个人规则。本文按安装、授权、更新与应急恢复四段拆解完整操作链路。",
    "relatedBrands": []
  },
  {
    "id": "ART-030",
    "slug": "windows-v2rayn-xray-singbox-guide",
    "title": "Windows v2rayN 切换 Xray 与 sing-box 双核心实战说明",
    "description": "讲解 Windows 环境下 v2rayN 的前端调度原理，横向对照 Xray 与 sing-box 两个核心的协议覆盖、虚拟网卡机制与切换步骤，并整理核心丢失、端口撞车与规则失效的快速回退方案。",
    "volume": "VOL.03",
    "category": "实操配置教程",
    "primaryKeyword": "v2rayN 使用教程",
    "datePublished": "2026-12-27",
    "dateModified": "2026-12-27",
    "summary": "v2rayN 的真正威力在于把图形管理外壳与底层代理核心彻底解耦。本文用对比表梳理 Xray 与 sing-box 在 Windows 上的分工差异，手把手说明默认核心映射、单节点切换、安全提权接管以及升级出错时的版本回退路径。",
    "relatedBrands": []
  },
  {
    "id": "ART-031",
    "slug": "android-flclash-setup-guide",
    "title": "Android 平台 FlClash 订阅导入、分应用代理与耗电优化",
    "description": "面向安卓手机用户的 FlClash 上手指南，拆解安装包来源核对、订阅导入、分应用路由范围设定以及后台续航调优要点。",
    "volume": "VOL.03",
    "category": "实操配置教程",
    "primaryKeyword": "FlClash 安卓教程",
    "datePublished": "2026-12-27",
    "dateModified": "2026-12-27",
    "summary": "梳理 FlClash 在安卓设备上的部署顺序、分应用黑白名单思路及续航优化手段，帮助用户在移动端兼顾稳定性与电池表现。",
    "relatedBrands": []
  },
  {
    "id": "ART-032",
    "slug": "android-v2rayng-routing-guide",
    "title": "Android v2rayNG 自定义路由规则与本地绕过配置详解",
    "description": "讲解安卓老牌客户端 v2rayNG 的规则匹配顺序、局域网地址绕过、国内资源库更新以及常见自定义规则语法要点。",
    "volume": "VOL.03",
    "category": "实操配置教程",
    "primaryKeyword": "v2rayNG 路由配置",
    "datePublished": "2026-12-27",
    "dateModified": "2026-12-27",
    "summary": "剖析 v2rayNG 基于 Xray 内核的路由优先级逻辑，给出本土域名直连、内网段豁免与自定义规则排错的清晰操作路径。",
    "relatedBrands": [
      "jilianyun",
      "lingdongyun",
      "langwang"
    ]
  },
  {
    "id": "ART-033",
    "slug": "ios-shadowrocket-rules-guide",
    "title": "iOS Shadowrocket 小火箭分流策略组与订阅更新设置",
    "description": "讲解苹果 iOS 端 Shadowrocket 的订阅管理、配置模块分流、按需连接触发规则以及避免后台频繁刷新耗电的实用设置。",
    "volume": "VOL.03",
    "category": "实操配置教程",
    "primaryKeyword": "Shadowrocket 教程",
    "datePublished": "2026-12-27",
    "dateModified": "2026-12-27",
    "summary": "梳理 iOS 平台 Shadowrocket 从账户下载、配置模板导入到策略组切换与按需连接调优的完整路径，减少移动端折腾成本。",
    "relatedBrands": [
      "jilianyun",
      "lingdongyun",
      "langwang"
    ]
  },
  {
    "id": "ART-034",
    "slug": "ios-stash-policy-group-guide",
    "title": "iOS 与 macOS Stash 策略组编排与覆盖脚本基础入门",
    "description": "面向苹果双端用户的 Stash 入门指南，详解 YAML 策略组设计、无侵入覆写（Override）语法以及 iCloud 多端同步配置要点。",
    "volume": "VOL.03",
    "category": "实操配置教程",
    "primaryKeyword": "Stash 配置教程",
    "datePublished": "2026-12-27",
    "dateModified": "2026-12-27",
    "summary": "解析 Stash 在 iOS 与 macOS 双端沿用 Clash 生态配置的优势，演示用覆写文件替代直接修改原订阅的可维护思路。",
    "relatedBrands": [
      "jilianyun",
      "lingdongyun",
      "langwang"
    ]
  },
  {
    "id": "ART-035",
    "slug": "sing-box-json-outbound-basics",
    "title": "sing-box 跨平台核心配置文件结构与基础出站参数解析",
    "description": "面向希望理解底层配置的读者，拆解 sing-box JSON 文件的五大顶层模块、outbound 出站类型含义、route 规则匹配与校验方法。",
    "volume": "VOL.03",
    "category": "实操配置教程",
    "primaryKeyword": "sing-box 配置指南",
    "datePublished": "2026-12-27",
    "dateModified": "2026-12-27",
    "summary": "用清晰可读的模块化视角解读 sing-box 核心配置结构，帮助进阶用户读懂入站、出站、解析与路由四大环节的协作关系。",
    "relatedBrands": [
      "jilianyun",
      "lingdongyun",
      "langwang"
    ]
  },
  {
    "id": "ART-036",
    "slug": "hiddify-beginner-onboarding",
    "title": "Hiddify 跨平台新手上手流程与常见订阅格式兼容说明",
    "description": "介绍 Hiddify 在 Windows、macOS、Android 与 iOS 上的快速部署步骤、地区预设选项作用以及多格式订阅导入的兼容边界。",
    "volume": "VOL.03",
    "category": "实操配置教程",
    "primaryKeyword": "Hiddify 教程",
    "datePublished": "2026-12-27",
    "dateModified": "2026-12-27",
    "summary": "带新手快速走通 Hiddify 的首次地区设定、订阅导入与连接模式切换，同时说清哪些复杂 YAML 模板它无法完整还原。",
    "relatedBrands": [
      "jilianyun",
      "lingdongyun",
      "langwang"
    ]
  },
  {
    "id": "ART-037",
    "slug": "mihomo-kernel-update-safety",
    "title": "Mihomo 内核版本差异与安全升级回滚操作清单",
    "description": "讲解 Mihomo（原 Clash.Meta）正式版与测试分支的区别、内核升级前的配置备份动作、常见字段变更检查以及异常回滚流程。",
    "volume": "VOL.03",
    "category": "实操配置教程",
    "primaryKeyword": "Mihomo 内核指南",
    "datePublished": "2026-12-27",
    "dateModified": "2026-12-27",
    "summary": "帮助使用 Clash Verge Rev、FlClash 与 OpenClash 的读者区分内核分支风险，掌握可回滚的安全升级闭环。",
    "relatedBrands": []
  },
  {
    "id": "ART-038",
    "slug": "openclash-router-memory-tuning",
    "title": "软路由 OpenClash 运行内存控制与规则精简建议",
    "description": "针对内存 256MB 至 1GB 的 OpenWrt 软路由与硬路由环境，梳理 OpenClash 规则瘦身、地理库模式选择、日志限额与内核防崩溃技巧。",
    "volume": "VOL.03",
    "category": "实操配置教程",
    "primaryKeyword": "OpenClash 优化",
    "datePublished": "2026-12-27",
    "dateModified": "2026-12-27",
    "summary": "剖析路由器端运行 OpenClash 时内存飙升与频繁重启的常见诱因，给出按硬件内存档位分级的瘦身与稳定运行方案。",
    "relatedBrands": []
  },
  {
    "id": "ART-039",
    "slug": "clash-mi-mobile-experience",
    "title": "Clash Mi 移动端订阅管理与规则切换实用说明",
    "description": "介绍主打简洁高效的移动端工具 Clash Mi 的订阅导入、规则与全局模式切换、后台保活设置以及与同系工具的定位区分。",
    "volume": "VOL.03",
    "category": "实操配置教程",
    "primaryKeyword": "Clash Mi 教程",
    "datePublished": "2026-12-27",
    "dateModified": "2026-12-27",
    "summary": "拆解 Clash Mi 在手机端聚焦高频操作的设计特点，覆盖订阅整理、出站模式切换、分应用控制与日常更新维护要点。",
    "relatedBrands": [
      "jilianyun",
      "lingdongyun",
      "langwang"
    ]
  },
  {
    "id": "ART-040",
    "slug": "karing-cross-platform-overview",
    "title": "Karing 跨平台轻量客户端定位与常见协议适配边界",
    "description": "客观解析 Karing 作为跨平台 sing-box 轻量客户端的特色定位、多源订阅汇聚能力、规则模式取舍与常见协议兼容范围。",
    "volume": "VOL.03",
    "category": "实操配置教程",
    "primaryKeyword": "Karing 客户端",
    "datePublished": "2026-12-27",
    "dateModified": "2026-12-27",
    "summary": "帮多设备用户看清 Karing 在手机与桌面间的统一操作优势、它与 Hiddify/Clash 系的差别以及哪些高级场景不适合强用。",
    "relatedBrands": [
      "jilianyun",
      "lingdongyun",
      "langwang"
    ]
  },
  {
    "id": "ART-041",
    "slug": "system-proxy-vs-tun-mode-deep-dive",
    "title": "系统代理与 TUN 虚拟网卡模式差异、适用场景与冲突排查",
    "description": "从流量接管层级、管理员权限需求、协议覆盖范围与典型冲突四个维度，透彻对比桌面端系统代理与 TUN 虚拟网卡模式。",
    "volume": "VOL.03",
    "category": "实操配置教程",
    "primaryKeyword": "TUN 模式教程",
    "datePublished": "2026-12-27",
    "dateModified": "2026-12-27",
    "summary": "厘清桌面客户端最容易混淆的两种流量接管机制，帮你判断何时用轻量系统代理就足够、何时才真正需要请出虚拟网卡。",
    "relatedBrands": []
  },
  {
    "id": "ART-042",
    "slug": "dns-leak-prevention-fundamentals",
    "title": "代理客户端 DNS 分流原理与常见域名污染应对方法",
    "description": "用通俗语言拆解域名解析在代理分流中的角色、Fake-IP 与 Redir-Host 机制差别、本土与海外 DNS 分工以及减少泄漏与污染的实用检查。",
    "volume": "VOL.03",
    "category": "实操配置教程",
    "primaryKeyword": "代理 DNS 配置",
    "datePublished": "2026-12-27",
    "dateModified": "2026-12-27",
    "summary": "厘清为什么光配好节点还不够，掌握本土加密上游与远端可信解析的协同分工，快速识别因解析错误引发的网页慢与规则失效。",
    "relatedBrands": []
  },
  {
    "id": "ART-043",
    "slug": "local-lan-and-campus-auth-bypass",
    "title": "开启代理后局域网打印与校园网认证失效的绕过配置",
    "description": "解决开启桌面或手机代理后出现的打印机失联、NAS 挂载失败、路由器后台进不去与校园网/酒店 Wi-Fi 认证页弹不出问题。",
    "volume": "VOL.03",
    "category": "实操配置教程",
    "primaryKeyword": "局域网绕过配置",
    "datePublished": "2026-12-27",
    "dateModified": "2026-12-27",
    "summary": "汇总内网地址段、保留后缀与认证页触发机制，用最小化例外清单同时保障办公室打印、家庭存储与公共网络登录顺畅。",
    "relatedBrands": []
  },
  {
    "id": "ART-044",
    "slug": "terminal-cli-proxy-env-setup",
    "title": "命令行工具 Git、npm 与 curl 走本地代理环境变量指南",
    "description": "面向开发者与效率用户，详解不用常开 TUN 也能让终端、Git、npm、pip 与 curl 按需走本地监听端口的环境变量配置、内网排除与撤销方法。",
    "volume": "VOL.03",
    "category": "实操配置教程",
    "primaryKeyword": "终端代理设置",
    "datePublished": "2026-12-27",
    "dateModified": "2026-12-27",
    "summary": "对比按窗口注入会话变量、单工具专属配置与全机虚拟网卡三种思路的利弊，给出跨桌面终端的按需开关、排除清单与清理习惯。",
    "relatedBrands": []
  },
  {
    "id": "ART-045",
    "slug": "subscription-converter-privacy-risk",
    "title": "谨慎使用第三方在线订阅转换服务的隐私风险与替代方案",
    "description": "拆解将个人订阅链接粘贴进陌生在线转换网站带来的凭证泄露、节点替换与流量盗刷风险，并提供更安全的本地与原生替代路线。",
    "volume": "VOL.03",
    "category": "实操配置教程",
    "primaryKeyword": "订阅转换安全",
    "datePublished": "2026-12-27",
    "dateModified": "2026-12-27",
    "summary": "解释为什么一条订阅 URL 等同于你的账户钥匙，帮读者远离不明在线转换后端，掌握零外泄的原生导入与本地转换办法。",
    "relatedBrands": []
  },
  {
    "id": "ART-046",
    "slug": "ipv6-routing-conflicts-troubleshooting",
    "title": "家庭宽带开启 IPv6 后代理分流异常的排查思路",
    "description": "剖析家庭宽带与手机网络启用 IPv6 双栈后引发的代理绕过、网页加载转圈与 DNS AAAA 记录干扰问题，给出分步验证与恢复方案。",
    "volume": "VOL.03",
    "category": "实操配置教程",
    "primaryKeyword": "IPv6 代理排查",
    "datePublished": "2026-12-27",
    "dateModified": "2026-12-27",
    "summary": "讲解为什么双栈环境下有时「规则明明对了却依然直连或卡顿」，帮助用户先定位再按需调整客户端 IPv6 策略。",
    "relatedBrands": []
  },
  {
    "id": "ART-047",
    "slug": "mobile-battery-and-keepalive-tuning",
    "title": "移动端常驻代理耗电偏高时的后台保活与测速频率调整",
    "description": "面向 iOS 与 Android 日常用户，拆解手机挂代理发热掉电的四大元凶，给出测速间隔、规则精简、日志开关与系统保活的折中调优方法。",
    "volume": "VOL.03",
    "category": "实操配置教程",
    "primaryKeyword": "手机代理省电",
    "datePublished": "2026-12-27",
    "dateModified": "2026-12-27",
    "summary": "告别「一开代理手机发烫、一关省电后台就被杀」的两难，用最小改动找出真正偷走电量的高频探测与冗余接管源。",
    "relatedBrands": []
  },
  {
    "id": "ART-048",
    "slug": "official-client-download-verification",
    "title": "核验开源代理客户端官方发布源与 SHA-256 校验和步骤",
    "description": "面向普通读者与进阶用户的客户端安全下载清单，详解如何识别高仿下载站、核对官方开源仓库、运行 SHA-256 校验以及避免网盘搬运包风险。",
    "volume": "VOL.03",
    "category": "实操配置教程",
    "primaryKeyword": "客户端安全下载",
    "datePublished": "2026-12-27",
    "dateModified": "2026-12-27",
    "summary": "在下载任何代理客户端前多花三十秒做来源与摘要核验，彻底挡住夹带木马、广告或盗取订阅凭证的假冒安装包。",
    "relatedBrands": []
  },
  {
    "id": "ART-049",
    "slug": "windows-firewall-and-antivirus-false-positive",
    "title": "Windows 防火墙与安全软件误拦截代理核心的合规处理",
    "description": "讲解 Windows 防火墙与杀毒软件拦截开源代理核心或守护进程时的冷静核验流程、最小范围放行原则以及避免全局关闭防护的安全底线。",
    "volume": "VOL.03",
    "category": "实操配置教程",
    "primaryKeyword": "代理核心被拦截",
    "datePublished": "2026-12-27",
    "dateModified": "2026-12-27",
    "summary": "拒绝「一遇弹窗就把杀软全关」的粗暴做法，给出先验来源、再做单文件与最小端口放行的合规排障路径。",
    "relatedBrands": []
  },
  {
    "id": "ART-050",
    "slug": "macos-network-extension-reset",
    "title": "macOS 代理退出后网页打不开的残留网络配置恢复方法",
    "description": "面向 Mac 用户的应急恢复手册，排查代理客户端异常退出、卸载或系统升级后留下的 HTTP/SOCKS 代理勾选、DNS 残留与虚拟网卡路由故障。",
    "volume": "VOL.03",
    "category": "实操配置教程",
    "primaryKeyword": "macOS 代理残留",
    "datePublished": "2026-12-27",
    "dateModified": "2026-12-27",
    "summary": "用从易到难的四步复位清单，帮 Mac 用户在不重装系统、不丢失数据的前提下迅速清除代理退出后的残留网络异常。",
    "relatedBrands": []
  }
];
