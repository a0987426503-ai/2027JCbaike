import brandsRaw from '../data/brands.json';
import plansRaw from '../data/plans.json';
import rankingsRaw from '../data/rankings.lock.json';
import huanqiutiRaw from '../data/huanqiuti-ssot.json';
import brandProfilesRaw from '../data/brand-profiles.json';
import brandFaqsRaw from '../data/brand-faqs.json';
import siteFaqsRaw from '../data/site-faqs.json';
import { BrandSchema, PlanSchema, FaqItemSchema, type Brand, type Plan, type FaqItem } from './schema';
import { computePlanPriceView, type ComputedPriceView } from './pricing';
import { publishedArticles, type PublishedArticle } from '../data/articles-published';

export const BRANDS: Brand[] = brandsRaw.map((b) => BrandSchema.parse(b));
export const PLANS: Plan[] = plansRaw.map((p) => PlanSchema.parse(p));
export const RANKINGS_LOCK = rankingsRaw;
export const HUANQIUTI_SSOT = huanqiutiRaw;

export interface BrandProfile {
  slug: string;
  volumeCode: string;
  tagline: string;
  overview: string;
  pricingAnalysis: string;
  lineAndProtocolNote: string;
  bestFor: string[];
  considerations: string[];
  selectionSummary: string;
  clientCompatibilityNote: string;
}

export const BRAND_PROFILES: BrandProfile[] = brandProfilesRaw as BrandProfile[];
export const BRAND_FAQS: FaqItem[] = (brandFaqsRaw as unknown[]).map((f) => FaqItemSchema.parse(f));
export const SITE_FAQS: FaqItem[] = (siteFaqsRaw as unknown[]).map((f) => FaqItemSchema.parse(f));
export const ALL_PUBLISHED_FAQS: FaqItem[] = [...SITE_FAQS, ...BRAND_FAQS];
export const PUBLISHED_ARTICLES: PublishedArticle[] = publishedArticles;

export function getBrandBySlug(slug: string): Brand | undefined {
  return BRANDS.find((b) => b.slug === slug);
}

export function getBrandProfile(slug: string): BrandProfile | undefined {
  return BRAND_PROFILES.find((p) => p.slug === slug);
}

export function getPlansForBrand(slug: string): Plan[] {
  return PLANS.filter((p) => p.brandSlug === slug).sort((a, b) => a.originalPriceCny - b.originalPriceCny);
}

export function getFaqsForBrand(slug: string): FaqItem[] {
  return BRAND_FAQS.filter((f) => f.brandSlug === slug);
}

export function getPlanWithPrice(plan: Plan): Plan & { priceView: ComputedPriceView } {
  return {
    ...plan,
    priceView: computePlanPriceView(plan),
  };
}

export function getLowestDisplayEntryForBrand(slug: string): { plan: Plan; view: ComputedPriceView } | null {
  const brandPlans = getPlansForBrand(slug);
  if (brandPlans.length === 0) return null;
  const enriched = brandPlans.map((p) => ({ plan: p, view: computePlanPriceView(p) }));
  // Sort by effective monthly cost (annual monthly avg or monthly price), fallback to onetime price
  enriched.sort((a, b) => {
    const am = a.view.monthlyEquivalentDisplayCny ?? (a.plan.cycleType === 'monthly' ? a.view.displayPriceCny : a.view.displayPriceCny);
    const bm = b.view.monthlyEquivalentDisplayCny ?? (b.plan.cycleType === 'monthly' ? b.view.displayPriceCny : b.view.displayPriceCny);
    return am - bm;
  });
  return enriched[0];
}

export function countHanChars(text: string): number {
  const m = text.match(/[\u4e00-\u9fff]/g);
  return m ? m.length : 0;
}
