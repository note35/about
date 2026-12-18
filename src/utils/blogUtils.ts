import { allPosts, zhPosts } from '../generated/blog-data.ts'
import type { Lang } from './lang'

export interface BlogPost {
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  date: string;
  author: string;
  tags: string[];
  readMinutes: number;
}

// Chinese versions (blog/<slug>.zh.md) by slug.
const zhBySlug = new Map(zhPosts.map((post) => [post.slug, post]))

// Get all markdown files (the English posts).
export async function getAllBlogPosts(): Promise<BlogPost[]> {
  // Sort posts by date in descending order (newest first)
  return allPosts.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

export async function getBlogPostBySlug(slug: string, lang: Lang = 'en'): Promise<BlogPost | null> {
  if (lang === 'zh') {
    return zhBySlug.get(slug) ?? null
  }
  const posts = await getAllBlogPosts();
  return posts.find(post => post.slug === slug) || null;
}

// Whether a post has a Chinese version.
export function hasChinese(slug: string): boolean {
  return zhBySlug.has(slug)
}
