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
 * 正式发布文章集合（当前阶段尚无大批量正式文章写入）。
 * 严禁在前台展示内部规划、草稿或流程标签。
 */
export const publishedArticles: PublishedArticle[] = [];
