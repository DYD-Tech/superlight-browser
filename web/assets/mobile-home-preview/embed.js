const mobilePreview = document.querySelector('#superlight-mobile-preview');
if (mobilePreview) {
  const canvas = mobilePreview.querySelector('.browser-window-canvas');
  const screen = canvas.querySelector('iframe');
  // Observe the layout width, since the showcase also scales on hover.
  const observer = new ResizeObserver(([entry]) => {
    screen.style.transform = 'scale(' + entry.contentRect.width / screen.width + ')';
  });
  observer.observe(canvas);
}
