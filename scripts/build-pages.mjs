import { readFile, writeFile } from "node:fs/promises";

const root = new URL("../", import.meta.url);
const read = path => readFile(new URL(path, root), "utf8");
const escapeHtml = value => value.replace(/[&<>"']/g, character => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
})[character]);

const languagePicker = await read("src/partials/language-picker.html");
const siteHeader = await read("src/partials/site-header.html");
const extensionInstall = await read("src/partials/extension-install.html");
const featureGallery = await read("src/partials/feature-gallery.html");
const translations = {
  zh: JSON.parse(await read("src/locales/zh.json")),
  en: JSON.parse(await read("src/locales/en.json")),
};
if (JSON.stringify(Object.keys(translations.zh).sort()) !== JSON.stringify(Object.keys(translations.en).sort())) {
  throw new Error("Chinese and English translation keys must match.");
}

for (const page of ["index", "privacy", "terms", "extension", "download"]) {
  const template = (await read(`src/pages/${page}.html`))
    .replaceAll("{{> site-header}}", siteHeader.trim())
    .replaceAll("{{> language-picker}}", languagePicker)
    .replaceAll("{{> extension-install}}", extensionInstall.trim())
    .replaceAll("        {{> feature-gallery}}", featureGallery.trimEnd());
  for (const language of ["zh", "en"]) {
    const values = {
      page,
      language,
      htmlLang: language === "zh" ? "zh-CN" : "en",
      suffix: language === "zh" ? "" : ".en",
      homePrefix: page === "index" ? "" : language === "zh" ? "index.html" : "index.en.html",
      downloadCurrent: page === "download" ? 'aria-current="page"' : "",
      extensionCurrent: page === "extension" ? 'aria-current="page"' : "",
      zhCurrent: language === "zh" ? 'aria-current="true"' : "",
      enCurrent: language === "en" ? 'aria-current="true"' : "",
    };
    const html = template.replace(/{{([\w.]+)}}/g, (_, key) => {
      if (key.startsWith("t.")) {
        const value = translations[language][key.slice(2)];
        if (typeof value !== "string") throw new Error(`Missing ${language} translation: ${key}`);
        return escapeHtml(value);
      }
      if (!(key in values)) throw new Error(`Unknown template value: ${key}`);
      return values[key];
    });
    if (html.includes("{{")) throw new Error(`Unresolved template in ${page}`);
    await writeFile(new URL(`web/${page}${values.suffix}.html`, root), html);
  }
}
console.log("Built 5 shared templates in Chinese and English.");
