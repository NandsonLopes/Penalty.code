/* js/fx.js — "Juice": partículas de grama, confete de gol e tremor sutil da tela. Respeita "Animações desligadas". */
(function (PC) {
  const stage = () => document.getElementById('stage');
  const enabled = () => PC.storage.get().settings.animations;
  const rnd = (a, b) => a + Math.random() * (b - a);

  function particle(x, y, color, size, dx, dy, dur, spin) {
    const s = stage(), el = document.createElement('div');
    el.className = 'fx-particle';
    el.style.left = x + '%'; el.style.top = (y / 1.25) + '%';
    el.style.width = size + 'px'; el.style.height = (spin ? size * 1.6 : size) + 'px';
    el.style.background = color;
    el.style.borderRadius = spin ? '2px' : '50%';
    s.appendChild(el);
    const a = el.animate([
      { transform: 'translate(-50%,-50%) scale(1) rotate(0deg)', opacity: 1 },
      { transform: 'translate(calc(-50% + ' + dx + 'px), calc(-50% + ' + dy + 'px)) scale(.4) rotate(' + (spin ? 540 : 0) + 'deg)', opacity: 0 }
    ], { duration: dur, easing: 'cubic-bezier(.2,.7,.3,1)' });
    a.onfinish = () => el.remove();
  }

  PC.fx = {
    enabled,
    /** Tufos de grama voando ao chutar. */
    grass(x, y) {
      if (!enabled()) return;
      const colors = ['#22c55e', '#16a34a', '#86efac', '#bbf7d0'];
      for (let i = 0; i < 14; i++) {
        const ang = rnd(0, Math.PI * 2), d = rnd(14, 46);
        particle(x, y + 2, colors[i % colors.length], rnd(3, 6), Math.cos(ang) * d, Math.sin(ang) * d - 10, rnd(450, 800), false);
      }
    },
    /** Explosão de confete (gol). */
    burst(x, y, n) {
      if (!enabled()) return;
      const colors = ['#facc15', '#f8fafc', '#22c55e', '#38bdf8', '#fb923c'];
      for (let i = 0; i < n; i++) {
        const ang = rnd(0, Math.PI * 2), d = rnd(30, 110);
        particle(x, y, colors[i % colors.length], rnd(4, 8), Math.cos(ang) * d, Math.sin(ang) * d, rnd(700, 1300), true);
      }
    },
    /** Tremor sutil do campo (defesas e bloqueios difíceis). */
    shake(power) {
      if (!enabled()) return;
      const p = power || 4;
      stage().animate([
        { transform: 'translate(0,0)' }, { transform: 'translate(' + -p + 'px,' + p / 2 + 'px)' }, { transform: 'translate(' + p + 'px,' + -p / 2 + 'px)' },
        { transform: 'translate(' + -p / 2 + 'px,' + -p / 3 + 'px)' }, { transform: 'translate(0,0)' }
      ], { duration: 380, easing: 'ease-out' });
    }
  };
})(window.PC);
