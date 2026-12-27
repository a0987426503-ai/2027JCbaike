export type CycleType = 'monthly' | 'annual' | 'onetime' | 'custom';
export type TrafficBasis = 'monthly_reset' | 'annual_monthly_reset' | 'annual_total' | 'onetime_non_expiring';
export type DiscountPolicy = 'exclusive_80pct_reference' | 'original_price_only';

export interface PricedPlanInput {
  brandSlug: string;
  cycleType: CycleType;
  originalPriceCny: number;
  trafficGb: number;
  trafficBasis: TrafficBasis;
  discountPolicy: DiscountPolicy;
  isLowerBoundTraffic?: boolean;
}

export interface ComputedPriceView {
  originalPriceCny: number;
  displayPriceCny: number;
  isDiscountedReference: boolean;
  discountLabel: string | null;
  settlementNote: string | null;
  /** Primary display line, e.g. "约 ¥6.4/月" for annual or "¥15.2/月" for monthly */
  primaryDisplay: string;
  /** Secondary helper line for annual plans, e.g. "参考年付 ¥76.8（原价 ¥96，一次支付）" */
  secondaryDisplay: string | null;
  /** Strictly accurate traffic label; never divides annual_total into monthly traffic */
  trafficDisplay: string;
  /** Annual monthly average using display price (rounded to 2 decimals) */
  monthlyEquivalentDisplayCny: number | null;
  /** Annual monthly average using original price */
  monthlyEquivalentOriginalCny: number | null;
  /** Effective unit price per GB using display price & comparable total period GB */
  unitPricePerGbCny: number | null;
  unitPriceNote: string;
}

export function roundMoney(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

export function formatMoney(n: number): string {
  const r = roundMoney(n);
  if (Number.isInteger(r)) return `¥${r}`;
  // keep minimal clean decimals: 19.9 -> ¥19.9, 76.8 -> ¥76.8, 19.99 -> ¥19.99
  const s = r.toFixed(2).replace(/0$/, '');
  return `¥${s}`;
}

/**
 * Pure function restricted exclusively to Huanqiuti brand slug.
 * Never mutates source SSOT price.
 */
export function applyHuanqiutiExclusive80Pct(brandSlug: string, originalPriceCny: number): number {
  if (brandSlug !== 'huanqiuti') {
    throw new Error(`Discount policy violation: 80% multiplier attempted on non-Huanqiuti brand "${brandSlug}"`);
  }
  return roundMoney(originalPriceCny * 0.8);
}

export function formatTrafficDisplay(
  trafficGb: number,
  trafficBasis: TrafficBasis,
  isLowerBoundTraffic = false,
): string {
  if (trafficBasis === 'onetime_non_expiring') {
    return `一次性不限时 ${trafficGb} GB`;
  }
  if (trafficBasis === 'annual_total') {
    return `全年共用 ${trafficGb} GB`;
  }
  if (trafficBasis === 'annual_monthly_reset') {
    return isLowerBoundTraffic
      ? `每月重计 ${trafficGb}–50 GB（按 ${trafficGb} GB 下限参考）`
      : `每月重计 ${trafficGb} GB（全年合计 ${trafficGb * 12} GB）`;
  }
  return `每月重计 ${trafficGb} GB`;
}

export function computePlanPriceView(plan: PricedPlanInput): ComputedPriceView {
  const isHqt = plan.brandSlug === 'huanqiuti' && plan.discountPolicy === 'exclusive_80pct_reference';
  const orig = roundMoney(plan.originalPriceCny);
  const display = isHqt ? applyHuanqiutiExclusive80Pct(plan.brandSlug, orig) : orig;

  const isAnnualLike = plan.cycleType === 'annual' || (plan.cycleType === 'custom' && plan.trafficBasis === 'annual_total');

  const monthlyOrig = isAnnualLike ? roundMoney(orig / 12) : null;
  const monthlyDisp = isAnnualLike ? roundMoney(display / 12) : null;

  const trafficDisplay = formatTrafficDisplay(plan.trafficGb, plan.trafficBasis, Boolean(plan.isLowerBoundTraffic));

  let primaryDisplay = `${formatMoney(display)}/月`;
  let secondaryDisplay: string | null = null;

  if (plan.cycleType === 'onetime') {
    primaryDisplay = `${formatMoney(display)}（一次买断）`;
    secondaryDisplay = isHqt ? `原价 ${formatMoney(orig)} · 8折参考` : null;
  } else if (isAnnualLike && monthlyDisp !== null) {
    primaryDisplay = `约 ${formatMoney(monthlyDisp)}/月`;
    if (isHqt) {
      secondaryDisplay = `参考年付 ${formatMoney(display)}（原价 ${formatMoney(orig)}，一次支付）`;
    } else {
      secondaryDisplay = `年付 ${formatMoney(orig)}（一次支付）`;
    }
  } else {
    primaryDisplay = `${formatMoney(display)}/月`;
    secondaryDisplay = isHqt ? `原价 ${formatMoney(orig)}/月 · 8折参考` : null;
  }

  let comparableGb = plan.trafficGb;
  let unitPriceNote = '按当月配额折算';
  if (plan.trafficBasis === 'annual_monthly_reset') {
    comparableGb = plan.trafficGb * 12;
    unitPriceNote = plan.isLowerBoundTraffic ? '按 30GB/月 下限全年 360GB 折算' : '按全年累计重置流量折算';
  } else if (plan.trafficBasis === 'annual_total') {
    comparableGb = plan.trafficGb;
    unitPriceNote = '按全年共用总流量折算';
  } else if (plan.trafficBasis === 'onetime_non_expiring') {
    comparableGb = plan.trafficGb;
    unitPriceNote = '按不限时买断总流量折算';
  }

  const unitPricePerGbCny = comparableGb > 0 ? Math.round((display / comparableGb + Number.EPSILON) * 1000) / 1000 : null;

  return {
    originalPriceCny: orig,
    displayPriceCny: display,
    isDiscountedReference: isHqt,
    discountLabel: isHqt ? '8折参考价' : null,
    settlementNote: isHqt ? '8折金额仅为参考价，实际成交金额及优惠条件以服务商结算页为准。' : null,
    primaryDisplay,
    secondaryDisplay,
    trafficDisplay,
    monthlyEquivalentDisplayCny: monthlyDisp,
    monthlyEquivalentOriginalCny: monthlyOrig,
    unitPricePerGbCny,
    unitPriceNote,
  };
}

export function formatUnitPrice(val: number | null): string {
  if (val === null || !Number.isFinite(val)) return '—';
  // Avoid writing "0.115元" etc. near "15元" triggers; use clean "¥X.XX/GB" or "¥X.XXX/GB"
  if (val < 1) return `¥${val.toFixed(3)}/GB`;
  return `¥${val.toFixed(2)}/GB`;
}
