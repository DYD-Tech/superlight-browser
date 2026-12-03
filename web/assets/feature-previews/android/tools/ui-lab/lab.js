// 实验室导航与版本分组。手机内部渲染仍由各页面负责。
const labLanguage = /^en(?:-|$)/i.test(new URLSearchParams(location.search).get('lang') || '') ? 'en' : 'zh';
const labText = (zh, en) => labLanguage === 'en' ? en : zh;

function initializeLab({page, variants, gallery, key, savePreviewState}) {
  const themes = [
    {id:'default', name:labText('默认主题', 'Default'), note:labText('手机正在使用', 'Current Android theme')},
    {id:'clear', name:labText('清透白', 'Clear white'), note:labText('主题设计中', 'In design')},
    {id:'soft', name:labText('雾屿', 'Soft mist'), note:labText('主题设计中', 'In design')}
  ];
  const groups = [
    {name: labText('可缩放 · 中英文', 'Scalable · Chinese and English'), pages: [
      {id:'home', name:labText('主页', 'Home'), file:'foundation.html?view=home'},
      {id:'transfer', name:labText('轻传', 'Nearby transfer'), file:'foundation.html?view=transfer'},
      {id:'agent', name:labText('智能助手', 'Agent'), file:'foundation.html?view=agent'},
      {id:'ai', name:labText('AI 浮层', 'AI overlay'), file:'foundation.html?view=ai'},
      {id:'lightapps', name:labText('轻应用', 'LightApps'), file:'foundation.html?view=lightapps'},
    ]},
    {name: labText('旧版 · 固定尺寸', 'Legacy · Fixed size'), pages: [
      {id:'toolbar', name:labText('底部工具栏', 'Bottom toolbar'), file:'foundation.html?view=toolbar'},
      {id:'menu', name:labText('书签与菜单', 'Bookmarks and menu'), file:'index.html'},
      {id:'history', name:labText('历史', 'History'), file:'history.html'},
      {id:'notes', name:labText('笔记', 'Notes'), file:'notes.html'},
      {id:'tabs', name:labText('标签页', 'Tabs'), file:'tabs.html'},
      {id:'settings', name:labText('设置系统', 'Settings'), file:'settings.html'},
      {id:'sheets', name:labText('宽卡片模板', 'Wide cards'), file:'sheets.html'},
    ]},
  ];
  const pages = groups.flatMap(group => group.pages);
  const params = new URLSearchParams(location.search);
  const backdrop = params.get('backdrop');
  if ((page === 'menu' && backdrop === 'folder') || (page === 'tabs' && backdrop === 'tab')) {
    if (page === 'menu') {
      for (const [id, value] of [['menu-language','zh'], ['content','many']]) {
        const select = document.getElementById(id);
        select.value = value;
        select.dispatchEvent(new Event('change'));
      }
    }
    const baseline = variants.find(v => v.role === 'baseline' && v.theme === 'default');
    const device = gallery.querySelector(`[${key}="${baseline.id}"] .device`);
    document.body.replaceChildren(device);
    document.body.className = 'lab-backdrop';
    return;
  }
  let theme = themes.some(t=>t.id===params.get('theme')) ? params.get('theme') : 'default';
  const main = document.querySelector('main');
  const header = document.querySelector('.lab-header');
  header.querySelector('.edition').textContent = labText('/ 极轻浏览器', '/ Superlight Browser');
  const badge = header.querySelector('.local-badge');
  if (badge && labLanguage === 'en') badge.lastChild.textContent = ' Local design lab';
  const language = document.createElement('label');
  language.className = 'lab-language';
  language.innerHTML = `<span>${labText('预览语言', 'Preview language')}</span><select aria-label="${labText('预览语言', 'Preview language')}"><option value="zh">中文</option><option value="en">English</option></select>`;
  const languageSelect = language.querySelector('select');
  languageSelect.value = labLanguage;
  languageSelect.addEventListener('change', () => {
    const url = new URL(location.href);
    url.searchParams.set('lang', languageSelect.value);
    savePreviewState?.(url.searchParams);
    location.href = url.href;
  });
  header.append(language);
  document.querySelector('.introduction').innerHTML = `<div><p class="eyebrow">THEME / PAGE / REVISION</p><h1>${labText('一次，只打磨一个界面。', 'Refine one screen at a time.')}</h1><p class="lead">${labText('先选主题与页面，再把调整方案放在当前版旁边比较。', 'Pick a theme and screen, then compare revisions with the current design.')}</p></div><p class="intro-note">${labText('原版参考独立保留', 'Original references are kept separately.')}<br>${labText('按场景的参考屏幕等比缩放', 'Previews use their original screen proportions.')}</p>`;
  const workspace = document.createElement('section');
  workspace.className = 'lab-workspace';
  workspace.innerHTML = `<div class="theme-choices" aria-label="${labText('选择主题', 'Theme')}">${themes.map(t=>`<button type="button" data-theme="${t.id}" aria-pressed="false"><span>${t.name}</span><small>${t.note}</small></button>`).join('')}</div><nav class="page-choices" aria-label="${labText('选择页面', 'Screens')}"></nav><div class="comparison-heading"><div><h2 id="comparison-title"></h2><p id="comparison-note" role="status"></p></div><label class="reference-toggle"><input type="checkbox" id="show-reference"> ${labText('显示原版参考', 'Show original reference')}</label></div>`;
  main.insertBefore(workspace, document.querySelector('.controls'));
  const empty = document.createElement('aside');
  empty.className = 'revision-empty';
  gallery.append(empty);
  const reference = workspace.querySelector('#show-reference');
  reference.closest('label').hidden = !variants.some(v=>v.role==='reference');
  const controls = document.querySelector('.controls');
  const cards = new Map(variants.map(v=>[v.id,gallery.querySelector(`[${key}="${v.id}"]`)]));
  // Implementation status and measured parity are separate. Evidence belongs to a scene.
  function syncLabel(variant) {
    const evidence = typeof variant.evidence === 'function' ? variant.evidence() : variant.evidence;
    if (evidence) return evidence.label;
    if (variant.synced) return labText('安卓已实现 · 本场景未登记双端验收', 'Implemented on Android · Parity check pending');
    return variant.statusLabel || (variant.role === 'proposal' ? labText('待确认方案', 'Revision pending review') : labText('基准待核对', 'Baseline pending review'));
  }
  function render() {
    const selectedTheme = themes.find(t=>t.id===theme);
    const active = variants.filter(v=>v.theme===theme && v.role!=='reference');
    const baseline = active.find(v=>v.role==='baseline');
    const proposals = active.filter(v=>v.role==='proposal');
    workspace.querySelectorAll('[data-theme]').forEach(b=>b.setAttribute('aria-pressed', b.dataset.theme===theme));
    workspace.querySelector('.page-choices').innerHTML = groups.map(group => `<section class="lab-page-group" aria-label="${group.name}">
      <h3>${group.name}</h3><div>${group.pages.map(p=>`<a href="${p.file}${p.file.includes('?')?'&amp;':'?'}theme=${theme}&amp;lang=${labLanguage}" ${p.id===page?'aria-current="page"':''}>${p.name}</a>`).join('')}</div>
    </section>`).join('');
    workspace.querySelector('#comparison-title').textContent = `${selectedTheme.name} / ${pages.find(p=>p.id===page).name}`;
    workspace.querySelector('#comparison-note').textContent = baseline ? `${syncLabel(baseline)} · ${labText(`${proposals.length} 份调整方案`, `${proposals.length} revisions`)}` : labText('这个主题的页面还没有设计。', 'No design for this theme yet.');
    document.title = `UI Lab · ${selectedTheme.name} · ${pages.find(p=>p.id===page).name}`;
    variants.forEach(v=>{
      const card = cards.get(v.id);
      card.hidden = v.role==='reference' ? !reference.checked : v.theme!==theme;
      card.style.order = v.role==='reference' ? 3 : v.role==='proposal' ? 1 : 0;
      card.querySelector('.study-number').textContent = v.role==='reference' ? labText('参考', 'Reference') : v.role==='proposal' ? labText('对比', 'Revision') : labText('基准', 'Baseline');
      card.querySelector('h2').textContent = v.role==='reference' ? (v.referenceLabel || labText('最初原版', 'Original')) : v.role==='proposal' ? v.name : labText('当前版', 'Current');
      card.querySelector('.tag').textContent = v.role==='reference' ? (v.statusLabel || labText('不随修改更新', 'Kept as originally captured')) : syncLabel(v);
    });
    controls.hidden = !baseline && !reference.checked;
    empty.hidden = proposals.length>0 || (Boolean(baseline) && reference.checked);
    empty.innerHTML = baseline
      ? labText('<span class="empty-mark">＋</span><h2>还没有调整方案</h2><p>下一次微调会出现在这里，<br>左侧当前版保留，方便逐项比较。</p><small>方案确认后移植，真机复核后更新基准。</small>', '<span class="empty-mark">＋</span><h2>No revisions yet</h2><p>Revisions will appear here beside the current design.</p><small>Update the baseline after checking the implementation on a device.</small>')
      : labText('<span class="empty-mark">○</span><h2>这个页面待设计</h2><p>该主题目前只有书签与菜单。<br>切换页面即可查看已有设计。</p>', '<span class="empty-mark">○</span><h2>No preview for this theme</h2><p>Choose another screen to see available designs.</p>');
  }
  workspace.addEventListener('click', event=>{
    const button = event.target.closest('[data-theme]');
    if (!button) return;
    theme = button.dataset.theme;
    reference.checked = false;
    const url = new URL(location.href);
    url.searchParams.set('theme', theme);
    history.replaceState(null, '', url);
    render();
  });
  controls.addEventListener('change', render);
  gallery.addEventListener('lab-scene-change', render);
  reference.addEventListener('change', render);
  render();
}
