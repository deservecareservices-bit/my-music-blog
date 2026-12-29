const toggle = document.getElementById('toggle');
const sections = document.getElementById('sections');
const compact = window.matchMedia('(max-width: 68rem)');

function setMenu(open) {
  toggle.hidden = !compact.matches;
  toggle.setAttribute('aria-expanded', String(open));
  toggle.textContent = open ? 'Close' : 'Menu';
  sections.hidden = compact.matches && !open;
}

setMenu(false);
compact.addEventListener('change', () => setMenu(false));
toggle.addEventListener('click', () => setMenu(sections.hidden));
sections.addEventListener('click', event => {
  if (event.target.closest('a')) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && compact.matches && !sections.hidden) {
    setMenu(false);
    toggle.focus();
  }
});
