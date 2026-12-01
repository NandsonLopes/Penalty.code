/* js/goalkeeper.js — Goleiro: posição inicial e mergulho para a esquerda, centro ou direita. */
(function (PC) {
  let el = null;
  const SVG = '<svg viewBox="0 0 60 40" aria-hidden="true">' +
    '<path d="M16 20L9 12M44 20L51 12" stroke="#16a34a" stroke-width="5" stroke-linecap="round"/>' +
    '<ellipse cx="9" cy="11" rx="7" ry="5" fill="#fb923c" stroke="#0b1730" stroke-width="1.6"/>' +
    '<ellipse cx="51" cy="11" rx="7" ry="5" fill="#fb923c" stroke="#0b1730" stroke-width="1.6"/>' +
    '<ellipse cx="30" cy="24" rx="14" ry="12" fill="#22c55e" stroke="#0b1730" stroke-width="1.6"/>' +
    '<circle cx="30" cy="22" r="7" fill="#3b2a1a" stroke="#0b1730" stroke-width="1.6"/></svg>';

  PC.goalkeeper = {
    create() {
      el = document.createElement('div');
      el.className = 'sprite keeper';
      el.innerHTML = SVG;
      document.getElementById('stage').appendChild(el);
    },
    reset(zone) {
      el.style.setProperty('--dur', '0ms');
      el.style.setProperty('--rot', '0deg');
      el.classList.remove('hop');
      PC.field.place(el, PC.field.ZONE_X[zone], PC.field.KEEPER_Y);
      void el.offsetWidth;
    },
    async dive(zone, ms) {
      el.style.setProperty('--dur', ms * PC.exec.factor() + 'ms');
      if (zone === 'centro') el.classList.add('hop');
      else {
        el.style.setProperty('--rot', zone === 'esquerda' ? '-65deg' : '65deg');
        PC.field.place(el, PC.field.ZONE_X[zone], PC.field.KEEPER_Y - 2);
      }
      await PC.exec.wait(ms);
    }
  };
})(window.PC);
