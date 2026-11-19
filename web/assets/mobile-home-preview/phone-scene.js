// 固定真机主页背景与共用底栏。参照截图 1000023522、BottomChromeBar 的槽位和入口。
const PhoneScene = {
  image: 'assets/phone-home-2026-11-06.jpg',
  backdrop() {
    return `<img class="phone-backdrop" src="${this.image}" alt="真机主页：极轻、搜索框和两排快捷链接" draggable="false">`;
  },
  toolbar() {
    return `<div class="tabs-chrome" aria-label="底部工具栏"><button data-action="back" aria-label="返回"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15.8 5 7.6 12 15.8 19"/></svg></button><div class="home-pill"><span>主页</span><button class="address-input" data-action="address" aria-label="输入网址"></button><button class="address-tabs" data-action="reopen" aria-label="显示标签列表"></button></div><button class="tab-count" data-action="menu" aria-label="打开书签菜单">6</button><div class="chrome-progress" role="progressbar" aria-label="网页加载进度" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" hidden><span></span></div></div>`;
  }
};
