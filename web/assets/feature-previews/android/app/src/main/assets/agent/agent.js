(function () {
  'use strict';
  function slT(key) {
    return (window.__slAgentT && window.__slAgentT(key)) || '';
  }
  if (/[?&]chrome=(tab|overlay)\b/.test(location.search)) {
    document.body.dataset.chrome = 'tab';
  }
  var bridge = window.SuperlightAgent;
  var stream = document.getElementById('stream');
  var input = document.getElementById('input');
  var status = document.getElementById('status');
  var btnAction = document.getElementById('btn-action');
  var btnClearChat = document.getElementById('btn-clear-chat');
  var actionRunning = false;
  var bindWebChip = document.getElementById('bind-web-chip');
  var bindWebTitle = document.getElementById('bind-web-title');
  var bindNoteChip = document.getElementById('bind-note-chip');
  var bindNoteTitle = document.getElementById('bind-note-title');

  var ICON_WEB =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
    '<circle cx="12" cy="12" r="10"/><path d="M2 12h20"/><path d="M12 2a14.5 14.5 0 0 1 0 20 14.5 14.5 0 0 1 0-20"/></svg>';
  var ICON_NOTE =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
    '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/></svg>';
  var ICON_UNBIND =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
    '<path d="M16 4h4v4"/><path d="M3 3l18 18"/><path d="m11 11-5 5v4h4l5-5"/></svg>';

  function setCapsuleIcon(chip, html, letter) {
    if (!chip) return;
    var box = chip.querySelector('.bind-capsule-icon');
    if (!box) return;
    box.classList.remove('is-site-mark');
    box.innerHTML = '';
    if (letter) {
      box.textContent = letter;
      box.classList.add('is-site-mark');
      return;
    }
    box.innerHTML = html || '';
  }

  var configHint = null;
  var currentTurn = null;
  var lastAgentCfg = null;

  /** 流式 Markdown：攒一批再全量渲染，避免每个字都 parse（见 stabilizeMarkdownForStream）。 */
  var MD_RENDER_MS = 100;
  var mdRenderTimer = null;
  var mdRenderBubble = null;

  function markdownReady() {
    return window.SuperlightNote && typeof window.SuperlightNote.renderMarkdown === 'function';
  }

  function stabilizeMarkdownForStream(src) {
    var text = String(src || '');
    var fence = (text.match(/```/g) || []).length;
    if (fence % 2 === 1) text += '\n```';
    return text;
  }

  function renderAssistantMarkdownHtml(raw, streaming) {
    if (!markdownReady()) return null;
    var src = streaming ? stabilizeMarkdownForStream(raw) : String(raw || '');
    try {
      return window.SuperlightNote.renderMarkdown(src);
    } catch (e) {
      return null;
    }
  }

  function applyAssistantBubbleMarkdown(bubble, raw, streaming) {
    if (!bubble) return;
    var mdRaw = raw != null ? String(raw) : bubble.dataset.mdSource || '';
    bubble.dataset.mdSource = mdRaw;
    var html = renderAssistantMarkdownHtml(mdRaw, streaming);
    if (html == null) {
      bubble.textContent = mdRaw;
      bubble.classList.remove('md-body');
      return;
    }
    bubble.classList.add('md-body');
    bubble.innerHTML = html;
  }

  function clearMarkdownRenderTimer() {
    if (mdRenderTimer) {
      clearTimeout(mdRenderTimer);
      mdRenderTimer = null;
    }
    mdRenderBubble = null;
  }

  function scheduleAssistantMarkdownRender(bubble) {
    if (!bubble) return;
    mdRenderBubble = bubble;
    if (mdRenderTimer) return;
    mdRenderTimer = setTimeout(function () {
      mdRenderTimer = null;
      var target = mdRenderBubble;
      mdRenderBubble = null;
      if (!target) return;
      applyAssistantBubbleMarkdown(target, target.dataset.mdSource, true);
      scrollBottom();
    }, MD_RENDER_MS);
  }

  function flushAssistantMarkdown(bubble, raw, streaming) {
    clearMarkdownRenderTimer();
    if (!bubble) return;
    if (raw != null) bubble.dataset.mdSource = String(raw);
    applyAssistantBubbleMarkdown(bubble, bubble.dataset.mdSource, !!streaming);
  }

  /** 距底部在此像素内视为「贴底」，流式更新时才自动滚到底。 */
  var STREAM_STICK_PX = 56;

  function isStreamAtBottom() {
    if (!stream) return true;
    var gap = stream.scrollHeight - stream.clientHeight - stream.scrollTop;
    return gap <= STREAM_STICK_PX;
  }

  /** @param {boolean} [force] 用户发消息、切换对话等场景强制滚到底 */
  function scrollBottom(force) {
    if (!stream) return;
    if (force === true || isStreamAtBottom()) {
      stream.scrollTop = stream.scrollHeight;
    }
  }

  function fmtClock(ms) {
    if (!ms) return '';
    var d = new Date(ms);
    return ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2);
  }

  function fmtDuration(ms) {
    if (ms == null || ms < 0) return '';
    if (ms < 1000) return ms + slT('unitMs');
    return (ms / 1000).toFixed(1) + slT('unitSec');
  }

  function copyText(text) {
    if (!text) return;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).catch(function () {});
      return;
    }
    try {
      var ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    } catch (e) {}
  }

  function makeCopyBtn(text) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'icon-btn';
    b.textContent = slT('copy');
    b.addEventListener('click', function () {
      copyText(text);
    });
    return b;
  }

  function makeMetaRow(opts) {
    var row = document.createElement('div');
    row.className = 'msg-meta';
    if (opts.stateLabel) {
      var s = document.createElement('span');
      s.textContent = opts.stateLabel;
      s.className = opts.stateClass || '';
      row.appendChild(s);
    }
    if (opts.clock) {
      var t = document.createElement('span');
      t.textContent = opts.clock;
      row.appendChild(t);
    }
    if (opts.duration) {
      var d = document.createElement('span');
      d.textContent = slT('durationPrefix') + opts.duration;
      row.appendChild(d);
    }
    if (opts.copyText) row.appendChild(makeCopyBtn(opts.copyText));
    return row;
  }

  function appendUserBubble(text, sentAt) {
    var block = document.createElement('div');
    block.className = 'msg-block from-user';
    var bubble = document.createElement('div');
    bubble.className = 'bubble user';
    bubble.textContent = text;
    block.appendChild(bubble);
    block.appendChild(
      makeMetaRow({
        stateLabel: slT('stateSent'),
        clock: sentAt ? fmtClock(sentAt) : slT('clockJustNow'),
      }),
    );
    stream.appendChild(block);
    scrollBottom(true);
    return block;
  }

  function showWorking(label) {
    ensureTurn();
    if (!currentTurn.workingRow) {
      var row = makeMetaRow({ stateLabel: label || currentTurn.activeToolLabel || slT('workingEllipsis') });
      row.setAttribute('role', 'status');
      currentTurn.workingRow = row;
      currentTurn.block.appendChild(row);
    } else if (label) {
      currentTurn.workingRow.firstElementChild.textContent = label;
    }
    scrollBottom();
  }

  function clearWorking() {
    if (!currentTurn || !currentTurn.workingRow) return;
    currentTurn.workingRow.remove();
    currentTurn.workingRow = null;
  }

  function makeFoldPanel(titleText, extraClass) {
    var root = document.createElement('div');
    root.className = 'trace-panel is-collapsed' + (extraClass ? ' ' + extraClass : '');
    var head = document.createElement('button');
    head.type = 'button';
    head.className = 'trace-toggle';
    var title = document.createElement('span');
    title.className = 'trace-title';
    title.textContent = titleText;
    var meta = document.createElement('span');
    meta.className = 'trace-meta';
    meta.textContent = slT('inProgressEllipsis');
    var chev = document.createElement('span');
    chev.className = 'trace-chev';
    chev.textContent = '›';
    head.appendChild(title);
    head.appendChild(meta);
    head.appendChild(chev);
    var body = document.createElement('div');
    body.className = 'trace-body';
    body.hidden = true;
    root.appendChild(head);
    root.appendChild(body);
    head.addEventListener('click', function () {
      var open = root.classList.toggle('is-expanded');
      root.classList.toggle('is-collapsed', !open);
      body.hidden = !open;
    });
    return { root: root, meta: meta, body: body, head: head };
  }

  function makeReasoningPanel() {
    var panel = makeFoldPanel(slT('reasoningPanel'), 'reasoning-panel trace-empty');
    var thinking = document.createElement('div');
    thinking.className = 'reasoning-text';
    panel.body.appendChild(thinking);
    return { root: panel.root, meta: panel.meta, thinking: thinking, head: panel.head };
  }

  function makeTracePanel() {
    var panel = makeFoldPanel(slT('stepsPanel'), 'steps-panel trace-empty');
    var tools = document.createElement('ol');
    tools.className = 'trace-tools';
    panel.body.appendChild(tools);
    return { root: panel.root, meta: panel.meta, tools: tools, head: panel.head };
  }

  function abandonTurn(incomplete) {
    if (!currentTurn) return;
    clearWorking();
    if (incomplete) {
      currentTurn.trace.root.classList.add('turn-incomplete');
      var meta = currentTurn.trace.meta;
      var prog = slT('inProgressEllipsis');
      if (meta) meta.textContent = (meta.textContent || '').replace(new RegExp(prog.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g'), '').trim();
      if (meta && meta.textContent) meta.textContent += ' · ' + slT('incomplete');
      else if (meta) meta.textContent = slT('incomplete');
    }
    sealReasoningPanel();
    sealTracePanel();
    currentTurn = null;
  }

  function beginTurn(forceNew) {
    if (currentTurn) {
      if (!forceNew) return;
      abandonTurn(true);
    }
    var block = document.createElement('div');
    block.className = 'msg-block from-assistant turn-block';
    var reasoningPanel = makeReasoningPanel();
    var trace = makeTracePanel();
    block.appendChild(reasoningPanel.root);
    block.appendChild(trace.root);
    stream.appendChild(block);
    currentTurn = {
      block: block,
      reasoningPanel: reasoningPanel,
      trace: trace,
      answerBubble: null,
      workingRow: null,
      activeToolLabel: '',
      toolCount: 0,
      hasThinking: false,
    };
    scrollBottom();
  }

  function ensureTurn() {
    if (!currentTurn) beginTurn();
  }

  function updateTraceMeta() {
    if (!currentTurn) return;
    var t = currentTurn;
    if (t.toolCount > 0) {
      t.trace.root.classList.remove('trace-empty');
      t.trace.meta.textContent = (slT('stepCount') || '%d 个步骤').replace('%d', String(t.toolCount));
    }
  }

  function updateReasoningMeta() {
    if (!currentTurn || !currentTurn.reasoningPanel) return;
    if (!currentTurn.hasThinking) return;
    currentTurn.reasoningPanel.root.classList.remove('trace-empty');
    if (currentTurn.reasoningPanel.root.classList.contains('is-done')) {
      currentTurn.reasoningPanel.meta.textContent = slT('recorded');
    } else {
      currentTurn.reasoningPanel.meta.textContent = slT('inProgressEllipsis');
    }
  }

  function sealReasoningPanel() {
    if (!currentTurn || !currentTurn.reasoningPanel) return;
    var rp = currentTurn.reasoningPanel;
    rp.root.classList.add('is-done');
    rp.root.classList.remove('is-expanded');
    rp.root.classList.add('is-collapsed');
    var body = rp.root.querySelector('.trace-body');
    if (body) body.hidden = true;
    var text = (rp.thinking.textContent || '').trim();
    if (!text) {
      rp.root.classList.add('trace-empty');
      rp.meta.textContent = '';
    } else {
      rp.meta.textContent = slT('recorded');
    }
  }

  function appendReasoningDelta(text) {
    if (!text) return;
    if (!currentTurn) return;
    currentTurn.hasThinking = true;
    currentTurn.reasoningPanel.thinking.textContent += text;
    updateReasoningMeta();
    scrollBottom();
  }

  function ensureAnswerBubble() {
    if (currentTurn.answerBubble) return;
    var bubble = document.createElement('div');
    bubble.className = 'bubble assistant streaming';
    bubble.dataset.mdSource = '';
    currentTurn.block.insertBefore(bubble, currentTurn.workingRow);
    currentTurn.answerBubble = bubble;
  }

  function appendContentDelta(text) {
    if (!text) return;
    if (!currentTurn) return;
    ensureAnswerBubble();
    var bubble = currentTurn.answerBubble;
    bubble.dataset.mdSource = (bubble.dataset.mdSource || '') + text;
    if (markdownReady()) {
      scheduleAssistantMarkdownRender(bubble);
    } else {
      bubble.textContent = bubble.dataset.mdSource;
      scrollBottom();
    }
  }

  function cancelAnswerStream() {
    clearMarkdownRenderTimer();
    if (!currentTurn || !currentTurn.answerBubble) return;
    var bubble = currentTurn.answerBubble;
    var kept = bubble.dataset.mdSource || '';
    if (kept) {
      flushAssistantMarkdown(bubble, kept, false);
      bubble.classList.remove('streaming');
      return;
    }
    if (bubble.parentNode) bubble.parentNode.removeChild(bubble);
    currentTurn.answerBubble = null;
  }

  function resetStreamedAnswer() {
    clearMarkdownRenderTimer();
    if (!currentTurn || !currentTurn.answerBubble) return;
    var bubble = currentTurn.answerBubble;
    if (bubble.parentNode) bubble.parentNode.removeChild(bubble);
    currentTurn.answerBubble = null;
  }

  function sealTracePanel() {
    if (!currentTurn) return;
    currentTurn.trace.root.classList.add('is-done');
    currentTurn.trace.root.classList.remove('is-expanded');
    currentTurn.trace.root.classList.add('is-collapsed');
    var body = currentTurn.trace.root.querySelector('.trace-body');
    if (body) body.hidden = true;
    if (currentTurn.toolCount === 0) {
      currentTurn.trace.root.classList.add('trace-empty');
      currentTurn.trace.meta.textContent = '';
    } else {
      updateTraceMeta();
    }
  }

  function splitEmbeddedThought(text) {
    if (!text) return { reasoning: '', content: '' };
    var reasoning = '';
    var content = text;
    var patterns = [
      /<thought>\s*([\s\S]*?)\s*<\/thought>/gi,
      /<thinking>\s*([\s\S]*?)\s*<\/thinking>/gi,
      /\u003cthink\u003e\s*([\s\S]*?)\s*\u003c\/thin\u006b\u003e/gi,
      /```think\s*\n([\s\S]*?)\n```/gi,
    ];
    for (var i = 0; i < patterns.length; i += 1) {
      var re = patterns[i];
      content = content.replace(re, function (_, body) {
        var part = (body || '').trim();
        if (part) reasoning += (reasoning ? '\n\n' : '') + part;
        return '';
      });
    }
    return { reasoning: reasoning.trim(), content: content.trim() };
  }

  function resolveAnswerAndReasoning(text, meta) {
    var answerText = text || '';
    var reasoning = (meta && meta.reasoning) ? String(meta.reasoning).trim() : '';
    if (!reasoning) {
      var split = splitEmbeddedThought(answerText);
      reasoning = split.reasoning;
      answerText = split.content;
    } else {
      var scrub = splitEmbeddedThought(answerText);
      answerText = scrub.content;
    }
    if (reasoning && currentTurn && currentTurn.reasoningPanel) {
      currentTurn.hasThinking = true;
      currentTurn.reasoningPanel.thinking.textContent = reasoning;
      updateReasoningMeta();
    }
    return answerText;
  }

  function finalizeTurn(text, meta) {
    clearWorking();
    ensureTurn();
    var answerText = resolveAnswerAndReasoning(text, meta || {});
    sealReasoningPanel();
    sealTracePanel();
    if (meta.incomplete && answerText) {
      answerText = answerText + '\n\n' + slT('streamTruncated');
    }
    if (currentTurn.answerBubble) {
      var bubble = currentTurn.answerBubble;
      var existing = bubble.dataset.mdSource || '';
      var stoppedPlaceholder = answerText === slT('taskStoppedText') ||
        answerText === '任务已停止。' || answerText === 'Task stopped.';
      if (existing && (stoppedPlaceholder || !answerText)) answerText = existing;
      else if (answerText) bubble.dataset.mdSource = answerText;
      else answerText = existing;
      flushAssistantMarkdown(bubble, answerText, false);
      bubble.classList.remove('streaming');
    } else if (answerText) {
      var bubble = document.createElement('div');
      bubble.className = 'bubble assistant';
      bubble.dataset.mdSource = answerText;
      currentTurn.block.appendChild(bubble);
      flushAssistantMarkdown(bubble, answerText, false);
      currentTurn.answerBubble = bubble;
    }
    if (meta.lightAppPreview) {
      var preview = document.createElement('button');
      preview.type = 'button';
      preview.className = 'script-delivery lightapp-preview';
      preview.textContent = slT('previewLightApp') || 'Preview LightApp';
      preview.addEventListener('click', function () {
        var bridge = window.SuperlightAgent;
        if (bridge && bridge.openLightAppPreview) bridge.openLightAppPreview(meta.lightAppPreview);
      });
      currentTurn.block.appendChild(preview);
    }
    currentTurn.block.appendChild(
      makeMetaRow({
        stateLabel: meta.stateLabel || slT('stateDone'),
        stateClass: meta.stateClass || 'state-done',
        clock: meta.finishedAt ? fmtClock(meta.finishedAt) : '',
        duration: meta.durationMs != null ? fmtDuration(meta.durationMs) : '',
        copyText: answerText,
      }),
    );
    currentTurn = null;
    scrollBottom();
  }

  function appendAssistantBubble(text, meta) {
    clearWorking();
    var block = document.createElement('div');
    block.className = 'msg-block from-assistant reply-block';
    var bubble = document.createElement('div');
    bubble.className = 'bubble assistant';
    bubble.dataset.mdSource = text || '';
    flushAssistantMarkdown(bubble, text, false);
    block.appendChild(bubble);
    block.appendChild(
      makeMetaRow({
        stateLabel: meta.stateLabel || slT('stateDone'),
        stateClass: meta.stateClass || 'state-done',
        clock: meta.finishedAt ? fmtClock(meta.finishedAt) : '',
        duration: meta.durationMs != null ? fmtDuration(meta.durationMs) : '',
        copyText: text,
      }),
    );
    stream.appendChild(block);
    scrollBottom();
  }

  function findToolRow(callId) {
    if (!currentTurn || !callId) return null;
    return currentTurn.trace.tools.querySelector('[data-call-id="' + callId + '"]');
  }

  function buildToolRow(e) {
    var li = document.createElement('li');
    li.className = 'trace-tool-item';
    if (e.id) li.dataset.callId = e.id;
    var title = document.createElement('div');
    title.className = 'trace-tool-title';
    title.textContent = e.label || e.name || slT('toolDefault');
    li.appendChild(title);
    if (e.arg) {
      var arg = document.createElement('div');
      arg.className = 'trace-tool-arg';
      arg.textContent = e.arg;
      li.appendChild(arg);
    }
    var res = document.createElement('div');
    res.className = 'trace-tool-result';
    if (e.phase === 'start') {
      li.classList.add('is-pending');
      res.textContent = slT('toolRunning');
    } else if (e.result) {
      res.textContent = e.result;
      if (e.ok === false) li.classList.add('is-fail');
      else li.classList.add('is-ok');
    }
    li.appendChild(res);
    return li;
  }

  function appendToolEvent(e) {
    ensureTurn();
    currentTurn.activeToolLabel = e.phase === 'start' ? (e.label || '') : '';
    if (actionRunning) showWorking(currentTurn.activeToolLabel || slT('workingEllipsis'));
    if (e.phase === 'done' && e.ok && e.scriptDraft) {
      var card = Array.from(currentTurn.block.querySelectorAll('.script-delivery')).find(function (item) { return item.dataset.file === e.scriptDraft.scriptDraft; });
      if (!card) {
        card = document.createElement('button');
        card.type = 'button';
        card.className = 'script-delivery';
        card.dataset.file = e.scriptDraft.scriptDraft;
        card.onclick = function () { window.SuperlightAgent.openUserScripts(card.dataset.file); };
        currentTurn.block.insertBefore(card, currentTurn.workingRow);
      }
      card.textContent = [e.scriptDraft.name, e.scriptDraft.version, slT('reviewScript')].filter(Boolean).join(' · ');
    }
    var existing = findToolRow(e.id);
    if (e.phase === 'done' && existing) {
      existing.classList.remove('is-pending');
      var res = existing.querySelector('.trace-tool-result');
      if (res) res.textContent = e.result || (e.ok === false ? slT('toolFailed') : slT('stateDone'));
      if (e.ok === false) existing.classList.add('is-fail');
      else existing.classList.add('is-ok');
      if (e.arg) {
        var arg = existing.querySelector('.trace-tool-arg');
        if (!arg) {
          arg = document.createElement('div');
          arg.className = 'trace-tool-arg';
          existing.insertBefore(arg, res);
        }
        arg.textContent = e.arg;
      }
      scrollBottom();
      return;
    }
    var li = buildToolRow(e);
    currentTurn.trace.tools.appendChild(li);
    if (e.phase !== 'done') {
      currentTurn.toolCount += 1;
      currentTurn.trace.root.classList.remove('trace-empty');
    }
    updateTraceMeta();
    scrollBottom();
  }

  function appendErrorBubble(text, meta) {
    clearWorking();
    var block = document.createElement('div');
    block.className = 'msg-block full-width';
    var bubble = document.createElement('div');
    bubble.className = 'bubble error';
    bubble.textContent = text;
    block.appendChild(bubble);
    block.appendChild(
      makeMetaRow({
        stateLabel: meta.stateLabel || slT('toolFailed'),
        stateClass: 'state-fail',
        clock: meta.finishedAt ? fmtClock(meta.finishedAt) : '',
        duration: meta.durationMs != null ? fmtDuration(meta.durationMs) : '',
      }),
    );
    stream.appendChild(block);
    scrollBottom();
  }

  function sealTurnWithError(text, meta) {
    clearWorking();
    if (!currentTurn) {
      appendErrorBubble(text, meta);
      return;
    }
    var kept = (currentTurn.answerBubble && currentTurn.answerBubble.dataset.mdSource) || '';
    currentTurn.trace.root.classList.add('turn-incomplete');
    sealReasoningPanel();
    sealTracePanel();
    var err = document.createElement('div');
    err.className = 'bubble error';
    err.textContent = text;
    currentTurn.block.appendChild(err);
    currentTurn.block.appendChild(
      makeMetaRow({
        stateLabel: meta.stateLabel || slT('toolFailed'),
        stateClass: 'state-fail',
        clock: meta.finishedAt ? fmtClock(meta.finishedAt) : '',
        duration: meta.durationMs != null ? fmtDuration(meta.durationMs) : '',
        copyText: kept,
      }),
    );
    currentTurn = null;
    scrollBottom();
  }

  function updateActionButton() {
    if (!btnAction) return;
    var hasText = !!(input && (input.value || '').trim());
    if (actionRunning) {
      btnAction.className = 'composer-action mode-stop';
      btnAction.disabled = false;
      btnAction.setAttribute('aria-label', slT('stopAria'));
    } else {
      btnAction.className = 'composer-action mode-send' + (hasText ? ' ready' : '');
      btnAction.disabled = !hasText;
      btnAction.setAttribute('aria-label', slT('sendAria'));
    }
  }

  function modelDisplayLabel(cfg) {
    var c = cfg || lastAgentCfg;
    if (!c || !c.enabled) return slT('statusIdle');
    var name = (c.modelDisplayName || '').trim();
    if (name) return name;
    if (c.providerKind === 'puter' && c.puterSignedIn && (c.modelId || '').trim()) {
      return (c.modelId || '').trim();
    }
    if (c.providerKind === 'openaicompatible') {
      var profile = (c.activeProfileName || '').trim();
      if (profile) return profile;
    }
    return slT('statusIdle');
  }

  function canOpenModelPicker(cfg) {
    var c = cfg || lastAgentCfg;
    return !!(c && c.enabled);
  }

  function syncStatusLine(cfg, textOverride) {
    if (!status) return;
    var c = cfg || lastAgentCfg;
    var pick = canOpenModelPicker(c);
    if (textOverride != null) {
      status.classList.remove('is-picker');
      status.disabled = true;
      status.textContent = textOverride;
      return;
    }
    if (pick) {
      status.classList.add('is-picker');
      status.disabled = false;
      status.textContent = modelDisplayLabel(c);
      var aria = slT('modelPickerAria');
      if (aria) status.setAttribute('aria-label', aria);
      return;
    }
    status.classList.remove('is-picker');
    status.disabled = true;
    status.textContent = modelDisplayLabel(c);
  }

  function idleStatusText(cfg) {
    return modelDisplayLabel(cfg);
  }

  function setRunning(running) {
    actionRunning = !!running;
    document.body.dataset.working = String(actionRunning);
    if (btnClearChat) btnClearChat.disabled = actionRunning;
    if (input) input.disabled = actionRunning;
    updateActionButton();
    syncStatusLine(lastAgentCfg);
    if (!actionRunning) clearWorking();
  }

  function submitFromInput() {
    var text = (input.value || '').trim();
    if (!text || actionRunning) return;
    if (window.chatHistoryUI) {
      window.chatHistoryUI.submit(text);
      return;
    }
    if (!bridge || !bridge.submitTask) {
      setConfigHint(slT('configBridgeReopen'));
      return;
    }
    var sentAt = Date.now();
    appendUserBubble(text, sentAt);
    bridge.submitTask(text);
    input.value = '';
    updateActionButton();
  }

  function updateBindWebChip(boundTab, cfg) {
    if (!bindWebTitle) return;
    if (cfg && cfg.webBindKey === 'none') {
      bindWebTitle.textContent = slT('unbound');
      setCapsuleIcon(bindWebChip, ICON_UNBIND, '');
      if (bindWebChip) {
        bindWebChip.dataset.tabId = '';
        bindWebChip.dataset.webBindKey = 'none';
      }
      return;
    }
    if (bindWebChip) bindWebChip.dataset.webBindKey = (cfg && cfg.webBindKey) || '';
    if (!boundTab || !boundTab.title) {
      bindWebTitle.textContent = slT('bindWebDefault');
      setCapsuleIcon(bindWebChip, ICON_WEB, '');
      if (bindWebChip) bindWebChip.dataset.tabId = '';
      return;
    }
    bindWebTitle.textContent = boundTab.title;
    if (bindWebChip) bindWebChip.dataset.tabId = boundTab.id || '';
    if (boundTab.faviconDataUrl) {
      setCapsuleIcon(
        bindWebChip,
        '<img src="' + boundTab.faviconDataUrl + '" alt="" decoding="async"/>',
        '',
      );
    } else {
      setCapsuleIcon(bindWebChip, '', boundTab.siteMark || '?');
    }
  }

  function updateBindNoteChip(boundNote, cfg) {
    if (!bindNoteTitle) return;
    if (cfg && cfg.noteBindKey === 'none') {
      bindNoteTitle.textContent = slT('unbound');
      setCapsuleIcon(bindNoteChip, ICON_UNBIND, '');
      if (bindNoteChip) bindNoteChip.dataset.bindingId = 'none';
      return;
    }
    if (!boundNote || !boundNote.title) {
      bindNoteTitle.textContent = slT('bindNoteDefault');
      setCapsuleIcon(bindNoteChip, ICON_NOTE, '');
      if (bindNoteChip) bindNoteChip.dataset.bindingId = '';
      return;
    }
    bindNoteTitle.textContent = boundNote.title;
    setCapsuleIcon(bindNoteChip, ICON_NOTE, '');
    if (bindNoteChip) bindNoteChip.dataset.bindingId = boundNote.id || '';
  }

  if (bindWebChip) {
    bindWebChip.addEventListener('click', function () {
      if (bridge && bridge.openWebBindPicker) bridge.openWebBindPicker();
    });
  }
  if (bindNoteChip) {
    bindNoteChip.addEventListener('click', function () {
      if (bridge && bridge.openNoteBindPicker) bridge.openNoteBindPicker();
    });
  }
  if (status) {
    status.addEventListener('click', function () {
      if (status.disabled || !status.classList.contains('is-picker')) return;
      if (bridge && bridge.openModelPicker) bridge.openModelPicker();
    });
  }

  window.__slAgentOnEvent = function (raw) {
    try {
      var e = typeof raw === 'string' ? JSON.parse(raw) : raw;
      if (e.type === 'user') {
        appendUserBubble(e.text, e.sentAt);
      } else if (e.type === 'task' && e.phase === 'working') {
        beginTurn(true);
        showWorking();
        setRunning(true);
      } else if (e.type === 'tool') {
        appendToolEvent(e);
      } else if (e.type === 'activity' && actionRunning) {
        showWorking(e.label);
      } else if (e.type === 'assistant_stream') {
        if (e.phase === 'start') {
          if (currentTurn || actionRunning) ensureTurn();
        } else if (e.phase === 'cancel') cancelAnswerStream();
        else if (e.phase === 'reset_answer') resetStreamedAnswer();
      } else if (e.type === 'assistant') {
        setRunning(false);
        var stoppedMsg = slT('taskStoppedText');
        var stopped = !!e.stopped || e.text === stoppedMsg || e.text === '任务已停止。' || e.text === 'Task stopped.';
        var partial = !!e.incomplete;
        finalizeTurn(e.text || '', {
          finishedAt: e.finishedAt,
          durationMs: e.durationMs,
          incomplete: partial,
          reasoning: e.reasoning || '',
          lightAppPreview: e.lightAppPreview,
          stateLabel: stopped ? slT('stateStopped') : e.lightAppUnchanged ? slT('lightAppUnchanged') : partial ? slT('stateMaybeIncomplete') : slT('stateDone'),
          stateClass: stopped ? 'state-stop' : partial || e.lightAppUnchanged ? 'state-warn' : 'state-done',
        });
      } else if (e.type === 'error') {
        setRunning(false);
        cancelAnswerStream();
        if (currentTurn && (currentTurn.answerBubble || currentTurn.toolCount || currentTurn.hasThinking)) {
          sealTurnWithError(e.text || '', {
            finishedAt: e.finishedAt,
            durationMs: e.durationMs,
          });
        } else {
          abandonTurn(true);
          appendErrorBubble(e.text || '', {
            finishedAt: e.finishedAt,
            durationMs: e.durationMs,
          });
        }
      } else if (e.type === 'session_cleared') {
        abandonTurn(true);
        clearWorking();
        if (stream) stream.innerHTML = '';
        currentTurn = null;
        syncStatusLine(lastAgentCfg);
        setRunning(false);
      } else if (e.type === 'loop') {
        setRunning(!!e.running);
      }
    } catch (err) {
      console.error(err);
    }
  };

  function clearConfigHint() {
    if (configHint && configHint.parentNode) configHint.parentNode.removeChild(configHint);
    configHint = null;
  }

  function setConfigHint(text) {
    clearConfigHint();
    if (!text) return;
    configHint = document.createElement('div');
    configHint.className = 'msg-block full-width';
    var b = document.createElement('div');
    b.className = 'bubble error';
    b.textContent = text;
    configHint.appendChild(b);
    stream.appendChild(configHint);
    scrollBottom(true);
  }

  var suggestBtn = document.getElementById('suggest');
  var emptyTitle = document.querySelector('.empty-prompt h2');
  var defaultSuggestBound = false;

  function bindDefaultSuggest() {
    if (!suggestBtn || defaultSuggestBound) return;
    defaultSuggestBound = true;
    suggestBtn.addEventListener('click', function () {
      if (document.body.dataset.puterConnect === '1') {
        startPuterConnect();
        return;
      }
      var text = slT('suggestTaskText');
      if (!text || !input) return;
      input.value = text;
      updateActionButton();
      submitFromInput();
    });
  }

  function startPuterConnect() {
    if (window.__slAgentPuterSignIn) window.__slAgentPuterSignIn();
  }

  function updatePuterConnectUi(needsConnect) {
    bindDefaultSuggest();
    if (needsConnect) {
      document.body.dataset.puterConnect = '1';
      if (emptyTitle) {
        emptyTitle.textContent = slT('emptyConnectTitle') || slT('configPuterSignInHint') || '连接账号后即可开始';
      }
      if (suggestBtn) {
        suggestBtn.textContent = slT('configPuterConnectBtn') || '连接账号';
        suggestBtn.onclick = null;
      }
    } else {
      delete document.body.dataset.puterConnect;
      if (emptyTitle) emptyTitle.textContent = slT('emptyPromptTitle') || '想完成什么任务？';
      if (suggestBtn) {
        suggestBtn.textContent = slT('suggestSummarize') || '整理网页到笔记';
        suggestBtn.onclick = null;
      }
    }
  }

  function setPuterSignInPrompt() {
    clearConfigHint();
    configHint = document.createElement('div');
    configHint.className = 'msg-block full-width';
    var b = document.createElement('div');
    b.className = 'bubble connect-card';
    var msg = slT('configPuterSignInHint') || slT('configNeedsPuterSignIn');
    var p = document.createElement('p');
    p.textContent = msg;
    b.appendChild(p);
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'config-connect-btn';
    btn.textContent = slT('configPuterConnectBtn') || '连接账号';
    btn.addEventListener('click', startPuterConnect);
    b.appendChild(btn);
    configHint.appendChild(b);
    stream.appendChild(configHint);
    scrollBottom(true);
  }

  window.__slAgentScrollToBottom = scrollBottom;

  function missingConfigParts(cfg) {
    var miss = [];
    if (cfg.providerKind === 'puter') {
      if (!cfg.puterSignedIn) {
        miss.push(slT('configNeedsPuterSignIn') || slT('configLabelKey'));
      }
      if (!cfg.hasModelId) miss.push(slT('configLabelModel'));
      return miss;
    }
    if (!cfg.hasBaseUrl) miss.push(slT('configLabelApi'));
    if (!cfg.hasModelId) miss.push(slT('configLabelModel'));
    if (!cfg.localEndpoint && !cfg.hasApiKey) miss.push(slT('configLabelKey'));
    return miss;
  }

  function applyConfig(cfg) {
    lastAgentCfg = cfg;
    if (cfg.ui && window.__slAgentApplyUi) window.__slAgentApplyUi(cfg.ui);
    updateBindWebChip(cfg.boundTab, cfg);
    updateBindNoteChip(cfg.boundNote, cfg);
    var requestPuterSignIn = cfg.requestPuterSignIn && !cfg.puterSignedIn;
    if (!cfg.enabled) {
      syncStatusLine(cfg, slT('statusOff'));
      setConfigHint(slT('configEnableAgent'));
      setRunning(!!cfg.running);
      if (requestPuterSignIn) connectRequestedPuterAccount();
      return;
    }
    var miss = missingConfigParts(cfg);
    var needsPuterConnect = cfg.enabled && cfg.providerKind === 'puter' && !cfg.puterSignedIn;
    updatePuterConnectUi(needsPuterConnect);
    syncStatusLine(cfg);
    if (needsPuterConnect) {
      if (stream && stream.childElementCount > 0) setPuterSignInPrompt();
      else clearConfigHint();
    } else if (miss.length) {
      var fillTpl = slT('configFillAgent') || '请先在设置 › AI › 智能助手里补齐：%s。';
      setConfigHint(fillTpl.replace('%s', miss.join('、')));
    } else {
      clearConfigHint();
    }
    if (requestPuterSignIn) connectRequestedPuterAccount();
    if (cfg.providerKind === 'puter' && cfg.puterSignedIn && !(cfg.puterAccountLabel || '').trim()) {
      if (window.__slAgentPuterSyncProfile) window.__slAgentPuterSyncProfile();
    }
    setRunning(!!cfg.running);
    if (cfg.running) showWorking();
  }

  function connectRequestedPuterAccount() {
    if (bridge && bridge.consumePuterSignInRequest) bridge.consumePuterSignInRequest();
    startPuterConnect();
  }

  function refreshConfig() {
    if (!bridge || !bridge.getConfig) {
      syncStatusLine(null, slT('statusBridgeNotReady'));
      setConfigHint(slT('configBridgeRetry'));
      return;
    }
    try {
      applyConfig(JSON.parse(bridge.getConfig()));
    } catch (e) {
      syncStatusLine(null, slT('statusError'));
    }
  }

  function boot() {
    if (!bridge || !bridge.ping) {
      syncStatusLine(null, slT('statusBridgeNotReady'));
      setConfigHint(slT('configBridgeRetry'));
      return;
    }
    refreshConfig();
  }

  window.__slAgentRefreshConfig = refreshConfig;
  window.__slAgentSetConfigHint = setConfigHint;

  window.__slAgentAppendDelta = function (text, kind) {
    var k = (kind || 'Content').toLowerCase();
    if (k === 'reasoning') appendReasoningDelta(text || '');
    else appendContentDelta(text || '');
  };

  if (btnAction) {
    btnAction.addEventListener('click', function () {
      if (actionRunning) {
        if (window.chatHistoryUI) window.chatHistoryUI.stop();
        else if (bridge && bridge.stopLoop) bridge.stopLoop();
        return;
      }
      submitFromInput();
    });
  }

  if (btnClearChat) {
    btnClearChat.addEventListener('click', function () {
      if (window.chatHistoryUI) return window.chatHistoryUI.create();
      if (!bridge || !bridge.clearConversation) return;
      bridge.clearConversation();
    });
  }

  window.__slAgentPrefill = function (text) {
    if (input.disabled || input.value.trim()) return false;
    input.value = text;
    updateActionButton();
    return true;
  };
  input.addEventListener('input', updateActionButton);

  input.addEventListener('keydown', function (ev) {
    if (ev.key === 'Enter' && !ev.shiftKey) {
      ev.preventDefault();
      if (actionRunning || !btnAction || btnAction.disabled) return;
      submitFromInput();
    }
  });

  if (stream) {
    stream.addEventListener('click', function (ev) {
      var a = ev.target && ev.target.closest && ev.target.closest('.bubble.assistant.md-body a[href]');
      if (!a) return;
      var href = a.getAttribute('href') || '';
      if (/^javascript:/i.test(href)) {
        ev.preventDefault();
      }
    });
  }

  updateActionButton();
  boot();
  if (window.chatHistoryUI) window.chatHistoryUI.connect({
    event: window.__slAgentOnEvent, delta: window.__slAgentAppendDelta,
    refresh: refreshConfig, hint: setConfigHint, setRunning: setRunning, updateInput: updateActionButton,
  });
})();
