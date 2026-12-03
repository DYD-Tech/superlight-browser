const foundationParams = new URLSearchParams(location.search);
const requestedPage = foundationParams.get('view');
const foundationPage = ['toolbar', 'transfer', 'agent', 'ai', 'lightapps'].includes(requestedPage) ? requestedPage : 'home';
const foundationGallery = document.querySelector('#foundation-gallery');
const screenOnly = foundationParams.get('screen') === '1';
document.documentElement.lang = labText('zh-CN', 'en');

function foundationGestureGuide() {
  return `<div class="foundation-gesture-guide" role="dialog" aria-modal="true" tabindex="-1"
    aria-label="${labText('新手手势说明', 'Toolbar guide')}" aria-describedby="foundation-gesture-tip" hidden>
    <div class="foundation-gesture-content">
      <div class="foundation-gesture-intro">
        <p id="foundation-gesture-tip">${labText('试试长按或上划底栏按键。', 'Try holding or swiping up on any toolbar button.')}</p>
        <button type="button" class="foundation-gesture-done">${labText('知道了', 'Got it')}</button>
      </div>
      <dl class="foundation-gesture-grid">
        <div class="gesture-back"><dt>${labText('返回键', 'Back button')}</dt><dd>${labText('后退', 'Go back')}</dd></div>
        <div class="gesture-menu"><dt>${labText('菜单键', 'Menu button')}</dt><dd>${labText('打开菜单', 'Open menu')}</dd></div>
        <div class="gesture-address-left"><dt>${labText('地址栏左侧', 'Address bar left')}</dt><dd>${labText('编辑网址', 'Edit address')}</dd></div>
        <div class="gesture-address-right"><dt>${labText('地址栏右侧', 'Address bar right')}</dt><dd>${labText('查看标签页', 'View tabs')}</dd></div>
      </dl>
    </div>
    <div class="foundation-gesture-lines" aria-hidden="true">
      <i class="gesture-back"></i><i class="gesture-menu"></i>
      <i class="gesture-address-left"></i><i class="gesture-address-right"></i>
    </div>
  </div>`;
}

function foundationScreen(interactive, currentHome = false) {
  return `<section class="phone phone-scene" aria-label="${interactive ? labText('主页与工具栏预览', 'Home and toolbar preview') : labText('真机截图', 'Device screenshot')}">
    ${currentHome ? foundationHome : PhoneScene.backdrop()}${interactive ? `${PhoneScene.toolbar(labText)}
      ${currentHome ? '' : `<img class="scene-reference-overlay" src="${PhoneScene.image}" alt="半透明真机对照" hidden>`}
      <div class="phone-toast" role="status"></div>
      ${currentHome ? foundationGestureGuide() : ''}` : ''}
  </section>`;
}

function showFoundationState(screen, { overlay, progress, guide = false }) {
  const reference = screen.querySelector('.scene-reference-overlay');
  if (reference) reference.hidden = !overlay;
  const bar = screen.querySelector('.chrome-progress');
  bar.hidden = progress === 0 || progress === 100;
  bar.setAttribute('aria-valuenow', String(progress));
  bar.style.setProperty('--load-progress', `${progress}%`);
  showFoundationGuide(screen, guide);
}

function showFoundationGuide(screen, visible) {
  const guide = screen.querySelector('.foundation-gesture-guide');
  if (!guide || guide.hidden === !visible) return;
  guide.hidden = !visible;
  screen.classList.toggle('foundation-guide-open', visible);
  screen.querySelector('.foundation-start').inert = visible;
  screen.querySelector('.tabs-chrome').inert = visible;
  if (visible) guide.focus({ preventScroll: true });
}

function followFoundationAction(action) {
  if (action === 'home') location.href = `foundation.html?view=home&lang=${labLanguage}`;
  if (action === 'reopen') location.href = `tabs.html?theme=default&lang=${labLanguage}`;
  if (action === 'menu') location.href = `index.html?theme=default&lang=${labLanguage}`;
  if (action === 'notes') location.href = `notes.html?theme=default&lang=${labLanguage}`;
  if (action === 'agent') location.href = `foundation.html?view=agent&lang=${labLanguage}`;
}

function bindFoundationScreen(screen, navigate) {
  let timer;
  screen.addEventListener('click', event => {
    const action = event.target.closest('[data-action]')?.dataset.action;
    if (!action) return;
    if (action === 'reopen' || action === 'menu') {
      navigate(action);
      return;
    }
    const toast = screen.querySelector('.phone-toast');
    toast.textContent = action === 'address' ? labText('演示：输入网址', 'Preview: enter address') : labText('当前已经是主页', 'Already on Home');
    clearTimeout(timer);
    timer = setTimeout(() => { toast.textContent = ''; }, 2200);
  });
}

