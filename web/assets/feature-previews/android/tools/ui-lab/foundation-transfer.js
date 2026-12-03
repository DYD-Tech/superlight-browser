const transferIcons = {
  back: 'M20 12H4m7 7-7-7 7-7',
  history: 'M4 12a8 8 0 1 1 2.4 5.7M4 7v5h5m3-5v5l3 2',
  file: 'M7 3h7l4 4v14H7zM14 3v5h4m-8 5h5m-5 4h5',
  image: 'M3 5h18v14H3zM3 16l5-5 4 4 3-3 6 6M16 9h.01',
  text: 'M4 5h16v12h-9l-5 3v-3H4zM8 9h8m-8 4h5',
  desktop: 'M3 4h18v12H3zm5 16h8m-4-4v4',
  mobile: 'M8 3h8a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zm3 15h2',
  arrow: 'm3 3 18 9L3 21v-7l12-2-12-2z',
};

function transferIcon(name) {
  return `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${transferIcons[name]}"/></svg>`;
}

function foundationTransferScreen() {
  return `<section class="phone phone-scene transfer-screen" aria-label="${labText('轻传预览', 'Nearby transfer preview')}">
    <div class="foundation-status" aria-hidden="true"></div>
    <header class="transfer-top">
      <button type="button" data-transfer-back aria-label="${labText('返回', 'Back')}">${transferIcon('back')}</button>
      <h1>${labText('轻传', 'Nearby transfer')}</h1>
      <span class="transfer-alias">${labText('本机', 'This device')}</span>
      <button type="button" data-transfer-history aria-label="${labText('传输记录', 'Transfers')}">${transferIcon('history')}</button>
    </header>
    <main class="transfer-main">
      <div data-transfer-main>
        <section class="transfer-section">
          <h2>${labText('选择文件', 'Choose files')}</h2>
          <div class="transfer-sources">
            <label>${transferIcon('file')}<span>${labText('文件', 'Files')}</span><input type="file" data-transfer-input aria-label="${labText('文件', 'Files')}" multiple></label>
            <label>${transferIcon('image')}<span>${labText('图片', 'Images')}</span><input type="file" data-transfer-input aria-label="${labText('图片', 'Images')}" accept="image/*" multiple></label>
            <button type="button" data-transfer-text>${transferIcon('text')}<span>${labText('文字', 'Text')}</span></button>
          </div>
          <div class="transfer-selection" hidden><span></span><button type="button" data-transfer-clear>${labText('清空', 'Clear')}</button></div>
        </section>
        <section class="transfer-section">
          <h2>${labText('附近设备', 'Nearby devices')}</h2>
          <div class="transfer-devices" hidden>
            <button type="button" data-device><span class="transfer-device-icon">${transferIcon('desktop')}</span><span><strong>SP7</strong><small>${labText('电脑', 'Computer')}</small></span>${transferIcon('arrow')}</button>

          </div>
          <div class="transfer-searching"><span></span>${labText('正在搜索附近设备…', 'Looking for nearby devices…')}</div>
          <p class="transfer-help">${labText('另一端打开轻传或 LocalSend，连同一个 WiFi，就能互相看到。', 'Open Nearby transfer or LocalSend on another device connected to the same Wi-Fi.')}</p>
          <p class="transfer-help">${labText('两端都用浏览器打开下列网站也可以互传文件。', 'To transfer through the web, open this site on both devices.')}</p>
          <a class="transfer-web" href="https://web.localsend.org/" target="_blank" rel="noopener">https://web.localsend.org/</a>
          <p class="transfer-feedback" role="status" hidden></p>
        </section>
      </div>
      <section class="transfer-section" data-transfer-log hidden>
        <h2>${labText('已接收', 'Received')}</h2><p class="transfer-empty">${labText('还没有接收过文件', 'No files received yet')}</p>
      </section>
    </main>
    <dialog class="transfer-dialog" aria-labelledby="transfer-text-label">
      <form method="dialog">
        <header><h2 id="transfer-text-label">${labText('发送文字', 'Send text')}</h2><button type="submit" value="cancel" aria-label="${labText('关闭', 'Close')}">×</button></header>
        <textarea aria-label="${labText('输入要发送的文字', 'Text to send')}" placeholder="${labText('输入要发送的文字', 'Text to send')}" rows="4"></textarea>
        <div><button type="button" data-transfer-paste>${labText('粘贴板', 'Paste')}</button><button type="submit" value="confirm" disabled>${labText('完成', 'Done')}</button></div>
      </form>
    </dialog>
  </section>`;
}

function bindFoundationTransfer(screen, goHome) {
  const get = selector => screen.querySelector(selector);
  const main = get('[data-transfer-main]');
  const logPanel = get('[data-transfer-log]');
  const feedback = get('.transfer-feedback');
  const selection = get('.transfer-selection');
  const dialog = get('dialog');
  const draft = dialog.querySelector('textarea');
  const done = dialog.querySelector('[value=confirm]');
  const updateDraft = () => { done.disabled = !draft.value.trim(); };
  let selected = [];

  function showSelection(items) {
    selected = items;
    selection.hidden = !items.length;
    selection.firstElementChild.textContent = items.length > 1 ? labText(`已选 ${items.length} 项`, `${items.length} items selected`) : items[0] || '';
    feedback.hidden = true;
  }

  function showHistory(visible) {
    main.hidden = visible;
    logPanel.hidden = !visible;
    get('[data-transfer-history]').hidden = visible;
    get('h1').textContent = visible ? labText('传输记录', 'Transfers') : labText('轻传', 'Nearby transfer');
    get('.transfer-alias').hidden = visible;
  }

  get('[data-transfer-back]').addEventListener('click', () => main.hidden ? showHistory(false) : goHome());
  get('[data-transfer-history]').addEventListener('click', () => showHistory(true));
  for (const input of screen.querySelectorAll('[data-transfer-input]')) {
    input.addEventListener('change', () => {
      if (input.files.length) showSelection(Array.from(input.files, file => file.name));
      input.value = '';
    });
  }
  get('[data-transfer-text]').addEventListener('click', () => {
    dialog.returnValue = '';
    draft.value = '';
    updateDraft();
    dialog.showModal();
  });
  draft.addEventListener('input', updateDraft);
  get('[data-transfer-paste]').addEventListener('click', async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text.trim()) draft.value = draft.value ? draft.value + '\n' + text : text;
      updateDraft();
    } catch {
      draft.focus();
    }
  });
  dialog.addEventListener('close', () => {
    if (dialog.returnValue === 'confirm' && draft.value.trim()) showSelection([draft.value.trim()]);
  });
  get('[data-transfer-clear]').addEventListener('click', () => showSelection([]));
  for (const device of screen.querySelectorAll('[data-device]')) {
    device.addEventListener('click', () => {
      feedback.hidden = false;
      if (!selected.length) {
        feedback.textContent = labText('先选择要发送的内容。', 'Choose something to send first.');
        return;
      }
      feedback.textContent = labText('离线预览，未连接设备。', 'Offline preview. No device connected.');
    });
  }
  return {
    showNearby(state) {
      get('.transfer-devices').hidden = state !== 'found';
      get('.transfer-searching').hidden = state === 'found';
    }
  };
}
