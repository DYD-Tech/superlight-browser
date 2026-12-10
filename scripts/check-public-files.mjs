import { readdir } from 'node:fs/promises';

const publicRoot = new URL('../web/', import.meta.url);
// Any new public file type or directory should be an explicit publishing decision.
const publicPaths = [
  /^(robots\.txt|sitemap\.xml)$/,
  /^(index|privacy|terms|extension|download|404)(\.en)?\.html$/,
  /^assets\/(brand-logo\.png|brand-mark\.svg|feature-gallery\.css|extension\.css|download\.css|site-header\.(css|js)|site-footer\.css|site-hero\.css|language\.(css|js)|legal\.css|release-versions\.js|site\.css)$/,
  /^assets\/(feature-images|hero-previews)\/[a-z-]+\.(en|zh)\.webp$/,
  /^assets\/fonts\/(fonts\.css|[a-z0-9-]+\.woff2|[A-Za-z0-9.-]+\.txt)$/,
];

async function check(directory, prefix = '') {
  const entries = await readdir(directory, { withFileTypes: true });
  for (const entry of entries) {
    const path = prefix + entry.name;
    if (entry.isDirectory()) {
      await check(new URL(path + '/', publicRoot), path + '/');
    } else if (!entry.isFile() || !publicPaths.some(pattern => pattern.test(path))) {
      throw new Error(`Unexpected file in the public output: ${path}`);
    }
  }
}

await check(publicRoot);
