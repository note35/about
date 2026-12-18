// Prerender every page into dist/ after `vite build`, so each URL has real HTML: GitHub Pages answers with 200
// instead of going through the 404.html redirect, and search engines and link previews (LINE, Facebook, X) see
// each post's title, description, and text. The page still starts the single-page app on top of it.
import fs from 'fs';
import path from 'path';
import puppeteer from 'puppeteer';
import { preview } from 'vite';
import { allPosts, zhPosts } from '../src/generated/blog-data.ts';

const BASE = '/about/';
const DIST = path.join(process.cwd(), 'dist');

// Router paths: '/' becomes dist/index.html, '/blog/<slug>' becomes dist/blog/<slug>/index.html.
const routes = [
  '/',
  '/resume',
  '/talks',
  '/toys',
  '/blog',
  ...allPosts.map((post) => `/blog/${post.slug}`),
  ...zhPosts.map((post) => `/blog/${post.slug}/zh`),
];

const server = await preview({ base: BASE, logLevel: 'warn', preview: { port: 4173, open: false } });
const origin = new URL(server.resolvedUrls?.local[0] ?? 'http://localhost:4173').origin;
const browser = await puppeteer.launch();

try {
  const page = await browser.newPage();
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(`${page.url()}: ${error.message}`));
  // Only load the site itself: no Google Analytics pageviews or giscus requests from the prerenderer.
  await page.setRequestInterception(true);
  page.on('request', (request) => {
    if (new URL(request.url()).origin === origin) {
      request.continue();
    } else {
      request.abort();
    }
  });

  // Render every page first and write them afterwards, because the preview server serves dist/ and every page
  // should start from the original index.html.
  const pages: { route: string; html: string }[] = [];
  for (const route of routes) {
    await page.goto(`${origin}${BASE.slice(0, -1)}${route}`, { waitUntil: 'networkidle0' });
    await page.waitForSelector('main > *');
    pages.push({ route, html: await page.evaluate(() => `<!doctype html>\n${document.documentElement.outerHTML}\n`) });
  }
  if (errors.length > 0) {
    throw new Error(`Pages failed to render:\n${errors.join('\n')}`);
  }

  for (const { route, html } of pages) {
    const file = path.join(DIST, route, 'index.html');
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, html);
  }
  console.log(`✅ Prerendered ${pages.length} pages into ${DIST}`);
} finally {
  await browser.close();
  server.httpServer.close();
}
