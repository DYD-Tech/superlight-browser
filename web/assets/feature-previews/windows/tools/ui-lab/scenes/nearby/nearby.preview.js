// A local stand-in for the Rust control listener. No request leaves the preview.
const nearbyState = {
  self: { alias: 'Windows' },
  peers: {},
  offers: {},
  trusted: {},
  receipts: [],
  inbox: 'Downloads',
  pendingDrops: [],
};

window.fetch = async path => {
  if (path === '/state') {
    return Response.json(nearbyState);
  }
  return new Response('离线预览无法传输文件。', { status: 503 });
};
