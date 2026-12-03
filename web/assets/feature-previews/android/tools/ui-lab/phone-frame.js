document.querySelectorAll('.phone-frame').forEach(frame => {
  const screen = frame.querySelector('.phone-frame__device iframe');
  const device = screen.parentElement;
  const sync = () => {
    const width = device.offsetWidth;
    const height = device.offsetHeight;
    frame.style.setProperty('--phone-ratio', width + ' / ' + height);
    frame.style.setProperty('--phone-scale', Number.parseFloat(getComputedStyle(frame).width) / width);
  };
  const observer = new ResizeObserver(sync);
  observer.observe(frame);
  observer.observe(device);
  sync();
});
