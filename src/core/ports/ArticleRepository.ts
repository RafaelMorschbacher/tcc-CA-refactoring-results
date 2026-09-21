import { Article } from "../entities";

export interface ArticleRepository {
  create(
    slug: string,
    title: string,
    description: string,
    body: string,
    authorUsername: string,
    tagList: string[]
  ): Promise<Article>;
  findBySlug(slug: string, viewerUsername?: string): Promise<Article | null>;
  list(limit: number, offset: number, tag?: string, author?: string, favorited?: string, viewerUsername?: string): Promise<{ articles: Article[]; articlesCount: number }>;
  feed(limit: number, offset: number, viewerUsername: string): Promise<{ articles: Article[]; articlesCount: number }>;
  update(slug: string, authorUsername: string, title?: string, description?: string, body?: string): Promise<Article>;
  delete(slug: string, authorUsername: string): Promise<Article>;
  favorite(slug: string, username: string): Promise<Article>;
  unfavorite(slug: string, username: string): Promise<Article>;
}
