/* js/field.js — Campo em visão superior (SVG), grade de casas, zonas do gol, vento e efeitos de comemoração.
   Espaço de coordenadas: 100 (largura) x 125 (altura); o palco tem proporção 4:5.
   Grade do jogador: x de -2 a 2, y de -1 a 5. A bola fica em (0,0); a casa de chute é (0,1). */
(function (PC) {
  const ZONE_X = { esquerda: 36, centro: 50, direita: 64 };
  const cellX = x => 50 + 16 * x;
  const cellY = y => 61 + 11 * y;

  function pitchSvg() {
    let dots = '';
    for (let y = -1; y <= 5; y++) for (let x = -2; x <= 2; x++) if (!(x === 0 && y === 0)) dots += '<circle cx="' + cellX(x) + '" cy="' + cellY(y) + '" r="0.9"/>';
    return '<svg class="pitch" viewBox="0 0 100 125" aria-hidden="true">' +
      '<defs><pattern id="stripes" width="100" height="20" patternUnits="userSpaceOnUse"><rect width="100" height="10" fill="#1f9d4a"/><rect y="10" width="100" height="10" fill="#1a8d41"/></pattern>' +
      '<pattern id="net" width="2" height="2" patternUnits="userSpaceOnUse"><path d="M0 0L2 2M2 0L0 2" stroke="#fff" stroke-width=".15" opacity=".5"/></pattern></defs>' +
      '<rect width="100" height="125" fill="url(#stripes)"/><rect width="100" height="16" fill="#0b1730"/>' +
      '<g stroke="#fff" stroke-width=".7" fill="none" opacity=".9"><path d="M6 125V16H94V125"/><rect x="14" y="16" width="72" height="62"/><rect x="34" y="16" width="32" height="20"/><path d="M37.4 78A22 22 0 0 0 62.6 78"/></g>' +
      '<rect x="28" y="8" width="44" height="8" fill="url(#net)" stroke="#fff" stroke-width="1"/>' +
      '<path d="M42.7 8V16M57.3 8V16" stroke="#facc15" stroke-width=".4" stroke-dasharray="1.2 1"/>' +
      '<g fill="#facc15" font-size="3.6" font-weight="700" text-anchor="middle" font-family="sans-serif"><text x="35.3" y="13.6">E</text><text x="50" y="13.6">C</text><text x="64.7" y="13.6">D</text></g>' +
      '<g fill="#fff" opacity=".4">' + dots + '</g>' +
      '<circle class="kick-ring" cx="' + cellX(0) + '" cy="' + cellY(1) + '" r="5.2" fill="rgba(250,204,21,.18)" stroke="#facc15" stroke-width=".9" stroke-dasharray="2 1.6"/>' +
      '<circle cx="50" cy="60" r="1.4" fill="#fff"/></svg>';
  }

  PC.field = {
    ZONE_X, KEEPER_Y: 24, SPOT: { x: 50, y: 60 },
    DEF_X: { esquerda: 42, centro: 50, direita: 58 }, DEF_Y: 32,
    cellX, cellY,
    /** Posiciona um elemento usando o espaço 100x125. */
    place(el, x, y) { el.style.left = x + '%'; el.style.top = (y / 1.25) + '%'; },
    build(stage) {
      let streaks = '';
      for (let i = 0; i < 6; i++) streaks += '<i style="top:' + (14 + i * 15) + '%;animation-delay:-' + (i * 0.37).toFixed(2) + 's"></i>';
      stage.innerHTML = pitchSvg() +
        ['esquerda', 'centro', 'direita'].map(z => '<div class="zone zone-' + z + '"></div>').join('') +
        '<div class="wind-lines" id="wind-lines" hidden>' + streaks + '</div><div class="wind-badge" id="wind-badge" hidden></div>';
    },
    setAim(zone) {
      document.querySelectorAll('#stage .zone').forEach(z => z.classList.toggle('on', !!zone && z.classList.contains('zone-' + zone)));
    },
    /** Mostra o vento (ou esconde, se for null). */
    setWind(dir) {
      const lines = document.getElementById('wind-lines'), badge = document.getElementById('wind-badge');
      lines.hidden = badge.hidden = !dir;
      lines.classList.toggle('to-esq', dir === 'esquerda');
      if (dir) badge.textContent = dir === 'direita' ? '🌬️ Vento →' : '← Vento 🌬️';
    },
    celebrate() {
      const s = document.getElementById('stage');
      s.classList.remove('goal-flash'); void s.offsetWidth; s.classList.add('goal-flash');
    }
  };
})(window.PC);
