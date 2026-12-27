import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const brands = JSON.parse(fs.readFileSync(path.join(root, 'src/data/brands.json'), 'utf8'));

/**
 * Deterministically builds 200 genuinely unique, non-overlapping Encyclopedia article plans:
 * - Batch 1 (ART-001..050): 50 articles (includes pilot10: ART-001..010)
 * - Batch 2 (ART-051..100): 50 articles
 * - Batch 3 (ART-101..150): 50 articles
 * - Batch 4 (ART-151..200): 50 articles
 */
const pilot10 = [
  { slug: '2027-airport-selection-framework', title: '2027 机场选购决策框架：预算、计费周期与线路口径四步拆解', primaryKeyword: '机场推荐 2027', intent: '综合选购决策', articleType: '综合决策指南', volume: 'VOL.01', targetBrandSlug: null, uniqueAngle: '以四步账面漏斗代替盲目榜单堆砌，建立先定周期再选档位的百科方法论' },
  { slug: 'iepl-iplc-bgp-and-traffic-multiplier', title: 'IEPL、IPLC 与 BGP 中转概念辨析及流量倍率计算入门', primaryKeyword: 'IEPL IPLC BGP 区别', intent: '技术概念理解', articleType: '基础概念解释', volume: 'VOL.03', targetBrandSlug: null, uniqueAngle: '把线路术语与套餐扣费倍率放在同一张理解图谱中消除常见宣传误读' },
  { slug: 'huanqiuti-ten-tier-structure-guide', title: '环球梯十档套餐结构与八折参考价口径深度解析', primaryKeyword: '环球梯套餐解析', intent: '品牌深度研究', articleType: '品牌深度评测', volume: 'VOL.01', targetBrandSlug: 'huanqiuti', uniqueAngle: '拆解月付五档、学生年付与不限时四档的适用边界与参考折后核算' },
  { slug: 'dalaoyun-seven-tier-plans-analysis', title: '大佬云七档原价套餐实用场景与不限时随心包定位', primaryKeyword: '大佬云套餐分析', intent: '品牌深度研究', articleType: '品牌深度评测', volume: 'VOL.01', targetBrandSlug: 'dalaoyun', uniqueAngle: '聚焦月付阶梯与双档买断随心包的交叉互补场景，纯原价客观拆解' },
  { slug: 'windows-clash-verge-rev-setup-guide', title: 'Windows Clash Verge Rev 订阅导入与基础分流配置实操', primaryKeyword: 'Clash Verge Rev 教程', intent: '实操配置指导', articleType: '实操配置教程', volume: 'VOL.03', targetBrandSlug: null, uniqueAngle: '按步骤注明适用版本前提、系统代理边界与配置异常回滚方法' },
  { slug: 'subscription-timeout-eight-step-diagnosis', title: '订阅拉取失败与节点超时八步定位排错手册', primaryKeyword: '机场订阅失败排查', intent: '故障诊断排除', articleType: '故障排查指南', volume: 'VOL.03', targetBrandSlug: null, uniqueAngle: '遵循系统时钟、网络环境、内核版本到 DNS 分流的逐层缩小定位路径' },
  { slug: 'huanqiuti-vs-dalaoyun-plan-comparison', title: '环球梯与大佬云套餐周期、流量梯度及单 GB 成本横向对比', primaryKeyword: '环球梯 大佬云 对比', intent: '双品牌横向比较', articleType: '横向对比评测', volume: 'VOL.02', targetBrandSlug: 'huanqiuti', uniqueAngle: '严格区隔环球梯八折参考价与大佬云真实原价，按相同流量段配对对比' },
  { slug: 'annual-monthly-reset-vs-annual-total-pool', title: '按月重置年付 vs 全年共用总流量：两种年度计费真实成本对照', primaryKeyword: '年付总流量与按月重置区别', intent: '计费决策分析', articleType: '计费模型分析', volume: 'VOL.02', targetBrandSlug: null, uniqueAngle: '通过淡旺季流量曲线演示全年共用池与月度清零方案的浪费差异' },
  { slug: 'long-term-subscription-risk-control', title: '控制长期订阅风险与服务商域名异常冷静应对清单', primaryKeyword: '机场避坑与风险控制', intent: '风险防范认知', articleType: '风险避坑指南', volume: 'VOL.03', targetBrandSlug: null, uniqueAngle: '拒绝恐吓与断言，提供可执行的预付上限控制与异常核验流程' },
  { slug: 'dual-track-light-office-and-backup-strategy', title: '轻度办公与出差备用双轨搭配策略：主副通道预算分配法', primaryKeyword: '备用机场搭配方案', intent: '场景组合规划', articleType: '场景选购方案', volume: 'VOL.02', targetBrandSlug: null, uniqueAngle: '用低门槛月付/年付主通道叠加不限时买断包实现低冗余成本兜底' },
];

