const siteHeader = document.querySelector('.site-header');
const updateHeaderBackground = () => {
  siteHeader.toggleAttribute('data-scrolled', window.scrollY > 0);
};
window.addEventListener('scroll', updateHeaderBackground, { passive: true });
window.addEventListener('pageshow', updateHeaderBackground);
updateHeaderBackground();
