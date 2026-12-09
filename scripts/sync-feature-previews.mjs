import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const workspace = fileURLToPath(new URL('../../', import.meta.url));
const android = 'superlight-browser-android';
const rust = 'superlight-browser-rust';
const assets = join(workspace, 'superlight-browser-site/preview-sources/feature-previews');

// Preserve the Lab paths so its relative application assets resolve without rewrites.
const androidLab = [
  'foundation.html', 'foundation.js', 'foundation.css', 'foundation-home.js',
  'foundation-home.css', 'foundation-transfer.js', 'foundation-transfer.css',
  'phone-scene.css', 'phone-scene.js', 'phone-frame.css', 'phone-frame.js',
  'menu.css', 'lab.css', 'lab.js', 'agent-preview/screen.html', 'agent-preview/demo.js',
  'assets/phone-home-2026-11-06.jpg', 'assets/status-indicators-2026-11-06.png',
  ...['nav', 'game', 'notion', 'jianguoyun', 'localsend'].map(name => `assets/foundation-home/${name}.png`),
];
const androidApp = [
  'app-theme.css', 'note-editor/note-editor.min.js', 'agent/agent.css', 'agent/conversation.css',
  'agent/agent-i18n.js', 'agent/agent.js', 'agent/conversations.js',
];
const desktopLab = ['index.html', 'nearby.html', 'nearby.preview.js', 'floating-toolbar.png'];

const sources = [
  [android, 'tools/ui-lab', androidLab],
  [android, 'app/src/main/assets', androidApp],
  [rust, 'tools/ui-lab/scenes/nearby', desktopLab],
];

const desktopHome = ['index.html', 'home.html', 'home.en.html', 'home.init.js', 'home.init.en.js',
  'strings.js', 'strings.en.js', 'theme.css', 'dlg.css', 'home-bg.css', 'home-link-dialog.js', 'floating-toolbar.png'];

await Promise.all(desktopHome.map(async file => {
  const source = join(workspace, rust, 'tools/ui-lab/scenes/home', file);
  const target = join(workspace, 'superlight-browser-site/preview-sources/desktop-home-preview', file);
  if (file === 'index.html') {
    // The homepage crops its hero window at 960 × 630.
    const wrapper = await readFile(source, 'utf8');
    await writeFile(target, wrapper.replace('aspect-ratio: 8 / 5', 'aspect-ratio: 16 / 10.5')
      .replace('height: 600px', 'height: 630px').replace('top: 44px', 'top: 59px'));
  } else if (file.endsWith('.html')) {
    // Keep the read-only hero from moving focus or opening the mobile keyboard on load.
    const page = await readFile(source, 'utf8');
    await writeFile(target, page.replace('autofocus autocomplete="off"', 'disabled'));
  } else {
    await copyFile(source, target);
  }
}));

await Promise.all(sources.flatMap(([repo, directory, files]) => files.map(async file => {
  const platform = repo === android ? 'android' : 'windows';
  const target = join(assets, platform, directory, file);
  await mkdir(dirname(target), { recursive: true });
  await copyFile(join(workspace, repo, directory, file), target);
})));