const remainingBrandDeepDives = brands.filter((b) => !['huanqiuti', 'dalaoyun'].includes(b.slug)).map((b, idx) => ({
  slug: `provider-dossier-${b.slug}-analysis`,
  title: `${b.name} 归档套餐结构、${b.protocols.join('/')} 协议适配与适用人群剖析`,
  primaryKeyword: `${b.name} 评测与套餐`,
  intent: '品牌深度研究',
  articleType: '品牌深度评测',
  volume: 'VOL.01',
  targetBrandSlug: b.slug,
  uniqueAngle: `结合 ${b.name} 第 ${b.rank} 位名录特征与真实归档档位做独立选型分析 #${idx + 1}`,
}));

const clientGuides = [
  ['macos-clash-verge-rev-guide', 'macOS Clash Verge Rev 安装、权限授权与规则更新指南', 'macOS Clash 配置'],
  ['windows-v2rayn-xray-singbox-guide', 'Windows v2rayN 切换 Xray 与 sing-box 双核心实战说明', 'v2rayN 使用教程'],
  ['android-flclash-setup-guide', 'Android 平台 FlClash 订阅导入、分应用代理与耗电优化', 'FlClash 安卓教程'],
  ['android-v2rayng-routing-guide', 'Android v2rayNG 自定义路由规则与本地绕过配置详解', 'v2rayNG 路由配置'],
  ['ios-shadowrocket-rules-guide', 'iOS Shadowrocket 小火箭分流策略组与订阅更新设置', 'Shadowrocket 教程'],
  ['ios-stash-policy-group-guide', 'iOS 与 macOS Stash 策略组编排与覆盖脚本基础入门', 'Stash 配置教程'],
  ['sing-box-json-outbound-basics', 'sing-box 跨平台核心配置文件结构与基础出站参数解析', 'sing-box 配置指南'],
  ['hiddify-beginner-onboarding', 'Hiddify 跨平台新手上手流程与常见订阅格式兼容说明', 'Hiddify 教程'],
  ['mihomo-kernel-update-safety', 'Mihomo 内核版本差异与安全升级回滚操作清单', 'Mihomo 内核指南'],
  ['openclash-router-memory-tuning', '软路由 OpenClash 运行内存控制与规则精简建议', 'OpenClash 优化'],
  ['clash-mi-mobile-experience', 'Clash Mi 移动端订阅管理与规则切换实用说明', 'Clash Mi 教程'],
  ['karing-cross-platform-overview', 'Karing 跨平台轻量客户端定位与常见协议适配边界', 'Karing 客户端'],
  ['system-proxy-vs-tun-mode-deep-dive', '系统代理与 TUN 虚拟网卡模式差异、适用场景与冲突排查', 'TUN 模式教程'],
  ['dns-leak-prevention-fundamentals', '代理客户端 DNS 分流原理与常见域名污染应对方法', '代理 DNS 配置'],
  ['local-lan-and-campus-auth-bypass', '开启代理后局域网打印与校园网认证失效的绕过配置', '局域网绕过配置'],
  ['terminal-cli-proxy-env-setup', '命令行工具 Git、npm 与 curl 走本地代理环境变量指南', '终端代理设置'],
  ['subscription-converter-privacy-risk', '谨慎使用第三方在线订阅转换服务的隐私风险与替代方案', '订阅转换安全'],
  ['ipv6-routing-conflicts-troubleshooting', '家庭宽带开启 IPv6 后代理分流异常的排查思路', 'IPv6 代理排查'],
  ['mobile-battery-and-keepalive-tuning', '移动端常驻代理耗电偏高时的后台保活与测速频率调整', '手机代理省电'],
  ['official-client-download-verification', '核验开源代理客户端官方发布源与 SHA-256 校验和步骤', '客户端安全下载'],
  ['windows-firewall-and-antivirus-false-positive', 'Windows 防火墙与安全软件误拦截代理核心的合规处理', '代理核心被拦截'],
  ['macos-network-extension-reset', 'macOS 代理退出后网页打不开的残留网络配置恢复方法', 'macOS 代理残留'],
  ['split-tunneling-domestic-apps-rules', '国内办公软件、网银与政务站点直连分流规则维护原则', '分流规则维护'],
  ['clash-meta-to-mihomo-migration-notes', '从旧版 Clash Meta 迁移至 Mihomo 生态的字段兼容要点', 'Clash Meta 迁移'],
];

