// Visible labels match Android's UiTextEn.kt; website locale comes from the parent page.
const previewEnglish = {
  "极轻": "Superlight",
  "搜索或输入网址": "Search or type an address",
  "清除": "Clear",
  "扫码": "Scan",
  "导航": "Nav",
  "游戏": "Games",
  "阅读": "Reading",
  "笔记": "Notes",
  "坚果云": "Nutstore",
  "智能助手": "Agent",
  "主页": "Home",
  "底部工具栏": "Bottom bar",
  "返回": "Back",
  "输入网址": "Enter address",
  "显示标签列表": "Show tabs",
  "打开书签菜单": "Open bookmarks menu",
  "网页加载进度": "Page loading progress"
};

function localizePreview(root) {
  const english = new URLSearchParams(location.search).get("lang") === "en";
  document.documentElement.lang = english ? "en" : "zh-CN";
  document.title = english ? "Superlight Android home preview" : "极轻浏览器 Android 主页";
  if (!english) return;

  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const node = walker.currentNode;
    const text = node.textContent.trim();
    if (previewEnglish[text]) node.textContent = node.textContent.replace(text, previewEnglish[text]);
  }
  root.querySelectorAll("[placeholder], [aria-label]").forEach(element => {
    for (const attribute of ["placeholder", "aria-label"]) {
      const value = element.getAttribute(attribute);
      if (previewEnglish[value]) element.setAttribute(attribute, previewEnglish[value]);
    }
  });
}
