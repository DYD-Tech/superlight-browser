# Superlight Browser

Windows 上的全面屏极简浏览器：整窗是网页，悬浮球管其余的事。

## 下载

首页可直接下载最新版 Windows 安装包（MSI）和 Android 安装包（APK）。发布记录分别在 [Windows Releases](https://github.com/DYD-Tech/superlight-browser/releases) 和 [Android Releases](https://github.com/DYD-Tech/superlight-browser-release-android/releases)。

- Windows 10 / 11（64 位）和 Android 8.0 及以上
- 需要已安装 [WebView2 Runtime](https://developer.microsoft.com/microsoft-edge/webview2/)（多数电脑已有）

## 更新

两端可在应用内检查更新。官网的下载链接直接指向各仓库最新正式发布中的固定附件。首页和安装区通过 GitHub API 读取版本号，接口不可用时仍显示安装包类型并保留下载按钮。

## 说明

- 无扩展商店、无账号云同步、无信息流
- 浏览数据保存在本机；卸载时默认清除本程序留下的数据

问题与反馈请通过你获取本软件的渠道联系作者。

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

页面结构只维护 `src/pages/` 下的首页、隐私政策、使用条款三个模板；语言菜单共用 `src/partials/language-picker.html`。中文与英文文案分别保存在 `src/locales/zh.json` 和 `src/locales/en.json`，两份文案使用相同的键。模板用 `{{t.文案键}}` 引用文案，构建时自动进行 HTML 转义。

运行 `npm run build` 先生成中英文静态页面，再构建共享 CSS。构建使用 Node 自带的文件 API，不增加模板库依赖。缺少翻译或残留模板标记会中止构建。输出的 `web/*.html` 已忽略，请勿手动编辑；修改后的本地预览也需要重新构建。

两种语言共用页面结构和样式，必要的排版差异由 `html[lang=en]` 控制。首屏下载在两种语言中均纵向排列。中文首屏保留英文品牌副标题，英文首屏隐藏重复的品牌名。

默认入口按浏览器首选语言选择，非中文使用英文。手动切换通过 `?lang=zh` / `?lang=en` 保存偏好并保留当前页面类别；显式英文链接可分享。语言脚本和样式在 `web/assets/`。GitHub Actions 执行完整构建后只部署 `web/`。

## 部署路径检查

页面链接和资源使用相对路径，可部署在域名根目录或 `/superlight-browser/` 子目录。语言识别同时支持带 `.html` 和无后缀页面地址，适配 Cloudflare Pages 的地址规范化。

Cloudflare Pages 连接 Git 仓库时，构建命令使用 `npm run build`，输出目录使用 `web`；直接上传时上传本地完整构建后的 `web/` 内容。生成的页面未提交到 Git，不能跳过 Git 集成部署的构建步骤。

首页手机预览通过 iframe 的 `lang` 参数跟随父页面语言，复用同一套 HTML 和尺寸。文案在 `web/assets/mobile-home-preview/language.js`，可见英文与 Android 的 `UiTextEn.kt` 对齐（Nav、Games、Reading、Notes、Nutstore、Agent、Home）。