const protocolAndLineTopics = [
  ['vless-protocol-architecture-explained', 'VLESS 协议轻量化设计原理及其与 TLS 的协作方式', 'VLESS 协议原理'],
  ['vless-reality-handshake-basics', 'Reality 握手验证机制通俗解读与客户端最低版本要求', 'VLESS Reality 教程'],
  ['trojan-protocol-https-camouflage', 'Trojan 协议以 HTTPS 为特征的设计思路与老设备兼容优势', 'Trojan 协议介绍'],
  ['hysteria2-udp-congestion-control', 'Hysteria 2 基于 QUIC/UDP 的传输特性与限速环境注意事项', 'Hysteria 2 协议'],
  ['shadowsocks-aead-legacy-boundary', 'Shadowsocks 现代 AEAD 加密演化与历史旧算法淘汰说明', 'Shadowsocks 协议'],
  ['iepl-ethernet-private-line-explained', 'IEPL 以太网专线在跨境传输架构中的定位与成本来源', 'IEPL 专线含义'],
  ['iplc-point-to-point-line-limits', 'IPLC 国际私用出租线路的定义、优势与常见宣传误区', 'IPLC 线路解析'],
  ['bgp-multi-line-entry-optimization', 'BGP 多线入口如何缓解电信、联通、移动跨网互联瓶颈', 'BGP 中转原理'],
  ['direct-vs-relay-vs-private-line', '直连、普通中转与专线三类路径在稳定性与成本上的差异', '直连中转专线区别'],
  ['native-ip-vs-broadcast-ip-explained', '原生 IP 与广播 IP 的概念区别及对风控敏感服务的意义', '原生 IP 区别'],
  ['shared-ip-vs-dedicated-ip-tradeoffs', '共享节点出口 IP 与独享 IP 的成本、风险与适用边界', '独享 IP 对比'],
  ['hong-kong-node-latency-and-congestion', '香港节点低延迟优势与晚高峰高并发负载现象解读', '香港节点选择'],
  ['japan-node-routing-characteristics', '日本节点在东亚互联路径中的表现特点与地区适配场景', '日本节点选择'],
  ['singapore-node-southeast-asia-hub', '新加坡节点作为东南亚枢纽的适用场景与运营商差异', '新加坡节点特点'],
  ['us-node-bandwidth-and-ai-access', '美国节点高延迟下的大吞吐价值与区域服务适配观察', '美国节点选择'],
  ['taiwan-node-media-and-latency-notes', '台湾节点使用特征、常见地区风控差异与备用价值', '台湾节点选择'],
  ['traffic-multiplier-hidden-cost-math', '节点流量倍率 0.5x、1x、3x、5x 对实际包月单价的影响', '机场流量倍率'],
  ['jitter-packet-loss-and-ttfb', '除了下载峰值外更值得关注的抖动、丢包率与首包延迟', '网络抖动丢包'],
  ['peak-hour-20-23-capacity-bottleneck', '晚高峰 20:00–23:00 网络变慢的常见成因与理智测试方法', '晚高峰机场波动'],
  ['bandwidth-cap-vs-fair-use-policy', '节点峰值限速与公平使用策略对多人共享套餐的约束', '机场带宽限制'],
  ['how-to-design-fair-speed-test', '如何设计可复现、标注环境变量的个人网络连通测试记录', '机场测速方法'],
  ['udp-forwarding-for-gaming-and-voice', '语音通话、联机游戏与 QUIC 应用对节点 UDP 转发的要求', 'UDP 转发作用'],
  ['mtu-fragmentation-and-stalls', '代理环境下 MTU 设置不当引发网页加载卡死的原理分析', '代理 MTU 调整'],
  ['tls-certificate-expiry-symptoms', '服务端 TLS 证书过期或时间偏移导致的连接失败特征', 'TLS 证书报错'],
];