function foundationLightAppsScreen() {
  const title = labText('轻应用管理', 'Manage LightApps');
  const apps = [labText('晨间清单', 'Morning Checklist'), labText('口袋换算', 'Pocket Converter')];
  return `<section class="phone phone-scene lightapps-screen" aria-labelledby="lightapps-title">
    <div class="foundation-status" aria-hidden="true"></div>
    <header class="lightapps-header">
      <span class="lightapps-back" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="m14 5-7 7 7 7M7 12h14"/></svg></span>
      <h1 id="lightapps-title">${title}</h1>
    </header>
    <div class="lightapps-content">
      <section>
        <h2>${labText('本地轻应用', 'Local LightApps')}</h2>
        <ul class="lightapps-card" role="list">
          ${apps.map(name => `<li><span>${name}</span><span class="lightapps-open">${labText('启动', 'Open')}</span></li>`).join('')}
        </ul>
      </section>
      <section>
        <h2>${labText('已发布的轻应用', 'Published LightApps')}</h2>
        <div class="lightapps-card lightapps-published">
          <div class="lightapps-published-label">
            <span>${apps[0]}</span>
            <small>example.puter.site</small>
          </div>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg>
        </div>
      </section>
    </div>
    <div class="foundation-agent-system-nav" aria-hidden="true"></div>
  </section>`;
}

