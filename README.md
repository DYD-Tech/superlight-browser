# Superlight Browser

Windows 上的全面屏极简浏览器：整窗是网页，悬浮球管其余的事。

## 下载

首页可直接下载最新版 Windows 安装包（MSI）和 Android 安装包（APK）。Windows 两边都走 GitHub。中文页的 Android 安装包走 [Gitee Releases](https://gitee.com/dyd-tech/superlight-browser-release-android/releases)，英文页仍走 [GitHub Android Releases](https://github.com/DYD-Tech/superlight-browser-release-android/releases)。Windows 发布记录在 [Windows Releases](https://github.com/DYD-Tech/superlight-browser/releases)。

- Windows 10 / 11（64 位）和 Android 8.0 及以上
- 需要已安装 [WebView2 Runtime](https://developer.microsoft.com/microsoft-edge/webview2/)（多数电脑已有）

## 更新

两端可在应用内检查更新。Gitee 没有 GitHub 那种 `/releases/latest/download/文件名` 地址。中英文页的 Android 按钮先都写成 GitHub 的 latest 下载地址，保证没脚本时也能下到当前正式包。打开中文页后再向 Gitee 查询最新发行并改写链接。首页版本号：Windows 和英文 Android 读 GitHub API，中文 Android 读 Gitee API；接口不可用时仍显示安装包类型并保留 GitHub 下载按钮。

## 说明

- 无扩展商店、无账号云同步、无信息流
- 浏览数据保存在本机；卸载时默认清除本程序留下的数据

问题与反馈请通过你获取本软件的渠道联系作者。

## 官网设计

功能展图采用「图即代码」。设计与开发从[官网设计标准](doc/官网设计标准-图即代码.md)开始。UI Lab 素材更新见[展廊同步说明](doc/截图清单.md#首页特性展廊)。

## 前端资源

网站直接加载仓库中的 `web/assets/site.css`。修改 src 模板的 Tailwind 类名或 `tailwind.config.cjs` 后，在官网仓库运行以下命令并提交生成的样式。

```sh
npm ci
npm run build
```

字体在 `web/assets/fonts/`，包含 Outfit 和 Geist，汉字由系统字体显示。首屏预载两种常用文本字体。使用本地字体完成文字绘制，浏览器在字体不可用时使用系统字体。Material Symbols 图标以 SVG 形式内嵌在首页，许可保留在 `web/assets/fonts/Material-Symbols-Apache-2.0.txt`。图标源为 [Material Symbols](https://github.com/google/material-design-icons/tree/master/symbols/web)。

## 网站目录与部署

`web/` 是网站发布根目录，包含页面及本地资源。构建配置保留在仓库根目录，开发资料放在 `doc/`，参考材料放在 `ref/`。

在仓库根目录运行 `npm ci`、`npm run build`，样式输出到 `web/assets/site.css`。
本地预览运行 `python -m http.server 8080 --directory web`，访问 http://localhost:8080/。

GitHub Pages 的 Build and deployment / Source 选择 **GitHub Actions**。工作流 `.github/workflows/pages.yml` 在 main 分支的网站模板、文案、资源或构建文件更新时生成页面并构建 CSS，并仅上传 `web/`。也可手动触发。网址中无需添加 `/web/`。实际发布仍需要推送并启用仓库 Pages。

## 中英文页面

页面结构只维护 `src/pages/` 下的首页、隐私政策、使用条款、扩展介绍和下载页模板；语言菜单共用 `src/partials/language-picker.html`。 首页和扩展页共用 `src/partials/site-header.html`、`web/assets/site-header.css` 和 `web/assets/site-header.js`。中文与英文文案分别保存在 `src/locales/zh.json` 和 `src/locales/en.json`，两份文案使用相同的键。模板用 `{{t.文案键}}` 引用文案，构建时自动进行 HTML 转义。Android 下载地址也放在这对文案里（`index.android_apk_url`），中英文都先写 GitHub latest。中文页由 `web/assets/release-versions.js` 在能连上 Gitee 时改成最新发行附件，换标签不用改网站源文件。

运行 `npm run build` 先生成中英文静态页面，再构建共享 CSS。构建使用 Node 自带的文件 API，不增加模板库依赖。缺少翻译或残留模板标记会中止构建。输出的 `web/*.html` 已忽略，请勿手动编辑；修改后的本地预览也需要重新构建。

两种语言共用页面结构和样式，必要的排版差异由 `html[lang=en]` 控制。首屏下载在两种语言中均纵向排列。中文首屏保留英文品牌副标题，英文首屏隐藏重复的品牌名。

默认入口按浏览器首选语言选择，非中文使用英文。手动切换通过 `?lang=zh` / `?lang=en` 保存偏好并保留当前页面类别；显式英文链接可分享。语言脚本和样式在 `web/assets/`。GitHub Actions 执行完整构建后只部署 `web/`。

## 部署路径检查

页面链接和资源使用相对路径，可部署在域名根目录或 `/superlight-browser/` 子目录。语言识别同时支持带 `.html` 和无后缀页面地址，适配 Cloudflare Pages 的地址规范化。

Cloudflare Pages 连接 Git 仓库时，构建命令使用 `npm run build`，输出目录使用 `web`；直接上传时上传本地完整构建后的 `web/` 内容。生成的页面未提交到 Git，不能跳过 Git 集成部署的构建步骤。

## 搜索引擎站点地图

`npm run build` 会按中英文发布页面生成 `web/sitemap.xml`，网址与 HTML 的 canonical 和 hreflang 保持一致。404 页面使用 `noindex`。部署后，在 Search Console 的 `browser.dydlab.com` 资源下提交 `https://browser.dydlab.com/sitemap.xml`。同域的 `robots.txt` 也会声明这个地址。

首页的 Windows 与 Android 预览源稿分别在 `preview-sources/desktop-home-preview/` 和 `preview-sources/mobile-home-preview/`。修改源稿后，运行 `npm run export:hero`，用本机 Chrome 生成中英文四张 WebP，再运行 `npm run build` 预览。需要指定其他 Chromium 浏览器时，设置 `HERO_PREVIEW_BROWSER` 为可执行文件路径。生成文件在 `web/assets/hero-previews/`，随源稿一起提交。

特性区的设备画面沿用同步到 `preview-sources/feature-previews/` 的 UI Lab 场景。更新源场景并同步后，运行 `npm run export:features` 生成 `web/assets/feature-images/` 下的中英文 WebP。手机以 360 × 720 的视口渲染。连线、步骤和操作说明由展廊模板与样式维护。