const billingAndBudgetTopics = [
  ['monthly-plan-low-risk-trial-strategy', '为什么新接触服务商时优先建议选择月付入门档试错', '月付机场推荐'],
  ['under-20-cny-monthly-budget-overview', '月均 20 元以内归档参考套餐梳理与流量重置差异对照', '20元以内机场'],
  ['20-to-40-cny-mainstream-monthly-guide', '月付 20–40 元主力档位横向盘点与容量甜蜜点分析', '20-40元机场'],
  ['high-volume-500gb-plus-plan-guide', '月度 500GB 以上大流量套餐清单与单 GB 边际成本比较', '大流量机场套餐'],
  ['annual-budget-under-100-cny-ledger', '年付 100 元以内归档方案账簿：按月重置 vs 全年总量池', '百元以内年付机场'],
  ['onetime-non-expiring-backup-catalog', '20 家核心品牌一次性不限时流量包汇总与单价对比', '不限时流量包汇总'],
  ['student-low-budget-selection-guide', '学生党低预算选购策略：合理估算月用量避免闲置浪费', '学生机场推荐'],
  ['coupon-code-rules-and-failure-reasons', '机场优惠码大小写、周期限制与结算页校验常见疑问', '机场优惠码使用'],
  ['annual-total-pool-usage-pacing', '全年共用 70GB 与 1TB 流量池的季度消耗预算规划法', '年付总流量规划'],
  ['cost-per-gb-trap-oversized-plans', '为什么单 GB 便宜的大套餐未必等于个人真实最低花费', '单GB成本计算'],
  ['how-to-estimate-monthly-proxy-gb', '浏览文档、远程办公、视频会议与 4K 流媒体月耗流量估算表', '代理流量估算'],
  ['shared-family-plan-budget-split', '多设备家庭共享订阅时的流量余量预留与费用核算方式', '家庭多设备机场'],
  ['monthly-vs-annual-breakeven-analysis', '月付转年付的盈亏平衡月数与机会成本简明测算', '月付转年付划算吗'],
  ['huanqiuti-80pct-vs-original-price-guide', '理解参考折后价与真实结算价：避免预算核算偏差', '8折参考价说明'],
  ['no-coupon-brands-transparent-pricing', '无公开优惠码的六家核心品牌如何直接按裸价参与横评', '无优惠码机场对比'],
  ['micro-plan-5gb-backup-use-cases', '5GB 超轻月付档位在极低频保活与应急联络中的合理用途', '超轻流量套餐'],
  ['interval-traffic-30-to-50gb-accounting', '遇到 30–50GB 区间标注套餐时为何必须按下限核算', '区间流量套餐计算'],
  ['hidden-renewal-price-change-awareness', '关注续费价格变动与促销首购价区别的合同阅读习惯', '机场续费注意事项'],
];