if (screenOnly && foundationPage === 'lightapps') {
  document.title = labText('轻应用管理', 'Manage LightApps');
  document.body.classList.add('foundation-screen-document');
  document.body.innerHTML = `<div class="device">${foundationLightAppsScreen()}</div>`;
} else if (screenOnly && foundationPage === 'ai') {
  document.body.classList.add('foundation-screen-document');
  document.body.innerHTML = `<div class="device">${foundationScreen(true, true)}</div>`;
  const screen = document.querySelector('.phone');
  screen.classList.add('foundation-agent-screen', 'foundation-ai-screen');
  screen.insertAdjacentHTML('beforeend', `
    <div class="foundation-ai-layer">
      <button type="button" class="foundation-ai-scrim" aria-label="${labText('收起浮层', 'Collapse overlay')}"></button>
      <div class="foundation-ai-area">
        <section class="foundation-ai-sheet" aria-label="${labText('AI 浮层', 'AI overlay')}">
          <div class="foundation-ai-handle" role="slider" tabindex="0" aria-label="${labText('浮层高度', 'Overlay height')}"
            aria-valuemin="35" aria-valuemax="92" aria-valuenow="80"></div>
          <iframe title="${labText('浏览器智能助手', 'Browser Agent')}" src="agent-preview/screen.html?chrome=overlay&amp;lang=${labLanguage}"></iframe>
        </section>
      </div>
      <div class="foundation-ai-toolbar" aria-label="${labText('浮层工具栏', 'Overlay toolbar')}">
        <button type="button" data-ai-close aria-label="${labText('关闭', 'Close')}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg></button>
        <span class="foundation-ai-provider">${labText('浏览器智能助手', 'Browser Agent')}</span>
        <button type="button" data-ai-collapse aria-label="${labText('收起', 'Collapse')}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></button>
      </div>
    </div>
    <div class="foundation-agent-system-nav" aria-hidden="true"></div>`);
  const layer = screen.querySelector('.foundation-ai-layer');
  const normalBar = screen.querySelector('.tabs-chrome');
  const home = screen.querySelector('.foundation-start');
  const panel = screen.querySelector('.foundation-ai-sheet');
  const chat = panel.querySelector('iframe');
  const chatUrl = chat.getAttribute('src');
  const handle = panel.querySelector('.foundation-ai-handle');
  let height = 80;
  let drag = null;
  function setHeight(value) {
    height = Math.max(35, Math.min(92, value));
    panel.style.height = `${height}%`;
    handle.setAttribute('aria-valuenow', String(Math.round(height)));
  }
  handle.addEventListener('pointerdown', event => {
    drag = { y: event.clientY, height, area: panel.parentElement.clientHeight };
    handle.setPointerCapture(event.pointerId);
  });
  handle.addEventListener('pointermove', event => {
    if (drag && drag.area > 0) setHeight(drag.height + 100 * (drag.y - event.clientY) / drag.area);
  });
  handle.addEventListener('lostpointercapture', () => { drag = null; });
  handle.addEventListener('keydown', event => {
    if (!['ArrowUp', 'ArrowDown'].includes(event.key)) return;
    event.preventDefault();
    setHeight(height + (event.key === 'ArrowUp' ? 5 : -5));
  });
  function showAiOverlay(state, report = false) {
    const open = state === 'open';
    layer.hidden = !open;
    normalBar.hidden = open;
    home.inert = open;
    if (open && !chat.hasAttribute('src')) chat.setAttribute('src', chatUrl);
    if (report && parent !== window) parent.postMessage({ type: 'foundation-ai-state', state }, '*');
  }
  screen.querySelector('[data-ai-close]').addEventListener('click', () => {
    showAiOverlay('closed', true);
    chat.removeAttribute('src');
  });
  for (const control of screen.querySelectorAll('[data-ai-collapse], .foundation-ai-scrim')) {
    control.addEventListener('click', () => showAiOverlay('closed', true));
  }
  const address = screen.querySelector('.home-pill');
  let addressTouch = null;
  address.addEventListener('touchstart', event => {
    addressTouch = event.touches.length === 1 ? event.touches[0] : null;
  }, { passive: true });
  address.addEventListener('touchend', event => {
    const end = event.changedTouches[0];
    if (addressTouch && end) {
      const up = addressTouch.clientY - end.clientY;
      if (up >= 24 && up >= Math.abs(addressTouch.clientX - end.clientX)) showAiOverlay('open', true);
    }
    addressTouch = null;
  }, { passive: true });
  address.addEventListener('touchcancel', () => { addressTouch = null; }, { passive: true });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !layer.hidden) showAiOverlay('closed', true);
  });
  window.addEventListener('message', event => {
    if (event.source === parent && event.data?.type === 'foundation-state') showAiOverlay(event.data.aiState);
  });
  showAiOverlay(foundationParams.get('overlay') === 'closed' ? 'closed' : 'open');
} else if (screenOnly && foundationPage === 'agent') {
  document.body.classList.add('foundation-screen-document');
  document.body.innerHTML = `<div class="device"><section class="phone phone-scene foundation-agent-screen" aria-label="${labText('智能助手预览', 'Agent preview')}">
    <div class="foundation-status" aria-hidden="true"></div>
    <iframe src="agent-preview/screen.html?chrome=tab&amp;lang=${labLanguage}" title="${labText('安卓智能助手', 'Android Agent')}"></iframe>
    ${PhoneScene.toolbar(labText)}
    <div class="foundation-agent-system-nav" aria-hidden="true"></div>
  </section></div>`;
  const agentScreen = document.querySelector('.foundation-agent-screen');
  const agentFrame = agentScreen.querySelector('iframe');
  document.querySelector('.home-pill span').textContent = labText('智能助手', 'Agent');
  document.querySelector('.tab-count').textContent = '2';
  const toolbar = document.querySelector('.tabs-chrome');
  function showAgentToolbar(state) {
    const hidden = state === 'hidden';
    agentScreen.classList.toggle('foundation-agent-toolbar-hidden', hidden);
    toolbar.inert = hidden;
  }
  showAgentToolbar(foundationParams.get('toolbar'));
  window.addEventListener('message', event => {
    if (event.source === parent && event.data?.type === 'foundation-state') {
      showAgentToolbar(event.data.agentToolbar);
    }
    if (event.source === agentFrame.contentWindow && event.data?.type === 'foundation-agent-toolbar') {
      const state = event.data.state;
      if (state !== 'shown' && state !== 'hidden') return;
      showAgentToolbar(state);
      if (parent !== window) parent.postMessage({ type: 'foundation-agent-toolbar', state }, '*');
    }
  });
  toolbar.querySelector('[data-action="back"]').addEventListener('click', () => {
    if (parent === window) followFoundationAction('home');
    else parent.postMessage({type:'foundation-action', action:'home'}, '*');
  });
  for (const control of toolbar.querySelectorAll('button:not([data-action="back"])')) {
    control.disabled = true;
  }
} else if (screenOnly && foundationPage === 'transfer') {
  document.body.classList.add('foundation-screen-document');
  document.body.innerHTML = `<div class="device">${foundationTransferScreen()}</div>`;
  const transfer = bindFoundationTransfer(document.querySelector('.transfer-screen'), () => {
    if (parent === window) followFoundationAction('home');
    else parent.postMessage({type:'foundation-action', action:'home'}, '*');
  });
  transfer.showNearby(foundationParams.get('nearby'));
  window.addEventListener('message', event => {
    if (event.source === parent && event.data?.type === 'foundation-state') {
      transfer.showNearby(event.data.nearby);
    }
  });
} else if (screenOnly) {
  document.body.classList.add('foundation-screen-document');
  document.body.innerHTML = `<div class="device">${foundationScreen(true, true)}</div>`;
  const screen = document.querySelector('.phone');
  const guide = screen.querySelector('.foundation-gesture-guide');
  function dismissGuide() {
    showFoundationGuide(screen, false);
    if (parent !== window) parent.postMessage({ type: 'foundation-guide-dismissed' }, '*');
  }
  guide.querySelector('button').addEventListener('click', dismissGuide);
  guide.addEventListener('keydown', event => {
    if (event.key === 'Escape') dismissGuide();
    if (event.key === 'Tab') {
      event.preventDefault();
      guide.querySelector('button').focus();
    }
  });
  showFoundationGuide(screen, foundationParams.get('guide') === '1');
  bindFoundationScreen(screen, action => parent.postMessage({ type: 'foundation-action', action }, '*'));
  bindFoundationHome(screen, action => {
    if (['notes', 'agent'].includes(action)) {
      if (parent === window) followFoundationAction(action);
      else parent.postMessage({ type: 'foundation-action', action }, '*');
    } else {
      screen.querySelector('.phone-toast').textContent = {
        reading: labText('演示：打开阅读', 'Preview: open Reading'),
        scan: labText('演示：扫码', 'Preview: scan'),
        search: labText('演示：搜索或前往', 'Preview: search or go')
      }[action];
    }
  });
  window.addEventListener('message', event => {
    if (event.source === parent && event.data?.type === 'foundation-state') {
      showFoundationState(screen, event.data);
    }
  });
} else {
  if (labLanguage === 'en') {
    document.querySelectorAll('[data-en]').forEach(node => { node.textContent = node.dataset.en; });
    document.querySelector('.controls').setAttribute('aria-label', 'Preview controls');
  }
  const isTransfer = foundationPage === 'transfer';
  const isAgent = foundationPage === 'agent';
  const isAi = foundationPage === 'ai';
  const isHome = foundationPage === 'home';
  const isLightApps = foundationPage === 'lightapps';
  const fixedPreview = {
    ai: [labText('AI 浮层预览', 'AI overlay preview'), labText('安卓 AI 浮层，服务选中浏览器智能助手。', 'Android AI overlay with Browser Agent selected.')],
    agent: [labText('智能助手预览', 'Agent preview'), labText('安卓智能助手的新对话，使用未连接账号状态。', 'A fresh, signed-out conversation in Android Agent.')],
    transfer: [labText('轻传预览', 'Nearby transfer preview'), labText('按现有安卓轻传页复绘。已发现设备使用样本数据。', 'Android Nearby transfer with sample device discovery.')],
    lightapps: [labText('轻应用管理预览', 'LightApps management preview'), labText('安卓轻应用管理页，使用两个虚构的本地应用。', 'Android LightApps management with two fictional local apps.')],
    home: [labText('主页预览', 'Home preview'), labText('按手机当前主页复绘，使用现有磁贴和图标。', 'Android Home with the current shortcuts and icons.')],
  }[foundationPage];
  const fixedStatus = {
    agent: labText('复用安卓内置页', 'Uses Android built-in page'),
    ai: labText('复用安卓内置页', 'Uses Android built-in page'),
    transfer: labText('按原生轻传复绘', 'Based on Android Nearby transfer'),
    lightapps: labText('按安卓源码复绘', 'Based on Android source'),
    home: labText('固定视口', 'Fixed viewport'),
  }[foundationPage];
  const foundationVariants = foundationPage !== 'toolbar'
    ? [{ id: 'fixed', theme: 'default', role: 'baseline', name: labText('固定视口版', 'Fixed viewport'), statusLabel: fixedStatus }]
    : [
        { id: 'phone', theme: 'default', role: 'baseline', synced: true, name: '当前版' },
        { id: 'capture', theme: 'default', role: 'reference', synced: false, name: labText('真机截图', 'Device screenshot') }
      ];
  foundationGallery.innerHTML = foundationVariants.map(variant => {
    const description = {
      capture: '原始真机截图，作为比例和视觉核对依据。',
      phone: '返回、地址栏、菜单球按 1∶2∶1 分配。',
      fixed: fixedPreview?.[1],
    }[variant.id];
    const content = variant.id === 'fixed'
      ? `<div class="phone-frame foundation-frame">
           <div class="phone-frame__device">
             <iframe src="foundation.html?view=${foundationPage}&amp;screen=1&amp;lang=${labLanguage}" width="360" height="800" title="${fixedPreview[0]}"></iframe>
           </div>
         </div>`
      : foundationScreen(variant.id === 'phone');
    return `<article class="study" data-foundation="${variant.id}">
      <div class="study-heading"><span class="study-number"></span><h2></h2><span class="tag"></span></div>
      <p class="study-description">${description}</p>
      <div class="device">${content}</div>
    </article>`;
  }).join('');

  const baseline = foundationGallery.querySelector('[data-foundation="phone"] .phone');
  const overlay = document.querySelector('#overlay-reference');
  const loading = document.querySelector('#loading-preview');
  const guide = document.querySelector('#foundation-guide-preview');
  const nearby = document.querySelector('#foundation-transfer-preview');
  const agentToolbar = document.querySelector('#foundation-agent-toolbar');
  const aiState = document.querySelector('#foundation-ai-state');
  aiState.value = foundationParams.get('overlay') === 'closed' ? 'closed' : 'open';
  agentToolbar.value = foundationParams.get('toolbar') === 'hidden' ? 'hidden' : 'shown';
  nearby.value = foundationParams.get('nearby') === 'found' ? 'found' : 'searching';
  guide.checked = foundationParams.get('guide') === '1';
  const frame = foundationGallery.querySelector('[data-foundation="fixed"] iframe');
  if (baseline) bindFoundationScreen(baseline, followFoundationAction);
  else overlay.closest('label').hidden = true;

  function syncFoundationState() {
    const state = { overlay: overlay.checked, progress: Number(loading.value), guide: guide.checked, nearby: nearby.value, agentToolbar: agentToolbar.value, aiState: aiState.value };
    if (baseline) showFoundationState(baseline, state);
    frame?.contentWindow.postMessage({ type: 'foundation-state', ...state }, '*');
  }
  overlay.addEventListener('change', syncFoundationState);
  loading.addEventListener('change', syncFoundationState);
  guide.addEventListener('change', syncFoundationState);
  nearby.addEventListener('change', syncFoundationState);
  agentToolbar.addEventListener('change', syncFoundationState);
  aiState.addEventListener('change', syncFoundationState);

  let savePreviewState;
  if (frame) {
    document.querySelector('#foundation-guide-control').hidden = !isHome;
    document.querySelector('#foundation-transfer-control').hidden = !isTransfer;
    document.querySelector('#foundation-agent-control').hidden = !isAgent;
    document.querySelector('#foundation-ai-control').hidden = !isAi;
    loading.closest('label').hidden = !isHome;
    if (!isHome) document.querySelector('footer').hidden = true;
    frame.addEventListener('load', syncFoundationState);
    window.addEventListener('message', event => {
      if (event.source !== frame.contentWindow) return;
      if (event.data?.type === 'foundation-action') followFoundationAction(event.data.action);
      if (isAgent && event.data?.type === 'foundation-agent-toolbar') agentToolbar.value = event.data.state;
      if (isAi && event.data?.type === 'foundation-ai-state') aiState.value = event.data.state;
      if (event.data?.type === 'foundation-guide-dismissed') {
        guide.checked = false;
        syncFoundationState();
        guide.focus({ preventScroll: true });
      }
    });
    const zoom = document.querySelector('#foundation-zoom');
    const zoomValue = document.querySelector('#foundation-zoom-value');
    const viewport = document.querySelector('#foundation-viewport');
    document.querySelector('#foundation-scale-controls').hidden = false;
    const updateZoom = () => {
      frame.closest('.study').style.setProperty('--foundation-shell-width', `${zoom.value}px`);
      zoomValue.value = `${zoom.value} px`;
    };
    const updateViewport = () => {
      const [width, height] = viewport.value.split(',');
      frame.width = width;
      frame.height = height;
    };
    zoom.addEventListener('input', updateZoom);
    viewport.addEventListener('change', updateViewport);
    if (foundationParams.has('zoom') && Number.isFinite(Number(foundationParams.get('zoom')))) zoom.value = foundationParams.get('zoom');
    if (Array.from(viewport.options).some(option => option.value === foundationParams.get('viewport'))) {
      viewport.value = foundationParams.get('viewport');
    }
    updateZoom();
    updateViewport();
    savePreviewState = params => {
      params.set('zoom', zoom.value);
      params.set('viewport', viewport.value);
      if (isHome) params.set('guide', guide.checked ? '1' : '0');
      if (isTransfer) params.set('nearby', nearby.value);
      if (isAgent) params.set('toolbar', agentToolbar.value);
      if (isAi) params.set('overlay', aiState.value);
    };
  }
  initializeLab({ page: foundationPage, variants: foundationVariants, gallery: foundationGallery, key: 'data-foundation', savePreviewState });
  if (frame) foundationGallery.classList.add('foundation-home-only');
}
