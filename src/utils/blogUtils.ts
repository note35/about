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

// The posts are generated into the bundle at build time (scripts/build-blog.ts), so these are synchronous.

// English posts, newest first.
const sortedPosts = [...allPosts].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())

// Chinese versions (blog/<slug>.zh.md) by slug.
const zhBySlug = new Map(zhPosts.map((post) => [post.slug, post]))

export function getAllBlogPosts(): BlogPost[] {
  return sortedPosts
}

export function getBlogPostBySlug(slug: string, lang: Lang = 'en'): BlogPost | null {
  if (lang === 'zh') {
    return zhBySlug.get(slug) ?? null
  }
  return sortedPosts.find((post) => post.slug === slug) ?? null
}

// Whether a post has a Chinese version.
export function hasChinese(slug: string): boolean {
  return zhBySlug.has(slug)
}