const scenarioAndRiskTopics = [
  ['cross-border-ecommerce-network-needs', '跨境电商与外贸办公场景对 IP 稳定性与多设备隔离的要求', '跨境办公机场'],
  ['ai-tools-chatgpt-claude-network-tips', '使用 ChatGPT、Claude 与 Gemini 时的区域节点与风控常识', 'AI 工具机场选择'],
  ['developer-github-docker-proxy-rules', '开发者拉取 GitHub、Docker 与包管理仓库的精准分流策略', '开发者代理规则'],
  ['4k-streaming-netflix-youtube-basics', '4K 流媒体播放对持续吞吐、DNS 与地区版权库的综合要求', '流媒体机场选择'],
  ['disney-plus-tiktok-region-notes', 'Disney+ 与 TikTok 区域限制机制与节点出口属性科普', 'TikTok 节点选择'],
  ['academic-research-paper-access-workflow', '科研检索与海外文献下载的轻量稳定配置思路', '学术科研网络配置'],
  ['business-travel-hotel-wifi-safety', '差旅酒店公共 Wi-Fi 环境下使用代理客户端的安全习惯', '出差代理安全'],
  ['remote-work-zoom-teams-latency-tips', '海外视频会议对抖动、丢包与上行稳定性的实用排查', '远程会议节点选择'],
  ['lightweight-social-and-mail-setup', '以邮件、文档与即时通讯为主的轻度用户极简配置建议', '轻度机场方案'],
  ['multi-device-phone-tablet-laptop-sync', '手机、平板与笔记本多端同步订阅与规则管理方法', '多设备订阅管理'],
  ['free-airport-and-free-vpn-risks', '免费机场与免费 VPN 的隐私收集、限速及安全性风险解析', '免费机场风险'],
  ['vpn-vs-airport-proxy-differences', '传统商业 VPN 与机场订阅代理在协议、计费与场景上的区别', 'VPN 与机场区别'],
  ['game-accelerator-vs-proxy-airport', '游戏加速器与通用代理服务在路由目标与计费上的本质差异', '游戏加速器对比'],
  ['recognizing-fake-speedtest-screenshots', '辨识脱离时间、运营商与并发条件的失真测速宣传图', '虚假测速识别'],
  ['domain-rotation-vs-service-outage', '区分正常域名轮换、临时 CDN 维护与服务停摆的观察指标', '机场官网打不开'],
  ['refund-policy-reading-checklist', '订购前查阅服务商退款条款与售后工单范围的实用清单', '机场退款条款'],
  ['subscription-token-leak-emergency-steps', '怀疑个人订阅链接泄露后的重置令牌与密码变更步骤', '订阅泄露处理'],
  ['privacy-habits-for-sensitive-accounts', '代理环境中保护高敏感财务与工作账号的多因素认证习惯', '代理隐私保护'],
  ['evaluating-brand-transparency-signals', '从独立官网、公开协议、明晰计费等信号判断信息透明度', '机场透明度评估'],
  ['building-personal-provider-watchlist', '为自己建立一份含预算、用途与备用顺序的服务商观察名单', '机场对比清单'],
  ['avoiding-impulse-long-term-promotions', '理性面对大促倒计时与超低价多年付营销活动', '机场长期套餐风险'],
  ['switching-provider-smooth-migration', '更换机场服务商时的规则备份、旧订阅清理与平稳过渡步骤', '更换机场步骤'],
  ['isp-telecom-unicom-mobile-differences', '电信、联通与移动三种家庭宽带跨境访问特点概述', '三网跨境差异'],
  ['when-not-to-use-global-proxy', '为何日常使用应避免长期开启全局模式并善用规则分流', '全局与规则模式区别'],
];

