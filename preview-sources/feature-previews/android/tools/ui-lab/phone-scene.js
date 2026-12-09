// 固定真机主页背景与共用底栏。参照截图 1000023522、BottomChromeBar 的槽位和入口。
const PhoneScene = {
  image: 'assets/phone-home-2026-11-06.jpg',
  backdrop() {
    return `<img class="phone-backdrop" src="${this.image}" alt="真机主页：极轻、搜索框和两排快捷链接" draggable="false">`;
  },
  toolbar(text = zh => zh) {
    return `<div class="tabs-chrome" aria-label="${text('底部工具栏', 'Bottom toolbar')}"><button data-action="back" aria-label="${text('返回', 'Back')}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15.8 5 7.6 12 15.8 19"/></svg></button><div class="home-pill"><span>${text('主页', 'Home')}</span><button class="address-input" data-action="address" aria-label="${text('输入网址', 'Enter address')}"></button><button class="address-tabs" data-action="reopen" aria-label="${text('显示标签列表', 'Show tabs')}"></button></div><button class="tab-count" data-action="menu" aria-label="${text('打开书签菜单', 'Open bookmarks menu')}">6</button><div class="chrome-progress" role="progressbar" aria-label="${text('网页加载进度', 'Page loading progress')}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" hidden><span></span></div></div>`;
  }
};
