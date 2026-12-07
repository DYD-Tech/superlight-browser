const canvases = document.querySelectorAll('[data-ui-lab-viewport]');
if (canvases.length) {
  // Scale each feature preview from its own source viewport.
  const observer = new ResizeObserver(entries => {
    for (const { target, contentRect } of entries) {
      const screen = target.querySelector('iframe');
      screen.style.transform = 'scale(' + contentRect.width / screen.width + ')';
    }
  });
  canvases.forEach(canvas => observer.observe(canvas));
}
