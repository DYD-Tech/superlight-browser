/* Offline bridge state for one fresh, signed-out Android assistant tab. */
window.SuperlightAgent = {
  ping: () => true,
  getConfig: () => JSON.stringify({
    enabled: true,
    providerKind: 'puter',
    puterSignedIn: false,
    modelDisplayName: window.agentPreviewUi.lang === 'en' ? 'Model not set up' : '未配置模型',
    ui: window.agentPreviewUi,
  }),
};

window.AgentChats = {
  postMessage(raw) {
    const { action, request } = JSON.parse(raw);
    const response = { request, id: 'preview', chats: [], events: [] };
    if (action === 'submit') response.error = window.agentPreviewUi.s.configNeedsPuterSignIn;
    queueMicrotask(() => this.onmessage({ data: JSON.stringify(response) }));
  },
};

let fingerY = null;
window.addEventListener('touchstart', event => {
  fingerY = event.touches.length === 1 ? event.touches[0].clientY : null;
}, { passive: true });
window.addEventListener('touchmove', event => {
  if (fingerY === null || event.touches.length !== 1) return;
  const next = event.touches[0].clientY;
  const delta = next - fingerY;
  if (Math.abs(delta) < 12) return;
  parent.postMessage({ type: 'foundation-agent-toolbar', state: delta > 0 ? 'shown' : 'hidden' }, '*');
  fingerY = next;
}, { passive: true });
for (const event of ['touchend', 'touchcancel']) {
  window.addEventListener(event, () => { fingerY = null; }, { passive: true });
}
