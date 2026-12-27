import { z } from 'zod';

export const BrandSchema = z.object({
  rank: z.number().int().min(1).max(20),
  slug: z.string().min(2),
  name: z.string().min(1),
  rankRule: z.enum([
    'fixed_rank_1',
    'fixed_rank_2',
    'fixed_rank_3',
    'persisted_random_4_to_6',
    'fixed_rank_7',
    'fixed_rank_8',
    'fixed_rank_9',
    'persisted_random_10_to_20',
  ]),
  officialUrl: z.url().nullable(),
  affiliateUrl: z.url(),
  inviteCode: z.string().min(1),
  couponCode: z.string().min(1).nullable(),
  lineType: z.string().min(1),
  protocols: z.array(z.string().min(1)).min(1),
  discountPolicy: z.enum(['exclusive_80pct_reference', 'original_price_only']),
  urlSource: z.string().min(1),
  archiveSnapshot: z.string().min(1),
});

export const PlanSchema = z.object({
  id: z.string().min(3),
  brandSlug: z.string().min(2),
  brandName: z.string().min(1),
  name: z.string().min(1),
  cycleType: z.enum(['monthly', 'annual', 'onetime', 'custom']),
  originalPriceCny: z.number().positive(),
  trafficGb: z.number().positive(),
  trafficBasis: z.enum(['monthly_reset', 'annual_monthly_reset', 'annual_total', 'onetime_non_expiring']),
  resetRule: z.string().min(1),
  isLowerBoundTraffic: z.boolean().optional(),
  discountPolicy: z.enum(['exclusive_80pct_reference', 'original_price_only']),
  archiveSnapshot: z.string().min(1),
  saleStatus: z.literal('active_reference'),
});

export const FaqItemSchema = z.object({
  id: z.string().min(3),
  category: z.string().min(1),
  categoryLabel: z.string().min(1),
  brandSlug: z.string().optional(),
  question: z.string().min(6),
  answer: z.string().min(50),
});

export const ArticlePlanItemSchema = z.object({
  id: z.string(),
  batch: z.number().int().min(1).max(4),
  pilot10: z.boolean(),
  slug: z.string(),
  title: z.string(),
  primaryKeyword: z.string(),
  intent: z.string(),
  articleType: z.string(),
  volume: z.string(),
  targetBrandSlug: z.string().nullable(),
  url: z.string(),
  uniqueAngle: z.string(),
});

export type Brand = z.infer<typeof BrandSchema>;
export type Plan = z.infer<typeof PlanSchema>;
export type FaqItem = z.infer<typeof FaqItemSchema>;
export type ArticlePlanItem = z.infer<typeof ArticlePlanItemSchema>;
