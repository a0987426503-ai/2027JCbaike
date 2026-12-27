import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const MASTER_PATH = process.env.MASTER_DIRECTIVE_PATH || '';
const EXPECTED_SHA256 = 'CB58058055A719561B228841FF5C124F90EC59B6AA581110FB815348CD7B6C33';
const PROJECT_ROOT = path.resolve(process.cwd());
const CORPUS_ROOT = process.env.HISTORICAL_CORPUS_ROOT || path.dirname(PROJECT_ROOT);

const OVERRIDE_AFFILIATE_URLS_20261220 = {
  jilianyun: 'https://vipmjj01.jlyvipaff.com/#/?code=jwCMOvQO',
  guangnianti: 'https://gnt001.gntvipaff.cc/#/?code=bB9oEFva',
};

const SEED_STRING = '2027jichangbaike.ink|PorcelainDictionary|2026-12-27-TASK01';

function seededShuffle(items, seedStr) {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const hash = crypto.createHash('sha256').update(`${seedStr}|${i}`).digest();
    const n = hash.readUInt32BE(0);
    const j = n % (i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function cleanCode(val) {
  return val.replace(/^`+|`+$/g, '').trim();
}

function parseMaster() {
  if (!MASTER_PATH || !fs.existsSync(MASTER_PATH)) {
    throw new Error('Set MASTER_DIRECTIVE_PATH to the local master directive file.');
  }
  const raw = fs.readFileSync(MASTER_PATH);
  const sha256 = crypto.createHash('sha256').update(raw).digest('hex').toUpperCase();
  if (sha256 !== EXPECTED_SHA256) {
    throw new Error(`Master SHA-256 mismatch: expected ${EXPECTED_SHA256}, got ${sha256}`);
  }
  const text = raw.toString('utf8');
  const lines = text.split(/\r?\n/);

  const s1Start = lines.findIndex((l) => l.includes('## 1. 20 家现役核心机场品牌全量档案'));
  const s2Start = lines.findIndex((l) => l.includes('## 2. 环球梯第 1 名核心主推权威 SSOT'));
  const s3Start = lines.findIndex((l) => l.includes('## 3. 全站 20 家核心品牌 78 档归档参考套餐全量清单'));
  const endS3 = lines.findIndex((l, i) => i > s3Start && l.startsWith('# 第十三部分'));

  if (s1Start < 0 || s2Start < 0 || s3Start < 0 || endS3 < 0) {
    throw new Error('Could not locate Part 12 SSOT tables in master directive');
  }

  // Parse 20 brands
  const brandRows = lines.slice(s1Start, s2Start).filter((l) => /^\|\s*\d+\s*\|/.test(l));
  if (brandRows.length !== 20) {
    throw new Error(`Expected 20 core brands, parsed ${brandRows.length}`);
  }

  const brandsRaw = brandRows.map((row) => {
    const cols = row.split('|').slice(1, -1).map((c) => c.trim());
    const name = cols[1];
    const slug = cleanCode(cols[2]);
    const officialCol = cols[4];
    const officialUrl = officialCol.startsWith('null') ? null : cleanCode(officialCol);
    const rawAffiliateUrl = cleanCode(cols[5]);
    const affiliateUrl = OVERRIDE_AFFILIATE_URLS_20261220[slug] || rawAffiliateUrl;
    const urlOverridden20261220 = Boolean(OVERRIDE_AFFILIATE_URLS_20261220[slug]);
    const inviteCodeMatch = affiliateUrl.match(/[?&]code=([^&]+)/i);
    const inviteCode = inviteCodeMatch ? inviteCodeMatch[1] : cleanCode(cols[6]);
    const couponCol = cleanCode(cols[7]);
    const couponCode = couponCol.startsWith('null') ? null : couponCol;
    const lineType = cols[8];
    const protocols = cols[9].split('+').map((p) => p.trim()).filter(Boolean);

    return {
      slug,
      name,
      lockRule: cleanCode(cols[3]),
      officialUrl,
      affiliateUrl,
      inviteCode,
      couponCode,
      lineType,
      protocols,
      discountPolicy: slug === 'huanqiuti' ? 'exclusive_80pct_reference' : 'original_price_only',
      urlSource: urlOverridden20261220 ? 'master_20261220_override' : 'master_part12_20261216',
      archiveSnapshot: '2026-12',
    };
  });

  // Generate fresh independent persisted ranking lock
  const bySlug = new Map(brandsRaw.map((b) => [b.slug, b]));
  const group4to6 = seededShuffle(['shenxingjiasu', 'liulianyun', 'shandianshu'], `${SEED_STRING}|4to6`);
  const fixedOccupied = new Set(['huanqiuti', 'dalaoyun', 'yunjixiexian', ...group4to6, 'shanyue', 'jilianyun', 'guangsuyun']);
  const rest11 = brandsRaw.map((b) => b.slug).filter((s) => !fixedOccupied.has(s));
  const group10to20 = seededShuffle(rest11, `${SEED_STRING}|10to20`);

  const orderedSlugs = [
    'huanqiuti',
    'dalaoyun',
    'yunjixiexian',
    ...group4to6,
    'shanyue',
    'jilianyun',
    'guangsuyun',
    ...group10to20,
  ];
  if (orderedSlugs.length !== 20 || new Set(orderedSlugs).size !== 20) {
    throw new Error('Ranking lock generation error: not 20 unique brands');
  }

  const rankMap = new Map(orderedSlugs.map((slug, idx) => [slug, idx + 1]));
  const lockLabels = new Map();
  lockLabels.set('huanqiuti', 'fixed_rank_1');
  lockLabels.set('dalaoyun', 'fixed_rank_2');
  lockLabels.set('yunjixiexian', 'fixed_rank_3');
  group4to6.forEach((s) => lockLabels.set(s, 'persisted_random_4_to_6'));
  lockLabels.set('shanyue', 'fixed_rank_7');
  lockLabels.set('jilianyun', 'fixed_rank_8');
  lockLabels.set('guangsuyun', 'fixed_rank_9');
  group10to20.forEach((s) => lockLabels.set(s, 'persisted_random_10_to_20'));

  const brands = orderedSlugs.map((slug) => {
    const b = bySlug.get(slug);
    return {
      rank: rankMap.get(slug),
      slug: b.slug,
      name: b.name,
      rankRule: lockLabels.get(slug),
      officialUrl: b.officialUrl,
      affiliateUrl: b.affiliateUrl,
      inviteCode: b.inviteCode,
      couponCode: b.couponCode,
      lineType: b.lineType,
      protocols: b.protocols,
      discountPolicy: b.discountPolicy,
      urlSource: b.urlSource,
      archiveSnapshot: b.archiveSnapshot,
    };
  });

  // Parse Huanqiuti 10 tiers
  const hqtRows = lines.slice(s2Start, s3Start).filter((l) => /^\|\s*环球/.test(l));
  if (hqtRows.length !== 10) {
    throw new Error(`Expected 10 Huanqiuti tiers, parsed ${hqtRows.length}`);
  }
  const hqtTiers = hqtRows.map((row, idx) => {
    const cols = row.split('|').slice(1, -1).map((c) => c.trim());
    const originalPriceCny = Number(cols[2].replace(/[^0-9.]/g, ''));
    const trafficGb = Number(cols[3].replace(/[^0-9.]/g, ''));
    if (originalPriceCny === 15) {
      throw new Error('Banned 15 CNY Huanqiuti plan detected in source!');
    }
    const cycleType = cols[1];
    const isAnnualTotalTraffic = cols[4].includes('全年共用');
    const resetRule = cols[4];
    return {
      id: `huanqiuti-tier-${String(idx + 1).padStart(2, '0')}`,
      brandSlug: 'huanqiuti',
      brandName: '环球梯',
      name: cols[0],
      cycleType,
      originalPriceCny,
      trafficGb,
      trafficBasis: isAnnualTotalTraffic
        ? 'annual_total'
        : cycleType === 'onetime'
          ? 'onetime_non_expiring'
          : 'monthly_reset',
      resetRule,
      sourceNote: cols[5],
      saleStatus: 'active_reference',
    };
  });

  // Parse all 78 plans
  const nameToBrand = new Map(brands.map((b) => [b.name, b]));
  const planRows = lines.slice(s3Start, endS3).filter((l) => /^\|\s*[^|]+\(#\d+\)\s*\|/.test(l));
  if (planRows.length !== 78) {
    throw new Error(`Expected 78 plans, parsed ${planRows.length}`);
  }

  const brandPlanCounter = new Map();
  const plans = planRows.map((row) => {
    const cols = row.split('|').slice(1, -1).map((c) => c.trim());
    const brandName = cols[0].replace(/\s*\(#\d+\)\s*$/, '').trim();
    const brand = nameToBrand.get(brandName);
    if (!brand) {
      throw new Error(`Unknown brand in 78-plan table: ${brandName}`);
    }
    const idx = (brandPlanCounter.get(brand.slug) || 0) + 1;
    brandPlanCounter.set(brand.slug, idx);

    const planName = cols[1];
    const cycleType = cols[2];
    const originalPriceCny = Number(cols[3].replace(/[^0-9.]/g, ''));
    const trafficGb = Number(cols[4].replace(/[^0-9.]/g, ''));
    const resetRule = cols[5];
    const isAnnualTotalTraffic = resetRule.includes('全年共用') || planName.includes('全年总量');
    const isMonthlyResetAnnual = cycleType === 'annual' && resetRule.includes('每月重计');

    let trafficBasis = 'monthly_reset';
    if (cycleType === 'onetime') {
      trafficBasis = 'onetime_non_expiring';
    } else if (isAnnualTotalTraffic) {
      trafficBasis = 'annual_total';
    } else if (cycleType === 'annual' && (isMonthlyResetAnnual || resetRule.includes('按月重置'))) {
      trafficBasis = 'annual_monthly_reset';
    }

    if (brand.slug === 'huanqiuti' && originalPriceCny === 15) {
      throw new Error('Banned 15 CNY Huanqiuti plan detected in 78-plan table!');
    }

    return {
      id: `${brand.slug}-p${String(idx).padStart(2, '0')}`,
      brandSlug: brand.slug,
      brandName: brand.name,
      name: planName,
      cycleType,
      originalPriceCny,
      trafficGb,
      trafficBasis,
      resetRule,
      isLowerBoundTraffic: brand.slug === 'kuaili' && planName.includes('30~50'),
      discountPolicy: brand.discountPolicy,
      archiveSnapshot: '2026-12',
      saleStatus: 'active_reference',
    };
  });

  // Sort plans by locked brand rank then original price asc
  plans.sort((a, b) => {
    const ra = rankMap.get(a.brandSlug) || 99;
    const rb = rankMap.get(b.brandSlug) || 99;
    if (ra !== rb) return ra - rb;
    return a.originalPriceCny - b.originalPriceCny;
  });

  const rankingsLock = {
    project: '2027机场百科',
    domain: '2027jichangbaike.ink',
    generatedAt: '2026-12-27',
    seed: SEED_STRING,
    seedSha256Prefix16: crypto.createHash('sha256').update(SEED_STRING).digest('hex').slice(0, 16),
    lockedOrder: brands.map((b) => ({
      rank: b.rank,
      slug: b.slug,
      name: b.name,
      rule: b.rankRule,
    })),
    group4to6: group4to6.map((slug) => ({ rank: rankMap.get(slug), slug, name: bySlug.get(slug).name })),
    group10to20: group10to20.map((slug) => ({ rank: rankMap.get(slug), slug, name: bySlug.get(slug).name })),
    note: '业务锁定排名与随机组仅在 TASK 01 初始化时生成一次并持久化；前台任何页面不得重新随机，亦不得将其描述为客观独立测速排名。',
  };

  const huanqiutiSsot = {
    brandSlug: 'huanqiuti',
    brandName: '环球梯',
    rank: 1,
    rankRule: 'fixed_rank_1',
    officialUrl: null,
    affiliateUrl: bySlug.get('huanqiuti').affiliateUrl,
    inviteCode: bySlug.get('huanqiuti').inviteCode,
    couponCode: bySlug.get('huanqiuti').couponCode,
    discountPolicy: 'exclusive_80pct_reference',
    discountMultiplier: 0.8,
    banned15CnyPlanRemoved: true,
    banned15CnyActiveHits: 0,
    tierCount: hqtTiers.length,
    tiers: hqtTiers,
    disclaimer: '当前展示之8折金额仅为基于归档原价乘以 0.8 派生计算的参考价，原始价格以划线形式保留；实际成交金额及优惠适用条件以服务商结算页为准。',
    archiveSnapshot: '2026-12',
  };

  // Write outputs
  const dataDir = path.join(PROJECT_ROOT, 'src', 'data');
  fs.mkdirSync(dataDir, { recursive: true });
  fs.writeFileSync(path.join(dataDir, 'brands.json'), JSON.stringify(brands, null, 2) + '\n', 'utf8');
  fs.writeFileSync(path.join(dataDir, 'huanqiuti-ssot.json'), JSON.stringify(huanqiutiSsot, null, 2) + '\n', 'utf8');
  fs.writeFileSync(path.join(dataDir, 'plans.json'), JSON.stringify(plans, null, 2) + '\n', 'utf8');
  fs.writeFileSync(path.join(dataDir, 'rankings.lock.json'), JSON.stringify(rankingsLock, null, 2) + '\n', 'utf8');

  // Check difference against recent siblings' rankings
  const siblingDiff = [];
  for (const sib of ['jiedianku2027.top', '2027tizibang.top', 'jichangxuan2027.click', '2027tiziceping.homes']) {
    const sf = path.join(CORPUS_ROOT, sib, 'src', 'data', 'rankings.lock.json');
    if (fs.existsSync(sf)) {
      try {
        const sObj = JSON.parse(fs.readFileSync(sf, 'utf8'));
        const sList = (sObj.lockedOrder || sObj.rankings || sObj.items || []).map((x) => x.slug || x.name).join(',');
        const myList = orderedSlugs.join(',');
        siblingDiff.push(`- \`${sib}\`: 排序是否与本站完全相同 = \`${sList === myList}\``);
      } catch {
        // ignore parse issues
      }
    }
  }

  const provenance = `# SSOT 数据来源追溯说明 — 2027机场百科

- **提取时间：** 2026-12-27（TASK 01 初始化）
- **唯一权威母版：** \`最高指令_20261223_最终交付后ZIP备份与冗余清理永久规则更新完整版.txt\`（经环境变量 \`MASTER_DIRECTIVE_PATH\` 读取，不入公开源码）
- **母版 SHA-256：** \`${sha256}\`
- **提取方式：** 由 \`scripts/extract-ssot.mjs\` 确定性解析母版第十二部分表格，并叠加 \`2026-12-20\` 极连云/光年梯最新推广链接覆盖及 \`2026-12-21\` 环球梯唯一 8 折参考价/其余 19 家真实原价政策；**未复制任何兄弟站点品牌或套餐文件**。

## 关键核验摘要

- **现役核心品牌：** 20 家（严格隔离历史 23 家归档中额外的二猫云、瞬云、云图、鲲鹏加速、星岛梦 5 家）
- **归档参考套餐：** 78 档（环球梯 10 档 + 其余 19 家 68 档；15 元停售套餐命中数 = \`0\`）
- **云界线 Slug 核对：** 暂保留母版原表 \`yunjixiexian\`（经只读检索历史 27 份 \`brands.json\`，其中 26 份采用 \`yunjixiexian\`，1 份采用 \`yunjiexian\`）
- **独立无参官网 \`officialUrl\`：** 仅光速云有 \`https://gscloud.icu/\`，其余 19 家如实保持 \`null\`
- **公开优惠码 \`couponCode\`：** 14 家有公开码，其余 6 家（梯子云、浪网、暮光加速、飞V、隐形人、灵动云）如实保持 \`null\`
- **极连云 (#8) 2026-12-20 最新推广链接：** \`${OVERRIDE_AFFILIATE_URLS_20261220.jilianyun}\`
- **光年梯 (#${rankMap.get('guangnianti')}) 2026-12-20 最新推广链接：** \`${OVERRIDE_AFFILIATE_URLS_20261220.guangnianti}\`
- **独立随机排名种子：** \`${SEED_STRING}\`（SHA-256 前 16 位：\`${rankingsLock.seedSha256Prefix16}\`）
  - 第 4–6 名锁定顺序：${rankingsLock.group4to6.map((x) => `#${x.rank} ${x.name}`).join('、')}
  - 第 10–20 名锁定顺序：${rankingsLock.group10to20.map((x) => `#${x.rank} ${x.name}`).join('、')}

## 与近期历史站点排序独立性核对

${siblingDiff.join('\n') || '- 无可比对文件'}

## 价格政策边界

- 仅 **环球梯**（\`exclusive_80pct_reference\`）派生计算统一 8 折参考价；原始 SSOT 价格零修改、零覆盖。
- 其余 **19 家品牌**（\`original_price_only\`）严格按真实正常原价展示。
- 所有套餐均为 \`2026-12\` 归档参考口径，前台明确提示实际成交金额及优惠条件以服务商结算页为准。
`;
  fs.mkdirSync(path.join(PROJECT_ROOT, 'docs'), { recursive: true });
  fs.writeFileSync(path.join(PROJECT_ROOT, 'docs', 'ssot-provenance.md'), provenance, 'utf8');

  console.log(`SSOT extracted successfully!`);
  console.log(`Brands: ${brands.length} | Plans: ${plans.length} | HQT tiers: ${hqtTiers.length}`);
  console.log(`Group 4-6: ${rankingsLock.group4to6.map((x) => x.rank + ':' + x.name).join(', ')}`);
  console.log(`Group 10-20: ${rankingsLock.group10to20.map((x) => x.rank + ':' + x.name).join(', ')}`);
}

parseMaster();
