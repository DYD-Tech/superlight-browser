const canvases = document.querySelectorAll('#superlight-mobile-preview .browser-window-canvas, [data-ui-lab-viewport]');
if (canvases.length) {
  // Measure the layout width before any hover transforms on the showcase.
  const observer = new ResizeObserver(entries => {
    for (const { target, contentRect } of entries) {
      const screen = target.querySelector('iframe');
      screen.style.transform = 'scale(' + contentRect.width / screen.width + ')';
    }
  });
  canvases.forEach(canvas => observer.observe(canvas));
}
