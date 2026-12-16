// Rotating game name in the home page headline: "Let's play a round of ___."
// Every few seconds the name flips over like a card to show the next game.
(() => {
  const box = document.querySelector('.flip');
  if (!box) return;
  const names = JSON.parse(box.dataset.games || '[]');
  if (names.length < 2) return;

  const INTERVAL = 4500; // ms between names
  const still = window.matchMedia('(prefers-reduced-motion: reduce)');

  // Same first name as the page, then the rest in a shuffled order.
  const rest = names.slice(1);
  for (let i = rest.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [rest[i], rest[j]] = [rest[j], rest[i]];
  }
  const order = [names[0], ...rest];
  let index = 0;
  let busy = false;

  const face = (name) => {
    const el = document.createElement('span');
    el.className = 'flip-face';
    el.textContent = name;
    const dot = document.createElement('span');
    dot.className = 'flip-dot';
    dot.textContent = '.';
    el.append(dot);
    return el;
  };

  function next() {
    if (busy || document.hidden) return;
    index = (index + 1) % order.length;
    const current = box.querySelector('.flip-face');
    const incoming = face(order[index]);

    if (still.matches || !current) {
      box.replaceChildren(incoming);
      return;
    }
    busy = true;
    incoming.classList.add('in');
    current.classList.add('out');
    box.append(incoming);
    incoming.addEventListener('animationend', () => {
      current.remove();
      incoming.classList.remove('in');
      busy = false;
    }, { once: true });
  }

  setInterval(next, INTERVAL);
})();