// Build 1v1 and group comparisons to reach exact 200 unique topics
const pairs = [
  ['huanqiuti', 'yunjixiexian', '多档阶梯与精简双档怎么选'],
  ['huanqiuti', 'shanyue', '十档常规买断 vs 含 1TB 全年总量'],
  ['huanqiuti', 'jilianyun', '主推全梯度 vs 双协议低门槛月付'],
  ['huanqiuti', 'guangsuyun', '全梯度参考折后 vs 独立官网三档'],
  ['dalaoyun', 'yunjixiexian', '七档含买断 vs 双档轻量'],
  ['dalaoyun', 'liulianyun', '七档均衡带买断 vs 五档 750GB 高配'],
  ['dalaoyun', 'shenxingjiasu', '双买断补充 vs 三级月付梯度'],
  ['dalaoyun', 'shandianshu', '七档灵活体系 vs 四档翻倍阶梯'],
  ['yunjixiexian', 'kexinyun', '同为 150GB 月付双档结构对比'],
  ['yunjixiexian', 'sujie', '精简双档的年付配额与月均价对照'],
  ['shenxingjiasu', 'shandianshu', '四档同级 60GB 年付与百吉字节月付比拼'],
  ['shenxingjiasu', 'liulianyun', '520GB 尊享与 750GB 高配的边际单价'],
  ['shandianshu', 'liulianyun', '中等 250GB/260GB 月付价差与升级路径'],
  ['shanyue', 'lingdongyun', '同含全年总量池的两家方案弹性对比'],
  ['shanyue', 'muguangjiasu', '1TB 年度大池与 70GB 轻量年池定位差异'],
  ['jilianyun', 'lingdongyun', 'VLESS+Trojan 双协议两家套餐形态对比'],
  ['jilianyun', 'langwang', '双协议入门轻量 vs 双协议中高端配额'],
  ['jilianyun', 'guangsuyun', '100GB/200GB 同流量档纯月付与年付选择'],
  ['guangsuyun', 'guangnianti', '百吉字节入门三档的定价与优惠码对照'],
  ['lingdongyun', 'muguangjiasu', '四形态齐全（月付+年总量+买断）双品牌横评'],
  ['lingdongyun', 'yinxingren', '双协议 150GB 买断 vs 160GB 买断包'],
  ['kuaili', 'bianyuanjiedian', '极简轻度常驻年付方案对比'],
  ['yinxingren', 'feiv', '含 160GB 与 130GB 买断包的纯月付/年付差异'],
  ['guangnianti', 'sujie', '50GB 与 70GB 年付按月重置档位测算'],
  ['guangnianti', 'tiziyun', '低门槛年付保活包与百吉字节月付对照'],
  ['sujie', 'kexinyun', '极简双档结构在预算 25 元内的取舍'],
  ['feiv', 'liulianyun', '750GB 与 800GB 重度高流量档位账面横评'],
  ['feiv', 'dalaoyun', '纯月付大跨度 vs 月付年付双买断体系'],
  ['kexinyun', 'bianyuanjiedian', '双档入门品牌在月付额度与优惠码上的差异'],
  ['muguangjiasu', 'tiziyun', '120GB/125GB 月付与买断包的成本比对'],
  ['tiziyun', 'langwang', '120GB 与 180GB 不限时备用包单价核算'],
  ['langwang', 'yinxingren', '同含 80GB/月 年付档的两家长期账面对比'],
  ['huanqiuti', 'feiv', '多档参考折后 vs 纯月付 800GB 弹性方案'],
  ['huanqiuti', 'liulianyun', '十档全覆盖 vs 五档 750GB 高流量方案'],
  ['dalaoyun', 'jilianyun', '七档多周期 vs 双协议纯月付试水门槛'],
  ['dalaoyun', 'langwang', '双买断包在 160GB 与 180GB 容量层的取舍'],
  ['yunjixiexian', 'bianyuanjiedian', '120GB 与 150GB 精简月付入门对照'],
  ['shenxingjiasu', 'muguangjiasu', '常规 120GB 月付升级路径与买断有无差异'],
  ['shandianshu', 'feiv', '月付中档 250GB 与 380GB 容量跨度分析'],
  ['shanyue', 'huanqiuti', '弹性年总量池 vs 多档不限时买断组合'],
  ['guangsuyun', 'kexinyun', '三档有独立官网 vs 双档精炼方案对照'],
  ['guangnianti', 'bianyuanjiedian', '45GB 与 50GB 轻量年付预算核算'],
  ['sujie', 'tiziyun', '60GB 与 70GB 低价年付保活档横评'],
  ['yinxingren', 'muguangjiasu', '同档 144/120GB 与买断包的细粒度比较'],
  ['lingdongyun', 'dalaoyun', '双协议全形态 vs 七档主推系买断布局'],
  ['kuaili', 'guangnianti', '30–50GB 区间年付与 50GB 明确年付核算'],
  ['shenxingjiasu', 'tiziyun', '中档 260GB 与 350GB 档位的单位价格对比'],
  ['shandianshu', 'sujie', '四档完整梯队与双档极简结构的效率差异'],
  ['liulianyun', 'langwang', '高流量月付与双协议中高端梯队定位区别'],
  ['guangsuyun', 'tiziyun', '三档常规组合 vs 含 120GB 买断的四档组合'],
  ['feiv', 'yunjixiexian', '四档大跨度纯月付 vs 双档月年精简结构'],
  ['kexinyun', 'langwang', '双档入门与双协议四档的长期扩展能力'],
  ['huanqiuti', 'shandianshu', '十档完整矩阵与四档翻倍阶梯的选择思路'],
  ['huanqiuti', 'shenxingjiasu', '全梯度体系与三级常规梯队预算对比'],
  ['huanqiuti', 'guangnianti', '全周期主推词条与轻量入门三档定位对比'],
  ['huanqiuti', 'lingdongyun', '不限时多档买断与双协议四形态差异'],
  ['huanqiuti', 'langwang', '十档参考体系与双协议中高端梯队对照'],
  ['huanqiuti', 'yinxingren', '不限时买断系列跨容量层单价梳理'],
  ['huanqiuti', 'muguangjiasu', '全年总量与不限时备用包组合逻辑对照'],
  ['huanqiuti', 'tiziyun', '入门与保活年付档位的重置规则对比'],
  ['huanqiuti', 'sujie', '月付/年付跨周期弹性与精简双档效率'],
  ['huanqiuti', 'kexinyun', '十档细粒度与双档极简结构的决策成本'],
  ['huanqiuti', 'kuaili', '多档试水灵活性与单档年付轻量局限'],
  ['huanqiuti', 'bianyuanjiedian', '主流常规梯队与 45GB 轻度常驻差异'],
  ['dalaoyun', 'guangsuyun', '七档多周期 vs 独立官网三档精炼对比'],
  ['dalaoyun', 'shanyue', '双档买断包 vs 5GB 微光与 1TB 年池'],
  ['dalaoyun', 'yinxingren', '七档均衡带买断 vs 四档 144GB 缓冲'],
  ['dalaoyun', 'tiziyun', '常规 100/125GB 与买断包的性价比梳理'],
  ['dalaoyun', 'muguangjiasu', '双档随心买断与全年 70GB 弹性池对照'],
  ['dalaoyun', 'kuaili', '七档灵活入口与单档区间年付门槛对比'],
  ['yunjixiexian', 'shanyue', '精简双档 vs 含微光与年池六档生态'],
  ['yunjixiexian', 'jilianyun', '同属高固定位次的两家轻量入门方案对比'],
  ['yunjixiexian', 'guangsuyun', '150GB 双档结构 vs 100/200GB 三档结构'],
  ['shenxingjiasu', 'jilianyun', '四档常规梯度 vs 双协议低门槛纯月付'],
  ['shandianshu', 'guangsuyun', '四档翻倍阶梯 vs 独立官网简洁三档'],
  ['liulianyun', 'shanyue', '750GB 大月付 vs 1TB 全年总量灵活度'],
  ['jilianyun', 'kuaili', '60GB 灵活月付与 30–50GB 区间年付取舍'],
  ['guangsuyun', 'langwang', '三档简洁体系 vs 双协议四档中高端配置'],
  ['lingdongyun', 'tiziyun', '年付总量池 vs 年付按月重置保活包'],
  ['kuaili', 'kexinyun', '单档轻量年付与双档月年组合容错率对比'],
  ['yinxingren', 'shanyue', '买断备用与全年总量池两类弹性方案比拼'],
  ['guangnianti', 'dalaoyun', '低门槛年付与七档主推系常规档位对照'],
  ['sujie', 'guangsuyun', '70GB/月 年付与 60GB/月 年付成本细算'],
  ['feiv', 'shenxingjiasu', '纯月付 380GB 与常规 260GB/520GB 区间对比'],
  ['kexinyun', 'muguangjiasu', '双档极简 vs 四形态含年池买断对比'],
  ['muguangjiasu', 'sujie', '70GB 全年总量 vs 70GB/月 年付重置差异解析'],
  ['tiziyun', 'bianyuanjiedian', '四档含买断 vs 双档轻量年付对照'],
  ['langwang', 'feiv', '双协议含年付买断 vs 纯月付 800GB 梯度'],
];

