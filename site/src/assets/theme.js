// The header's light/dark button (cards#85). The page follows the device
// until the visitor presses it; their choice is kept in this browser and
// applied before the page draws (the small script in each page's <head>).
// Choosing the same theme as the device goes back to following the device.
(() => {
  const button = document.querySelector('.theme-toggle');
  if (!button) return;
  const root = document.documentElement;
  const key = 'ftg.site.theme';
  const deviceDark = window.matchMedia('(prefers-color-scheme: dark)');

  const isDark = () =>
    root.dataset.theme ? root.dataset.theme === 'dark' : deviceDark.matches;

  const label = () => {
    const text = isDark() ? 'Switch to light mode' : 'Switch to dark mode';
    button.setAttribute('aria-label', text);
    button.title = text;
  };

  button.addEventListener('click', () => {
    const next = isDark() ? 'light' : 'dark';
    try {
      if ((next === 'dark') === deviceDark.matches) {
        delete root.dataset.theme;
        localStorage.removeItem(key);
      } else {
        root.dataset.theme = next;
        localStorage.setItem(key, next);
      }
    } catch {
      root.dataset.theme = next;
    }
    label();
  });
  deviceDark.addEventListener('change', label);

  label();
  button.hidden = false;
})();
