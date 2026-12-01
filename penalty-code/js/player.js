/* js/player.js — Jogador cobrador: POSIÇÃO e DIREÇÃO separadas. Girar muda só a direção; andar muda só a posição. */
(function (PC) {
  let el = null, angle = 0, pos = { x: 50, y: 72 };
  const ANGLE = { N: 0, E: 90, S: 180, W: 270 };
  const SVG = '<svg viewBox="0 0 40 46" aria-hidden="true">' +
    '<path d="M13 14V24M27 14V24" stroke="#1d4ed8" stroke-width="5.5" stroke-linecap="round"/>' +
    '<ellipse class="boot boot-l" cx="13" cy="8" rx="5" ry="7" fill="#fff" stroke="#0b1730" stroke-width="1.6"/>' +
    '<ellipse class="boot boot-r" cx="27" cy="8" rx="5" ry="7" fill="#fff" stroke="#0b1730" stroke-width="1.6"/>' +
    '<ellipse class="arm arm-l" cx="3.5" cy="31" rx="3.4" ry="7" fill="#facc15" stroke="#0b1730" stroke-width="1.4"/>' +
    '<ellipse class="arm arm-r" cx="36.5" cy="31" rx="3.4" ry="7" fill="#facc15" stroke="#0b1730" stroke-width="1.4"/>' +
    '<ellipse cx="20" cy="31" rx="16" ry="13" fill="#facc15" stroke="#0b1730" stroke-width="1.6"/>' +
    '<circle cx="20" cy="28" r="8" fill="#3b2a1a" stroke="#0b1730" stroke-width="1.6"/>' +
    '<circle cx="12.5" cy="29" r="2.2" fill="#f1c27d"/><circle cx="27.5" cy="29" r="2.2" fill="#f1c27d"/>' +
    '<text x="20" y="42" text-anchor="middle" font-size="8" font-weight="900" fill="#0b1730" font-family="sans-serif">10</text></svg>';

  function create() {
    el = document.createElement('div');
    el.className = 'sprite player';
    el.innerHTML = SVG;
    document.getElementById('stage').appendChild(el);
  }

  const goto = (x, y) => { pos = { x: PC.field.cellX(x), y: PC.field.cellY(y) }; PC.field.place(el, pos.x, pos.y); };
  const setAngle = a => { angle = a; el.style.setProperty('--rot', a + 'deg'); };

  PC.player = {
    create,
    /** pose = { x, y, dir } na grade. */
    reset(pose) {
      el.style.setProperty('--dur', '0ms');
      el.classList.remove('walking', 'kicking', 'shake', 'celebrate');
      goto(pose.x, pose.y);
      setAngle(ANGLE[pose.dir]);
      void el.offsetWidth;
    },
    async moveTo(x, y, ms) {
      el.style.setProperty('--dur', ms * PC.exec.factor() + 'ms');
      el.classList.add('walking');
      goto(x, y);
      await PC.exec.wait(ms);
      el.classList.remove('walking');
    },
    /** Gira no lugar (delta = ±90): a posição NÃO muda. */
    async turn(delta, ms) {
      el.style.setProperty('--dur', ms * PC.exec.factor() + 'ms');
      setAngle(angle + delta);
      await PC.exec.wait(ms);
    },
    kick() { el.classList.add('kicking'); },
    async shake() {
      el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake');
      await PC.exec.wait(450);
      el.classList.remove('shake');
    },
    celebrate() { el.classList.remove('celebrate'); void el.offsetWidth; el.classList.add('celebrate'); },
    pos: () => pos
  };
})(window.PC);