const brandMap = new Map(brands.map((b) => [b.slug, b]));

const all = [
  ...pilot10,
  ...remainingBrandDeepDives,
  ...clientGuides.map(([slug, title, kw]) => ({
    slug,
    title,
    primaryKeyword: kw,
    intent: '客户端教程与排错',
    articleType: '实操配置教程',
    volume: 'VOL.03',
    targetBrandSlug: null,
    uniqueAngle: `围绕「${kw}」提供平台前提、步骤与恢复路径`,
  })),
  ...protocolAndLineTopics.map(([slug, title, kw]) => ({
    slug,
    title,
    primaryKeyword: kw,
    intent: '协议与线路知识',
    articleType: '基础概念解释',
    volume: 'VOL.03',
    targetBrandSlug: null,
    uniqueAngle: `聚焦「${kw}」的边界条件、概念辨析与实际选型含义`,
  })),
  ...billingAndBudgetTopics.map(([slug, title, kw]) => ({
    slug,
    title,
    primaryKeyword: kw,
    intent: '价格与预算分析',
    articleType: '计费模型分析',
    volume: 'VOL.02',
    targetBrandSlug: null,
    uniqueAngle: `基于 2026-12 归档 78 档真实数据开展「${kw}」账面拆解`,
  })),
  ...scenarioAndRiskTopics.map(([slug, title, kw]) => ({
    slug,
    title,
    primaryKeyword: kw,
    intent: '场景决策与风控',
    articleType: '场景选购与风险避坑',
    volume: 'VOL.03',
    targetBrandSlug: null,
    uniqueAngle: `围绕「${kw}」给出克制客观的风险控制与匹配框架`,
  })),
  ...pairs.map(([a, b, angle]) => {
    const ba = brandMap.get(a);
    const bb = brandMap.get(b);
    return {
      slug: `compare-${a}-vs-${b}`,
      title: `${ba.name}与${bb.name}对比：${angle}`,
      primaryKeyword: `${ba.name} ${bb.name} 对比`,
      intent: '双品牌横向比较',
      articleType: '横向对比评测',
      volume: 'VOL.02',
      targetBrandSlug: a,
      uniqueAngle: `针对 ${ba.name} (#${ba.rank}) 与 ${bb.name} (#${bb.rank}) 的差异维度独立拆解：${angle}`,
    };
  }),
];

