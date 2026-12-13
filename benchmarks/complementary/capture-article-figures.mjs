/**
 * Captures 2 real Google Chrome 1920x1080 screenshots of Image Lab for Cloudinary
 * against live `res.cloudinary.com/demo` to replace the JPEG XL figures (Figs. 6 & 7).
 *
 * Author & Maintainer: Orlando Ezequiel Salazar Cruz (Ezequie1Sc)
 */

import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { chromium } from '@playwright/test';

const DIST_DIR = path.resolve(process.cwd(), 'dist', 'cloudinary-image-lab', 'browser');
const OUT_DIR = path.resolve(process.cwd(), 'benchmarks', 'complementary', 'screenshots');
const META_PATH = path.resolve(process.cwd(), 'benchmarks', 'complementary', 'screenshots-metadata-v1.6.json');
const PORT = 4305;

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.wasm': 'application/wasm',
};

function startServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const clean = (req.url || '/').split('?')[0];
      let filePath = path.join(DIST_DIR, clean === '/' ? 'index.html' : clean);
      if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
        filePath = path.join(DIST_DIR, 'index.html');
      }
      res.writeHead(200, { 'Content-Type': MIME_TYPES[path.extname(filePath)] || 'application/octet-stream' });
      fs.createReadStream(filePath).pipe(res);
    });
    server.listen(PORT, '127.0.0.1', () => resolve(server));
  });
}

fs.mkdirSync(OUT_DIR, { recursive: true });
const server = await startServer();
const browser = await chromium.launch({ channel: 'chrome', headless: true });

try {
  const version = browser.version();
  const context = await browser.newContext({ viewport: { width: 1920, height: 1080 } });
  const page = await context.newPage();

  const observed = [];
  page.on('response', async (res) => {
    const url = res.url();
    if (url.startsWith('https://res.cloudinary.com/demo/image/upload/')) {
      observed.push({
        url,
        status: res.status(),
        contentType: res.headers()['content-type'] || null,
        contentLength: res.headers()['content-length'] || null,
      });
    }
  });

  await page.goto(`http://127.0.0.1:${PORT}/lab`, { waitUntil: 'networkidle' });
  await page.locator('cil-optimization-metrics').waitFor({ state: 'visible' });
  await page.waitForTimeout(2500);
  const fig6Path = path.join(OUT_DIR, 'fig6-chrome-sample-f-auto.png');
  await page.screenshot({ path: fig6Path, fullPage: false });

  const galleryCards = page.locator('cil-image-gallery button:has(img)');
  if ((await galleryCards.count()) >= 3) {
    await galleryCards.nth(2).click();
    await page.waitForTimeout(3500);
  }
  const fig7Path = path.join(OUT_DIR, 'fig7-chrome-vieste-resized.png');
  await page.screenshot({ path: fig7Path, fullPage: false });

  const meta = {
    author: 'Orlando Ezequiel Salazar Cruz',
    generatedAtUtc: new Date().toISOString(),
    browser: 'Google Chrome',
    browserVersion: version,
    viewport: '1920x1080',
    themeNote: 'Application uses its native dark theme (no light theme mode exists in the codebase; visual design preserved untouched).',
    deliveryMechanism: 'Angular 22 SPA served from local production build fetching live res.cloudinary.com/demo payloads via CORS fetch() + blob: ObjectURL.',
    captures: [
      { file: 'benchmarks/complementary/screenshots/fig6-chrome-sample-f-auto.png', asset: 'sample', transformation: 'c_limit,w_800/q_auto/f_auto' },
      { file: 'benchmarks/complementary/screenshots/fig7-chrome-vieste-resized.png', asset: 'vieste_italy', transformation: 'c_limit,w_800/q_auto/f_auto' },
    ],
    observedCloudinaryResponses: observed.slice(-8),
  };

  fs.writeFileSync(META_PATH, JSON.stringify(meta, null, 2) + '\n', 'utf8');
  console.log('Captured Fig 6 & Fig 7 in Chrome', version);
} finally {
  await browser.close();
  server.close();
}
