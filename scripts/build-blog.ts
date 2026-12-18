import fs from 'fs';
import path from 'path';

export interface BlogMetadata {
  slug: string;
  title: string;
  excerpt: string;
  date: string;
  author: string;
  tags: string[];
  readMinutes: number;
}

// Parse markdown's frontmatter.
function parseFrontmatter(markdown: string): { metadata: BlogMetadata; content: string } {
  const frontmatterRegex = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/;
  const match = markdown.match(frontmatterRegex);
  
  if (!match) {
    throw new Error('Invalid markdown format: missing frontmatter');
  }
  
  const [, frontmatter, content] = match;
  const metadata = {} as any;
  
  frontmatter.split('\n').forEach(line => {
    const [key, ...valueParts] = line.split(':');
    if (key && valueParts.length > 0) {
      const value = valueParts.join(':').trim();
      
      if (value.startsWith('[') && value.endsWith(']')) {
        const arrayContent = value.slice(1, -1);
        metadata[key.trim()] = arrayContent.split(',').map(item => item.trim());
      } else {
        metadata[key.trim()] = value;
      }
    }
  });
  
  return {
    metadata: metadata,
    content: content.trim()
  };
}


// Define paths. English posts are blog/<slug>.md; a Chinese version sits next to it as blog/<slug>.zh.md.
const postsDir = path.join(process.cwd(), 'blog');
const ZH_SUFFIX = '.zh.md';
const outputDir = path.join(process.cwd(), 'src', 'generated'); // Output to src/generated
const outputFile = path.join(outputDir, 'blog-data.ts');
const rssFile = path.join(process.cwd(), 'public', 'blog', 'rss.xml'); // Vite copies public/ into dist/

// RSS feed settings
const SITE_URL = 'https://note35.github.io/about';
const RSS_MAX_ITEMS = 20;

console.log('🚀 Starting post conversion script...');

// Helper function to calculate reading time in minutes, at Medium's reading speeds: 265 words per minute, and
// 500 characters per minute for Chinese (and Japanese) text. Markdown symbols and punctuation don't count as words.
const CJK = /[\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff]/g;
function calculateReadMinutes(content: string): number {
  const cjkChars = (content.match(CJK) ?? []).length;
  const words = content.replace(CJK, ' ').split(/\s+/).filter((word) => /[A-Za-z0-9]/.test(word)).length;
  return Math.max(1, Math.ceil(cjkChars / 500 + words / 265));
}

// Escape special characters for XML.
function escapeXml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

// Build an RSS 2.0 feed of the latest posts (English only). Expects posts sorted newest first.
function buildRss(posts: BlogMetadata[]): string {
  const items = posts.slice(0, RSS_MAX_ITEMS).map((post) => {
    const url = escapeXml(`${SITE_URL}/blog/${post.slug}`);
    const categories = (post.tags ?? [])
      .map((tag) => `\n      <category>${escapeXml(tag)}</category>`)
      .join('');
    return `
    <item>
      <title>${escapeXml(post.title)}</title>
      <link>${url}</link>
      <guid isPermaLink="true">${url}</guid>
      <pubDate>${new Date(post.date).toUTCString()}</pubDate>
      <description>${escapeXml(post.excerpt)}</description>${categories}
    </item>`;
  });

  // Use the newest post's date instead of the build time, so the feed only
  // changes when the posts change.
  const lastBuildDate = new Date(posts[0]?.date ?? 0).toUTCString();

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Kir Chou's Blog</title>
    <link>${SITE_URL}/blog</link>
    <description>Thoughts, tutorials, and insights about Python, software engineering, and technology.</description>
    <language>en</language>
    <lastBuildDate>${lastBuildDate}</lastBuildDate>
    <atom:link href="${SITE_URL}/blog/rss.xml" rel="self" type="application/rss+xml" />${items.join('')}
  </channel>
</rss>
`;
}

// Ensure the output directory exists
if (!fs.existsSync(outputDir)) {
  fs.mkdirSync(outputDir, { recursive: true });
}

function readPost(filename: string, slug: string) {
  const fullPath = path.join(postsDir, filename);
  const fileContents = fs.readFileSync(fullPath, 'utf8');
  const { metadata, content } = parseFrontmatter(fileContents);

  return {
    slug,
    content,
    title: metadata.title,
    excerpt: metadata.excerpt,
    date: metadata.date,
    author: metadata.author,
    tags: metadata.tags,
    readMinutes: calculateReadMinutes(content),
  };
}

try {
  const filenames = fs.readdirSync(postsDir).filter((filename) => path.extname(filename) === '.md');

  const allPosts = filenames
    .filter((filename) => !filename.endsWith(ZH_SUFFIX))
    .map((filename) => readPost(filename, filename.replace(/\.md$/, '')));

  // Chinese versions. date, author and tags can be left out; they default to the English post's.
  const englishBySlug = new Map(allPosts.map((post) => [post.slug, post]));
  const zhPosts = filenames
    .filter((filename) => filename.endsWith(ZH_SUFFIX))
    .map((filename) => {
      const slug = filename.slice(0, -ZH_SUFFIX.length);
      const english = englishBySlug.get(slug);
      if (!english) {
        throw new Error(`blog/${filename} has no English version: add blog/${slug}.md or fix the file name`);
      }
      const post = readPost(filename, slug);
      return {
        ...post,
        date: post.date ?? english.date,
        author: post.author ?? english.author,
        tags: post.tags ?? english.tags,
      };
    });

  // Sort posts by date in descending order
  allPosts.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  
  // Create the file content as a JavaScript module
  const fileContent = `// This file is auto-generated by scripts/build-blog.ts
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

// English posts, newest first.
export const allPosts: BlogPost[] = ${JSON.stringify(allPosts, null, 2)};

// Chinese versions (blog/<slug>.zh.md), with the same slugs as their English posts.
export const zhPosts: BlogPost[] = ${JSON.stringify(zhPosts, null, 2)};
`;

  // Write the file
  fs.writeFileSync(outputFile, fileContent);

  console.log(`✅ Successfully converted ${allPosts.length} posts (${zhPosts.length} with a Chinese version) to ${outputFile}`);

  // Write the RSS feed
  fs.mkdirSync(path.dirname(rssFile), { recursive: true });
  fs.writeFileSync(rssFile, buildRss(allPosts));

  console.log(`✅ Generated RSS feed with ${Math.min(allPosts.length, RSS_MAX_ITEMS)} posts at ${rssFile}`);

} catch (error) {
  console.error('❌ Error during post conversion:', error);
  process.exit(1); // Exit with an error code
}
