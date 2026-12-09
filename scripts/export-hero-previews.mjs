import { mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const sourceRoot = new URL('../preview-sources/', import.meta.url);
const assetRoot = new URL('../web/assets/', import.meta.url);
const features = process.argv.includes('--features');
const output = new URL(features ? 'feature-images/' : 'hero-previews/', assetRoot);
const origin = 'http://preview.local';
const android = 'feature-previews/android/';
const windows = 'feature-previews/windows/';
const phone = (name, query, scale = 2) => ({
  name, source: android, entry: 'tools/ui-lab/foundation.html?' + query + '&screen=1',
  width: 360, height: 720, scale, quality: .89,
});
const previews = features ? [
  phone('address', 'view=home&guide=1'),
  {
    name: 'transfer-desktop', source: windows, entry: 'tools/ui-lab/scenes/nearby/index.html',
    width: 480, height: 300, scale: 1, quality: .88,
  },
  phone('transfer-found', 'view=transfer&nearby=found', 1),
  phone('transfer-search', 'view=transfer&nearby=searching', 1),
  phone('assistant', 'view=agent'),
  phone('overlay', 'view=ai'),
  phone('lightapps', 'view=lightapps'),
] : [
  { name: 'desktop', source: 'desktop-home-preview/', width: 640, height: 420, scale: 2, quality: .86 },
  { name: 'mobile', source: 'mobile-home-preview/', width: 360, height: 720, scale: 1, quality: .91 },
];

const executablePath = process.env.HERO_PREVIEW_BROWSER;
const browser = await chromium.launch(executablePath ? { executablePath } : { channel: 'chrome' });
try {
  await mkdir(output, { recursive: true });
  for (const preview of previews) {
    const context = await browser.newContext({
      viewport: { width: preview.width, height: preview.height },
      deviceScaleFactor: preview.scale,
      colorScheme: 'light',
      reducedMotion: 'reduce',
    });
    try {
      // Serve only the local source assets directly to the capture browser.
      await context.route('**/*', async route => {
        const url = new URL(route.request().url());
        if (url.origin !== origin || !url.pathname.startsWith('/' + preview.source)) {
          await route.abort();
          return;
        }
        const file = new URL(url.pathname.slice(1), sourceRoot);
        await route.fulfill({ path: fileURLToPath(file) });
      });
      const page = await context.newPage();
      for (const lang of ['zh', 'en']) {
        const url = new URL(preview.source + (preview.entry ?? 'index.html'), origin);
        url.searchParams.set('lang', lang);
        await page.goto(url.href, { waitUntil: 'networkidle' });
        for (const frame of page.frames()) {
          await frame.evaluate(async () => {
            await document.fonts.ready;
            const images = [...document.images].filter(image => image.getAttribute('src') && image.getClientRects().length);
            await Promise.all(images.map(image => image.decode()));
          });
        }
        const png = await page.screenshot({ animations: 'disabled' });
        const webp = await page.evaluate(async ({ data, quality }) => {
          const image = new Image();
          image.src = 'data:image/png;base64,' + data;
          await image.decode();
          const canvas = document.createElement('canvas');
          canvas.width = image.naturalWidth;
          canvas.height = image.naturalHeight;
          canvas.getContext('2d').drawImage(image, 0, 0);
          return canvas.toDataURL('image/webp', quality);
        }, { data: png.toString('base64'), quality: preview.quality });
        if (!webp.startsWith('data:image/webp;base64,')) throw new Error('Browser could not encode WebP.');
        const bytes = Buffer.from(webp.slice(webp.indexOf(',') + 1), 'base64');
        const file = `${preview.name}.${lang}.webp`;
        await writeFile(new URL(file, output), bytes);
        console.log(`${file}: ${preview.width * preview.scale} × ${preview.height * preview.scale}, ${bytes.length} bytes`);
      }
    } finally {
      await context.close();
    }
  }
} finally {
  await browser.close();
}
