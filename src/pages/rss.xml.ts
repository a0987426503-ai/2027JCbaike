import type { APIRoute } from 'astro';
import { BRANDS, PUBLISHED_ARTICLES } from '../lib/ssot';

const SITE = 'https://2027jichangbaike.ink';

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export const GET: APIRoute = () => {
  const items = [
    {
      title: '2027 综合排行名录',
      link: `${SITE}/rankings/`,
      desc: '20 家核心机场品牌统一持久化排位与参考方案速览。',
    },
    {
      title: '78 档资费索引总表',
      link: `${SITE}/pricing/`,
      desc: '月付、年付月均、全年总量与不限时买断包账面对照。',
    },
    ...PUBLISHED_ARTICLES.map((art) => ({
      title: art.title,
      link: `${SITE}/articles/${art.slug}/`,
      desc: art.summary,
    })),
    ...BRANDS.map((b) => ({
      title: `${b.name} 百科词条档案`,
      link: `${SITE}/providers/${b.slug}/`,
      desc: `${b.name}（第 ${b.rank} 名）归档套餐、协议属性与 10 条专属问答。`,
    })),
  ];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>2027机场百科</title>
    <link>${SITE}/</link>
    <description>青瓷词典 · 分卷式机场百科、品牌档案与资费成本参照库</description>
    <language>zh-CN</language>
    <atom:link href="${SITE}/rss.xml" rel="self" type="application/rss+xml"/>
${items
      .map(
        (it) => `    <item>
      <title>${escapeXml(it.title)}</title>
      <link>${it.link}</link>
      <guid>${it.link}</guid>
      <description>${escapeXml(it.desc)}</description>
      <pubDate>Sun, 27 Dec 2026 05:30:00 GMT</pubDate>
    </item>`,
      )
      .join('\n')}
  </channel>
</rss>
`;

  return new Response(xml, {
    headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' },
  });
};
