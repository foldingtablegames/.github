// Main menu: opens and closes a sub-menu (About) on click or tap, and closes
// it on Escape, an outside click, or when focus leaves it. Without this script
// the sub-menu still opens on hover and on keyboard focus (see site.css).
(() => {
  const menus = [...document.querySelectorAll('.nav .menu')];
  if (!menus.length) return;
  // From here on, nav.js decides when a sub-menu is open; the CSS-only
  // focus fallback stands down.
  document.querySelector('.nav').classList.add('js');

  const close = (menu, refocus) => {
    const toggle = menu.querySelector('.menu-toggle');
    if (toggle.getAttribute('aria-expanded') !== 'true') return;
    toggle.setAttribute('aria-expanded', 'false');
    if (refocus) toggle.focus();
  };

  for (const menu of menus) {
    const toggle = menu.querySelector('.menu-toggle');
    toggle.addEventListener('click', () => {
      const open = toggle.getAttribute('aria-expanded') !== 'true';
      for (const other of menus) if (other !== menu) close(other);
      toggle.setAttribute('aria-expanded', String(open));
    });
    menu.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') close(menu, true);
    });
    menu.addEventListener('focusout', (e) => {
      if (!menu.contains(e.relatedTarget)) close(menu);
    });
  }

  document.addEventListener('click', (e) => {
    for (const menu of menus) if (!menu.contains(e.target)) close(menu);
  });
})();
