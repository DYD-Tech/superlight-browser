// Home screen markup from the generated Android start page, with local icons and demo actions.
const foundationHome = `
  <div class="foundation-start">
    <div class="foundation-status" aria-hidden="true"></div>
    <div class="wrap">
  <h1>${labText('极轻', 'Superlight')}</h1>
  <form class="search" role="search">
    <div class="bar">
      <svg viewBox="0 0 24.0 24.0" aria-hidden="true"><path fill-rule="nonzero" d="M15.5 14.0L14.71 14.0 14.43 13.73C15.41 12.59 16.0 11.11 16.0 9.5 16.0 5.91 13.09 3.0 9.5 3.0 5.91 3.0 3.0 5.91 3.0 9.5 3.0 13.09 5.91 16.0 9.5 16.0 11.11 16.0 12.59 15.41 13.73 14.43L14.0 14.71 14.0 15.5 19.0 20.49 20.49 19.0 15.5 14.0ZM9.5 14.0C7.01 14.0 5.0 11.99 5.0 9.5 5.0 7.01 7.01 5.0 9.5 5.0 11.99 5.0 14.0 7.01 14.0 9.5 14.0 11.99 11.99 14.0 9.5 14.0Z"/></svg>
      <input name="q" type="search" enterkeyhint="go" autocomplete="off" placeholder="${labText('搜索或输入网址', 'Search or enter address')}">
      <button type="button" class="clear-home-search" hidden aria-label="${labText('清除', 'Clear')}"><svg viewBox="0 0 24.0 24.0" aria-hidden="true"><path fill-rule="nonzero" d="M19.0 6.41L17.59 5.0 12.0 10.59 6.41 5.0 5.0 6.41 10.59 12.0 5.0 17.59 6.41 19.0 12.0 13.41 17.59 19.0 19.0 17.59 13.41 12.0 19.0 6.41Z"/></svg></button>
      <a class="scan" href="sl://scan" data-home-action="scan" aria-label="${labText('扫码', 'Scan')}"><svg viewBox="0 0 24.0 24.0" aria-hidden="true"><path fill-rule="nonzero" d="M14.12 4.0L15.95 6.0 20.0 6.0 20.0 18.0 4.0 18.0 4.0 6.0 8.05 6.0 9.88 4.0 14.12 4.0M15.0 2.0L9.0 2.0 7.17 4.0 4.0 4.0C2.9 4.0 2.0 4.9 2.0 6.0L2.0 18.0C2.0 19.1 2.9 20.0 4.0 20.0L20.0 20.0C21.1 20.0 22.0 19.1 22.0 18.0L22.0 6.0C22.0 4.9 21.1 4.0 20.0 4.0L16.83 4.0 15.0 2.0ZM12.0 9.0C13.65 9.0 15.0 10.35 15.0 12.0 15.0 13.65 13.65 15.0 12.0 15.0 10.35 15.0 9.0 13.65 9.0 12.0 9.0 10.35 10.35 9.0 12.0 9.0M12.0 7.0C9.24 7.0 7.0 9.24 7.0 12.0 7.0 14.76 9.24 17.0 12.0 17.0 14.76 17.0 17.0 14.76 17.0 12.0 17.0 9.24 14.76 7.0 12.0 7.0Z"/></svg></a>
    </div>
  </form>
  <div class="pager" id="pager">
      <div class="page" data-page="0">
        <a class="tile" href="https://dydlab.com/nav" target="_blank" rel="noopener"><span class="icon"><img src="assets/foundation-home/nav.png" alt=""></span><span class="name">${labText('导航', 'Nav')}</span></a>
        <a class="tile" href="https://game.dydlab.com" target="_blank" rel="noopener"><span class="icon"><img src="assets/foundation-home/game.png" alt=""></span><span class="name">${labText('游戏', 'Games')}</span></a>
        <a class="tile" href="sl://reading" data-home-action="reading"><span class="icon"><span class="glyph"><svg viewBox="0 0 32 32" aria-hidden="true"><path fill="#008577" d="M1 5Q9 4 15 10V28Q9 22 1 22Z"/><path fill="#21B99E" d="M17 10Q23 4 31 5V22Q23 22 17 28Z"/></svg></span></span><span class="name">${labText('阅读', 'Reading')}</span></a>
        <a class="tile" href="sl://notes" data-home-action="notes"><span class="icon"><span class="glyph"><svg viewBox="0 0 32 32" aria-hidden="true"><path fill="#6956BD" d="M7 3H25Q28 3 28 6V18L18 28H7Q4 28 4 25V6Q4 3 7 3Z"/><path fill="#B9ACF6" d="M18 28V21Q18 18 21 18H28Z"/><path fill="#F7F4FF" d="M9 9H22V11.5H9ZM9 14H17V16.5H9Z"/></svg></span></span><span class="name">${labText('笔记', 'Notes')}</span></a>
        <a class="tile" href="https://www.notion.com" target="_blank" rel="noopener"><span class="icon"><img src="assets/foundation-home/notion.png" alt=""></span><span class="name">Notion</span></a>
        <a class="tile" href="https://www.jianguoyun.com" target="_blank" rel="noopener"><span class="icon"><img src="assets/foundation-home/jianguoyun.png" alt=""></span><span class="name">${labText('坚果云', 'Nutstore')}</span></a>
        <a class="tile" href="https://localsend.org" target="_blank" rel="noopener"><span class="icon"><img src="assets/foundation-home/localsend.png" alt=""></span><span class="name">LocalSend</span></a>
        <a class="tile" href="sl://agent" data-home-action="agent"><span class="icon"><span class="glyph"><svg viewBox="0 0 32 32" aria-hidden="true"><path fill="#246BEB" d="M9 4H23Q29 4 29 10V19Q29 25 23 25H15L7 30V24Q3 22 3 18V10Q3 4 9 4Z"/><path fill="#58BCFA" d="M29 18V19Q29 25 23 25H15L7 30V25L15 21H23Q27 21 29 18Z"/><path fill="#FFFFFF" d="M15 7.5C16 11.5 17.5 13 21.5 14C17.5 15 16 16.5 15 20.5C14 16.5 12.5 15 8.5 14C12.5 13 14 11.5 15 7.5Z"/><path fill="#BEE8FF" d="M23 7L23.8 9.2L26 10L23.8 10.8L23 13L22.2 10.8L20 10L22.2 9.2Z"/></svg></span></span><span class="name">${labText('智能助手', 'Agent')}</span></a>
      </div>
</div>
  <div class="dots" aria-hidden="true"><i class="on"></i><i></i></div>
</div>
  </div>`;

function bindFoundationHome(screen, navigate) {
  const home = screen.querySelector('.foundation-start');
  if (!home) return;
  const search = home.querySelector('.search input');
  const clear = home.querySelector('.clear-home-search');
  const refreshClear = () => { clear.hidden = !search.value; };
  search.addEventListener('input', refreshClear);
  clear.addEventListener('click', () => { search.value = ''; refreshClear(); search.focus(); });
  home.querySelector('.search').addEventListener('submit', event => {
    event.preventDefault();
    if (search.value.trim()) navigate('search');
  });
  home.addEventListener('click', event => {
    const action = event.target.closest('[data-home-action]')?.dataset.homeAction;
    if (action) {
      event.preventDefault();
      navigate(action);
    }
  });
}