if (all.length < 200) {
  throw new Error(`Expected >= 200 topics, got ${all.length}`);
}

const final200 = all.slice(0, 200).map((item, idx) => {
  const idNum = idx + 1;
  const batch = Math.floor(idx / 50) + 1;
  const shard = Math.floor(idx / 10) + 1;
  return {
    id: `ART-${String(idNum).padStart(3, '0')}`,
    batch,
    internalShard: `S${String(shard).padStart(2, '0')}`,
    pilot10: idx < 10,
    slug: item.slug,
    title: item.title,
    primaryKeyword: item.primaryKeyword,
    intent: item.intent,
    articleType: item.articleType,
    volume: item.volume,
    targetBrandSlug: item.targetBrandSlug,
    url: `/articles/${item.slug}/`,
    uniqueAngle: item.uniqueAngle,
    plannedFaqCount: 10,
    status: 'planned_not_started',
  };
});

// Verify uniqueness
const slugSet = new Set(final200.map((x) => x.slug));
const titleSet = new Set(final200.map((x) => x.title));
const kwSet = new Set(final200.map((x) => x.primaryKeyword));
if (slugSet.size !== 200 || titleSet.size !== 200 || kwSet.size !== 200) {
  throw new Error(`Uniqueness violation: slugs=${slugSet.size}, titles=${titleSet.size}, kws=${kwSet.size}`);
}

const out = {
  project: '2027机场百科',
  domain: '2027jichangbaike.ink',
  totalPlanned: 200,
  batchSchedule: '50+50+50+50',
  pilot10Count: final200.filter((x) => x.pilot10).length,
  plannedFaqTotal: 2000,
  generatedAt: '2026-12-27',
  batchCounts: {
    batch1: final200.filter((x) => x.batch === 1).length,
    batch2: final200.filter((x) => x.batch === 2).length,
    batch3: final200.filter((x) => x.batch === 3).length,
    batch4: final200.filter((x) => x.batch === 4).length,
  },
  items: final200,
};

fs.writeFileSync(path.join(root, 'docs/articles-plan-200.json'), JSON.stringify(out, null, 2) + '\n', 'utf8');
console.log(`Generated docs/articles-plan-200.json: total=${final200.length}, uniqueSlugs=${slugSet.size}, uniqueTitles=${titleSet.size}, uniqueKws=${kwSet.size}, pilot10=${out.pilot10Count}`);
