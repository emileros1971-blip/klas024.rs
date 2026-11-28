const burger = document.querySelector('.burger');
const navLinks = document.querySelector('#navLinks');
function toggleNavigation(open) {
  burger.setAttribute('aria-expanded', String(open));
  navLinks.classList.toggle('open', open);
}
burger.addEventListener('click', () => toggleNavigation(burger.getAttribute('aria-expanded') === 'false'));
navLinks.addEventListener('click', () => toggleNavigation(false));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && burger.getAttribute('aria-expanded') === 'true') {
    toggleNavigation(false);
    burger.focus();
  }
});
document.addEventListener('click', event => {
  if (!event.target.closest('.header')) toggleNavigation(false);
});
