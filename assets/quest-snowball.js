(() => {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const mascotUrl = new URL('quest-kapi/portrait-capi.webp', document.currentScript.src).href;
  const seasonEnds = Date.parse('2027-01-11T00:00:00+04:00');
  let answersUntilSnowball = 2;
  let lastSnowball = -Infinity;
  let corner = 'right';
  let effect;

  document.addEventListener('lilimath:trainer-answer-correct', () => {
    if (reducedMotion.matches || document.hidden || Date.now() >= seasonEnds) return;
    answersUntilSnowball = Math.max(0, answersUntilSnowball - 1);
    const now = performance.now();
    if (answersUntilSnowball || now - lastSnowball < 90_000 || effect) return;

    const overlay = document.createElement('div');
    overlay.className = 'quest-snowball';
    overlay.dataset.corner = corner;
    overlay.setAttribute('aria-hidden', 'true');
    const mascot = document.createElement('img');
    mascot.className = 'quest-snowball__mascot';
    mascot.src = mascotUrl;
    mascot.alt = '';
    const ball = document.createElement('span');
    ball.className = 'quest-snowball__ball';
    const splash = document.createElement('span');
    splash.className = 'quest-snowball__splash';
    overlay.append(mascot, ball, splash);
    effect = overlay;
    document.body.append(overlay);
    lastSnowball = now;
    answersUntilSnowball = 5;
    corner = corner === 'right' ? 'left' : 'right';

    window.setTimeout(() => {
      overlay.remove();
      if (effect === overlay) effect = undefined;
    }, 1750);
  });

  reducedMotion.addEventListener('change', () => {
    if (reducedMotion.matches) effect?.remove();
  });
})();
