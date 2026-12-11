const siteHeader = document.querySelector('.site-header');
const updateHeaderBackground = () => {
  siteHeader.toggleAttribute('data-scrolled', window.scrollY > 0);
};
window.addEventListener('scroll', updateHeaderBackground, { passive: true });
window.addEventListener('pageshow', updateHeaderBackground);
updateHeaderBackground();

const menuToggle = siteHeader.querySelector('.site-header__toggle');
const navigation = siteHeader.querySelector('#site-navigation');
const languagePicker = siteHeader.querySelector('.language-picker');
const desktopLayout = window.matchMedia('(min-width: 1024px)');

function setMenuOpen(open) {
  siteHeader.toggleAttribute('data-menu-open', open);
  menuToggle.setAttribute('aria-expanded', String(open));
  if (open) languagePicker.open = false;
}

menuToggle.addEventListener('click', () => setMenuOpen(!siteHeader.hasAttribute('data-menu-open')));
navigation.addEventListener('click', event => {
  if (event.target.closest('a')) setMenuOpen(false);
});
document.addEventListener('click', event => {
  if (!navigation.contains(event.target) && !menuToggle.contains(event.target)) setMenuOpen(false);
});
siteHeader.addEventListener('keydown', event => {
  if (event.key === 'Escape' && siteHeader.hasAttribute('data-menu-open')) {
    setMenuOpen(false);
    menuToggle.focus();
  }
});
desktopLayout.addEventListener('change', () => setMenuOpen(false));
