export interface NavItem {
  label: string;
  href: string;
  volume?: string;
}

/**
 * 极简独立主导航：
 * - 不设置顶部统计碎片条
 * - 不设置任何单品牌专题式导航
 * - 「文章目录」与「问答中心」作为两个独立一级入口，桌面与移动端同步可见
 */
export const PRIMARY_NAV: NavItem[] = [
  { label: '首页', href: '/' },
  { label: '排行名录', href: '/rankings/' },
  { label: '品牌词典', href: '/providers/' },
  { label: '资费索引', href: '/pricing/' },
  { label: '文章目录', href: '/articles/' },
  { label: '问答中心', href: '/faq/' },
  { label: '分卷工具', href: '/tools/' },
];

export const TOPIC_VOLUMES = [
  {
    code: 'VOL.01',
    title: '客户端与系统适配',
    href: '/topics/clients/',
    desc: 'Clash Verge Rev、Mihomo、Shadowrocket、sing-box 与 v2rayN 等主流平台配置逻辑与订阅格式对照。',
  },
  {
    code: 'VOL.02',
    title: '线路架构与协议词条',
    href: '/topics/protocols/',
    desc: 'IEPL、IPLC、BGP 与 VLESS、Trojan、Hysteria 2 的技术边界、倍率含义与常见误区拆解。',
  },
  {
    code: 'VOL.03',
    title: '套餐计费与成本算法',
    href: '/topics/billing/',
    desc: '月付、年付月均折算、全年共用总流量与不限时买断包之间的真实账面成本比较框架。',
  },
  {
    code: 'VOL.04',
    title: '服务风险与避坑守则',
    href: '/topics/risks/',
    desc: '理性识别长期订阅风险、域名切换应对、退款条款核查及客观信息辨识要点。',
  },
];

export const TOOLS_INDEX = [
  {
    code: 'T-01',
    title: '单 GB 成本计算器',
    href: '/tools/cost-calculator/',
    desc: '按月付、年付按月重置、全年共用总量与一次性买断口径，计算真实单 GB 支出与月均开销。',
  },
  {
    code: 'T-02',
    title: '双品牌词条对照表',
    href: '/tools/compare/',
    desc: '任选 2–3 家核心品牌，并排查看排名口径、专线说明、协议、优惠码及起始参考方案。',
  },
  {
    code: 'T-03',
    title: '预算与周期筛选器',
    href: '/tools/budget-finder/',
    desc: '根据月均预算、流量需求与计费偏好，从 78 档归档参考套餐中实时匹配候选方案。',
  },
  {
    code: 'T-04',
    title: '客户端格式与兼容性速查',
    href: '/tools/client-matrix/',
    desc: '按操作系统与协议类型查询主流客户端特性，理清订阅格式与常用排查路径。',
  },
];

export const TELEGRAM_CONTACT = {
  handle: '@swbl1100',
  url: 'https://t.me/swbl1100',
  label: 'Telegram 联系',
};

/**
 * 8 个有实际用途的页脚内容区（>= 7 要求；零 RSS/Sitemap 入口）
 */
export const FOOTER_SECTIONS = {
  brandIdentity: {
    title: '百科概览',
    domain: '2027jichangbaike.ink',
    summary: '面向中文读者的分卷式机场百科、品牌档案词典与套餐账面成本参照站，坚持统一归档口径与克制透明的商业披露。',
  },
  rankingsCol: {
    title: '核心榜单与名录',
    links: [
      { label: '2027 综合排行名录', href: '/rankings/' },
      { label: '20 家品牌词典总表', href: '/providers/' },
      { label: '环球梯词条档案（#1）', href: '/providers/huanqiuti/' },
      { label: '大佬云词条档案（#2）', href: '/providers/dalaoyun/' },
      { label: '云界线词条档案（#3）', href: '/providers/yunjixiexian/' },
    ],
  },
  pricingCol: {
    title: '资费与决策工具',
    links: [
      { label: '78 档资费索引总表', href: '/pricing/' },
      { label: '单 GB 成本计算器', href: '/tools/cost-calculator/' },
      { label: '多品牌词条对照表', href: '/tools/compare/' },
      { label: '预算与周期筛选器', href: '/tools/budget-finder/' },
      { label: '客户端兼容性速查', href: '/tools/client-matrix/' },
    ],
  },
  topicsCol: {
    title: '技术卷目索引',
    links: [
      { label: '百科专题总览', href: '/topics/' },
      { label: '客户端与系统适配', href: '/topics/clients/' },
      { label: '线路架构与协议词条', href: '/topics/protocols/' },
      { label: '套餐计费与成本算法', href: '/topics/billing/' },
      { label: '服务风险与避坑守则', href: '/topics/risks/' },
    ],
  },
  readingCol: {
    title: '阅读与问答中心',
    links: [
      { label: '正式文章总目录', href: '/articles/' },
      { label: '全站问答中心（FAQ）', href: '/faq/' },
      { label: '站内词条检索', href: '/search/' },
      { label: '分卷工具总入口', href: '/tools/' },
    ],
  },
  governanceCol: {
    title: '编撰规范与声明',
    links: [
      { label: '编撰与排名方法论', href: '/methodology/' },
      { label: '商业合作与推广披露', href: '/disclosure/' },
      { label: '免责声明与口径边界', href: '/disclaimer/' },
      { label: '隐私政策说明', href: '/privacy/' },
    ],
  },
  contactCol: {
    title: '关于与联系',
    links: [
      { label: '关于 2027机场百科', href: '/about/' },
      { label: '联系与勘误反馈', href: '/contact/' },
    ],
  },
};
