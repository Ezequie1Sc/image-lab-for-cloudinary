/**
 * Captures 4 real Google Chrome 1920x1080 screenshots of Image Lab for Cloudinary
 * (ES and EN via the native language switcher) against live `res.cloudinary.com/demo`
 * with verifiable asset-load assertions (no fixed blind sleep).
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

async function selectLanguage(page, lang) {
  const label = lang.toUpperCase();
  const btn = page.locator('cil-language-switcher button.cil-lang-btn', { hasText: label });
  await btn.waitFor({ state: 'visible', timeout: 15000 });
  if ((await btn.getAttribute('aria-pressed')) !== 'true') {
    await btn.click();
  }
  await page.waitForFunction(
    (expectedLang) => {
      const buttons = Array.from(document.querySelectorAll('cil-language-switcher button.cil-lang-btn'));
      const target = buttons.find((b) => b.textContent?.trim().toUpperCase() === expectedLang);
      return target?.getAttribute('aria-pressed') === 'true';
    },
    label,
    { timeout: 15000 }
  );
  const expectedHeading = lang === 'es' ? 'comparación de imágenes' : 'image comparison';
  await page.waitForFunction(
    (heading) => document.body.innerText.toLowerCase().includes(heading),
    expectedHeading,
    { timeout: 15000 }
  );
}

async function selectAndVerifyAsset(page, publicId, expectedOrigWidth, expectedOptWidth, responseMap) {
  const thumbBtn = page.locator(`cil-image-gallery button.cil-thumb-item:has(img[src$="/${publicId}"])`);
  await thumbBtn.waitFor({ state: 'visible', timeout: 20000 });
  if ((await thumbBtn.getAttribute('aria-pressed')) !== 'true') {
    await thumbBtn.click();
  }

  // 1. Verify gallery button is active for the selected publicId
  await page.waitForFunction(
    (pid) => Boolean(document.querySelector(`cil-image-gallery button.cil-thumb-item[aria-pressed="true"] img[src$="/${pid}"]`)),
    publicId,
    { timeout: 20000 }
  );

  // 2. Wait for comparator images to finish decoding with the expected natural dimensions
  await page.waitForFunction(
    ({ origW, optW }) => {
      const comparator = document.querySelector('cil-image-comparator');
      if (!comparator) return false;
      const imgs = Array.from(comparator.querySelectorAll('img'));
      if (imgs.length < 2) return false;
      const loaded = imgs.every((img) => img.complete && img.naturalWidth > 0 && img.naturalHeight > 0 && img.src.startsWith('blob:'));
      if (!loaded) return false;
      const metricsText = document.querySelector('cil-optimization-metrics')?.textContent || '';
      const metricsReady = metricsText.includes('Measured results') || metricsText.includes('Resultados medidos');
      if (!metricsReady) return false;
      const widths = imgs.map((img) => img.naturalWidth);
      return widths.includes(origW) && widths.includes(optW);
    },
    { origW: expectedOrigWidth, optW: expectedOptWidth },
    { timeout: 120000 }
  );

  // 3. Collect verified DOM & network metadata for this asset
  const domState = await page.evaluate(() => {
    const comparator = document.querySelector('cil-image-comparator');
    const imgs = comparator ? Array.from(comparator.querySelectorAll('img')) : [];
    const urlText = document.querySelector('cil-url-preview .cil-url-box')?.textContent?.trim() || '';
    const metricsText = document.querySelector('cil-optimization-metrics')?.textContent?.replace(/\s+/g, ' ').trim() || '';
    return {
      urlPreview: urlText,
      comparatorImages: imgs.map((img) => ({
        alt: img.alt,
        naturalWidth: img.naturalWidth,
        naturalHeight: img.naturalHeight,
        srcScheme: img.src.startsWith('blob:') ? 'blob:' : img.src,
      })),
      metricsSummary: metricsText,
    };
  });

  const origUrl = `https://res.cloudinary.com/demo/image/upload/${publicId}`;
  const optUrl = `https://res.cloudinary.com/demo/image/upload/c_limit,w_800/q_auto/f_auto/${publicId}`;

  return {
    publicId,
    domState,
    originalResponse: responseMap.get(origUrl) || null,
    optimizedResponse: responseMap.get(optUrl) || null,
  };
}

fs.mkdirSync(OUT_DIR, { recursive: true });
const server = await startServer();
const browser = await chromium.launch({ channel: 'chrome', headless: true });

try {
  const version = browser.version();
  const context = await browser.newContext({ viewport: { width: 1920, height: 1080 } });
  const page = await context.newPage();

  const responseMap = new Map();
  const allCloudinaryResponses = [];

  page.on('response', async (res) => {
    const url = res.url();
    if (!url.startsWith('https://res.cloudinary.com/demo/image/upload/')) return;
    let bodyBytes = null;
    try {
      const buf = await res.body();
      bodyBytes = buf.length;
    } catch {
      bodyBytes = null;
    }
    const entry = {
      url,
      status: res.status(),
      contentType: res.headers()['content-type'] || null,
      contentLengthHeader: res.headers()['content-length'] || null,
      receivedBodyBytes: bodyBytes,
    };
    responseMap.set(url, entry);
    allCloudinaryResponses.push(entry);
  });

  await page.goto(`http://127.0.0.1:${PORT}/lab`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.locator('cil-optimization-metrics').waitFor({ state: 'visible', timeout: 30000 });

  const plan = [
    { lang: 'es', publicId: 'sample', origW: 864, optW: 800, file: 'fig6-chrome-sample-es.png' },
    { lang: 'en', publicId: 'sample', origW: 864, optW: 800, file: 'fig6-chrome-sample-en.png' },
    { lang: 'es', publicId: 'vieste_italy', origW: 7952, optW: 800, file: 'fig7-chrome-vieste-resized-es.png' },
    { lang: 'en', publicId: 'vieste_italy', origW: 7952, optW: 800, file: 'fig7-chrome-vieste-resized-en.png' },
  ];

  const captures = [];
  for (const item of plan) {
    await selectLanguage(page, item.lang);
    const verified = await selectAndVerifyAsset(page, item.publicId, item.origW, item.optW, responseMap);
    await page.evaluate(() => window.scrollTo(0, 0));
    const outPath = path.join(OUT_DIR, item.file);
    await page.screenshot({ path: outPath, fullPage: false });
    captures.push({
      file: `benchmarks/complementary/screenshots/${item.file}`,
      language: item.lang,
      asset: item.publicId,
      transformation: 'c_limit,w_800/q_auto/f_auto',
      verifiedDom: verified.domState,
      originalResponse: verified.originalResponse,
      optimizedResponse: verified.optimizedResponse,
    });
    console.log(`Captured ${item.file} (${item.lang}, ${item.publicId})`);
  }

  const meta = {
    author: 'Orlando Ezequiel Salazar Cruz',
    generatedAtUtc: new Date().toISOString(),
    browser: 'Google Chrome',
    browserVersion: version,
    viewport: '1920x1080',
    themeNote: 'Application uses its native dark theme (no light theme mode exists in the codebase; visual design preserved untouched).',
    deliveryMechanism: 'Angular 22 SPA served from local production build fetching live res.cloudinary.com/demo payloads via CORS fetch() + blob: ObjectURL.',
    captures,
    observedCloudinaryResponses: allCloudinaryResponses,
  };

  fs.writeFileSync(META_PATH, JSON.stringify(meta, null, 2) + '\n', 'utf8');
  console.log('Completed 4 verified captures in Chrome', version);
} finally {
  await browser.close();
  server.close();
}
