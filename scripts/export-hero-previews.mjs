import { mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const assetRoot = new URL('../web/assets/', import.meta.url);
const output = new URL('hero-previews/', assetRoot);
const origin = 'http://preview.local';
const previews = [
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
        const file = new URL(url.pathname.slice(1), assetRoot);
        await route.fulfill({ path: fileURLToPath(file) });
      });
      const page = await context.newPage();
      for (const lang of ['zh', 'en']) {
        await page.goto(`${origin}/${preview.source}index.html?lang=${lang}`, { waitUntil: 'networkidle' });
        for (const frame of page.frames()) {
          await frame.evaluate(async () => {
            await document.fonts.ready;
            const images = [...document.images].filter(image => image.getAttribute('src'));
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
