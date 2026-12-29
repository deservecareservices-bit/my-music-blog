const tracks = document.querySelectorAll('audio');
for (const track of tracks) {
  track.addEventListener('play', () => {
    if (track.paused) return;
    for (const other of tracks) {
      if (other !== track) other.pause();
    }
  });
}

const menu = document.querySelector('nav button');
const links = document.getElementById('links');
const compact = window.matchMedia('(max-width: 48rem)');

function setMenu(open) {
  menu.hidden = !compact.matches;
  links.hidden = compact.matches && !open;
  menu.setAttribute('aria-expanded', String(open));
  menu.textContent = open ? 'Close' : 'Menu';
}

setMenu(false);
compact.addEventListener('change', () => setMenu(false));
menu.addEventListener('click', () => setMenu(links.hidden));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && compact.matches && !links.hidden) {
    setMenu(false);
    menu.focus();
  }
});
