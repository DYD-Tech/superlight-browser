(() => {
  'use strict';
  function slT(key) {
    return (window.__slAgentT && window.__slAgentT(key)) || '';
  }
  const drawer = document.querySelector('#chats');
  const items = document.querySelector('#chat-items');
  const input = document.querySelector('#input');
  const lightAppChip = document.querySelector('#bind-lightapp-chip');
  const lightAppTitle = document.querySelector('#bind-lightapp-title');
  const channel = window.AgentChats;
  const pending = new Map();
  const drafts = new Map();
  let requestId = 0;
  let active = '';
  let lastSeq = 0;
  let changing = false;
  let sending = false;
  let buffered = [];
  let ui;

  function request(action, fields = {}) {
    return new Promise((resolve, reject) => {
      if (!channel) throw Error(slT('webviewTooOld') || '请更新 Android System WebView 后重试。');
      const id = ++requestId;
      pending.set(id, {resolve, reject});
      channel.postMessage(JSON.stringify({action, request: id, ...fields}));
    });
  }

  if (channel) channel.onmessage = ({data}) => {
    const response = JSON.parse(data);
    const callback = pending.get(response.request);
    if (!callback) return;
    pending.delete(response.request);
    if (response.error) callback.reject(Error(response.error));
    else callback.resolve(response);
  };

  function showProject(title) {
    lightAppTitle.textContent = title || slT('unbound');
  }

  lightAppChip.addEventListener('click', () => {
    if (changing || sending || document.body.dataset.working === 'true') return;
    window.SuperlightAgent?.openLightAppBindPicker?.();
  });

  function receive(event) {
    // 无 chat 字段的是本标签页实时事件（task / loop / stream 等），不能因 active 未就绪就丢掉
    if (event.chat && active && event.chat !== active) return;
    if (event.seq && event.seq <= lastSeq) return;
    if (event.seq) lastSeq = event.seq;
    if (event.type === 'loop') lightAppChip.disabled = !!event.running;
    if (event.type === 'lightapp_project') showProject(event.title);
    else ui.event(event);
  }

  async function show(action, id) {
    if (changing || sending) return;
    changing = true;
    const previous = active;
    try {
      const state = await request(action, {id});
      if (previous) drafts.set(previous, input.value);
      if (action === 'delete') drafts.delete(id);
      active = state.id;
      lightAppChip.hidden = !state.canBindLightApp;
      lightAppChip.disabled = !!state.running;
      lightAppChip.parentElement.classList.toggle('bind-row--lightapp', state.canBindLightApp);
      showProject(state.projectTitle);
      lastSeq = 0;
      ui.event({type: 'session_cleared'});
      let unanswered = false;
      const interrupted = () => ui.event({type:'error', text: slT('taskInterrupted') || '上次任务已中断。'});
      for (const event of state.events) {
        if (event.type === 'user') {
          if (unanswered) interrupted();
          unanswered = true;
        }
        if (event.type === 'error' || event.type === 'assistant') unanswered = false;
        receive(event);
      }
      if (unanswered && !state.running) interrupted();
      input.value = drafts.get(active) || '';
      ui.refresh();
      ui.updateInput();
      if (window.__slAgentScrollToBottom) window.__slAgentScrollToBottom(true);
      if (drawer.open) {
        if (action === 'delete') {
          try {
            const listed = await request('list');
            renderChatList(listed.chats, listed.id);
          } catch (listErr) {
            showListMessage(listErr.message);
          }
        } else {
          closeDrawer();
        }
      }
      return true;
    } catch (error) {
      ui.hint(error.message);
    } finally {
      changing = false;
      for (const event of buffered) receive(event);
      buffered = [];
    }
  }

  function showListMessage(text) {
    const note = document.createElement('p');
    note.className = 'drawer-note';
    note.textContent = text;
    items.append(note);
  }

  function setDrawerOpen(open) {
    document.body.classList.toggle('agent-drawer-open', !!open);
  }

  function closeDrawer() {
    if (!drawer.open) return;
    drawer.close();
    setDrawerOpen(false);
  }

  function renderChatList(chats, id) {
    items.replaceChildren();
    const busy = document.body.dataset.working === 'true';
    if (busy) showListMessage(slT('switchChatWhenIdle') || '任务完成后可切换对话。');
    if (!chats.length) showListMessage(slT('noChatsYet') || '还没有对话');
    for (const chat of chats) {
      const row = document.createElement('div');
      row.className = 'chat-row';
      const select = document.createElement('button');
      select.className = 'current-chat';
      select.textContent = chat.title;
      select.disabled = busy;
      select.setAttribute('aria-current', String(chat.id === id));
      select.onclick = () => show('select', chat.id);
      const remove = document.createElement('button');
      remove.className = 'chat-delete';
      remove.disabled = busy;
      var delAria = (slT('deleteChatAria') || '删除对话：%s').replace('%s', chat.title);
      remove.setAttribute('aria-label', delAria);
      remove.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor"><path d="M16 9v10H8V9h8m-1.5-6h-5l-1 1H5v2h14V4h-3.5l-1-1zM18 7H6v12c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7z"/></svg>';
      remove.onclick = () => {
        var bridge = window.SuperlightAgent;
        if (bridge && bridge.requestDeleteChatConfirm) {
          bridge.requestDeleteChatConfirm(chat.id, chat.title || '');
          return;
        }
        if (window.confirm(slT('confirmDeleteChat') || '删除这段对话？')) show('delete', chat.id);
      };
      row.append(select, remove);
      items.append(row);
    }
  }

  async function openList() {
    if (changing || sending) return;
    items.replaceChildren();
    if (typeof drawer.showModal === 'function') drawer.showModal();
    else drawer.setAttribute('open', '');
    setDrawerOpen(true);
    try {
      const {chats, id} = await request('list');
      renderChatList(chats, id);
    } catch (error) {
      showListMessage(error.message);
    }
  }

  document.querySelector('#chat-list').onclick = openList;
  document.querySelector('#close-chats').onclick = closeDrawer;
  var settingsBtn = document.querySelector('#agent-settings');
  if (settingsBtn) {
    settingsBtn.onclick = function () {
      if (drawer.open) closeDrawer();
      var bridge = window.SuperlightAgent;
      if (bridge && bridge.openAgentSettings) bridge.openAgentSettings();
    };
  }
  var dismissShell = drawer.querySelector('[data-drawer-dismiss]');
  if (dismissShell) {
    dismissShell.addEventListener('click', function (e) {
      if (e.target === dismissShell) closeDrawer();
    });
  }
  drawer.addEventListener('cancel', function (e) {
    e.preventDefault();
    closeDrawer();
  });
  drawer.addEventListener('close', function () {
    setDrawerOpen(false);
  });
  document.querySelector('#suggest').onclick = () => {
    input.value = slT('suggestTaskText') || '把当前网页的要点整理到绑定的笔记。';
    ui.updateInput();
    input.focus();
  };

  window.__slAgentConfirmDeleteChat = function (chatId) {
    if (chatId) show('delete', chatId);
  };

  window.__slAgentEditLightApp = function (id, text) {
    if (changing || sending || document.body.dataset.working === 'true') return false;
    show('edit_lightapp', id).then(opened => {
      if (opened) window.__slAgentPrefill(text);
    });
    return true;
  };

  window.chatHistoryUI = {
    connect(renderer) {
      ui = renderer;
      window.__slAgentOnEvent = raw => {
        const event = typeof raw === 'string' ? JSON.parse(raw) : raw;
        if (changing) buffered.push(event);
        else receive(event);
      };
      show('state');
    },
    create: () => show('new'),
    stop: () => request('stop', {id: active}).catch(error => ui.hint(error.message)),
    async submit(text) {
      if (!active || changing || sending) return;
      sending = true;
      try {
        await request('submit', {id: active, text});
        if (input.value.trim() === text) input.value = '';
        ui.updateInput();
      } catch (error) {
        ui.hint(error.message);
      } finally {
        sending = false;
      }
    },
  };
})();
