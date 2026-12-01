/* js/defender.js — Zagueiro móvel: fica numa zona (esquerda/centro/direita) e desliza para outra a cada cobrança. */
(function (PC) {
  let el = null, visible = false;
  const SVG = '<svg viewBox="0 0 40 46" aria-hidden="true">' +
    '<path d="M13 14V24M27 14V24" stroke="#1e293b" stroke-width="5.5" stroke-linecap="round"/>' +
    '<ellipse class="boot" cx="13" cy="8" rx="5" ry="7" fill="#fff" stroke="#0b1730" stroke-width="1.6"/>' +
    '<ellipse class="boot" cx="27" cy="8" rx="5" ry="7" fill="#fff" stroke="#0b1730" stroke-width="1.6"/>' +
    '<ellipse cx="20" cy="31" rx="16" ry="13" fill="#ef4444" stroke="#0b1730" stroke-width="1.6"/>' +
    '<circle cx="20" cy="28" r="8" fill="#1f2937" stroke="#0b1730" stroke-width="1.6"/>' +
    '<text x="20" y="42" text-anchor="middle" font-size="8" font-weight="900" fill="#fff" font-family="sans-serif">4</text></svg>';

  PC.defender = {
    create() {
      el = document.createElement('div');
      el.className = 'sprite defender';
      el.style.setProperty('--rot', '180deg');   // olha para o cobrador
      el.innerHTML = SVG;
      el.hidden = true;
      document.getElementById('stage').appendChild(el);
    },
    /** zone = 'esquerda'|'centro'|'direita'|null. Desliza se já estava em campo; aparece direto se não estava. */
    show(zone) {
      if (!zone) { el.hidden = true; visible = false; return; }
      el.style.setProperty('--dur', visible ? '600ms' : '0ms');
      el.hidden = false;
      PC.field.place(el, PC.field.DEF_X[zone], PC.field.DEF_Y);
      visible = true;
    }
  };
})(window.PC);
