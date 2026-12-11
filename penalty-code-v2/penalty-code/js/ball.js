/* js/ball.js — Bola e sua trajetória (duração depende da força do chute). */
(function (PC) {
  let el = null;
  const SVG = '<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="46" fill="#fff" stroke="#0b1730" stroke-width="6"/>' +
    '<polygon points="50,30 69,44 62,67 38,67 31,44" fill="#0b1730"/></svg>';

  PC.ball = {
    create() {
      el = document.createElement('div');
      el.className = 'sprite ball';
      el.innerHTML = SVG;
      document.getElementById('stage').appendChild(el);
    },
    reset() {
      el.style.setProperty('--dur', '0ms');
      el.classList.remove('flying');
      PC.field.place(el, PC.field.SPOT.x, PC.field.SPOT.y);
      void el.offsetWidth;
    },
    async fly(target, ms) {
      el.classList.remove('flying'); void el.offsetWidth;
      el.style.setProperty('--dur', ms * PC.exec.factor() + 'ms');
      el.classList.add('flying');
      PC.field.place(el, target.x, target.y);
      await PC.exec.wait(ms);
      el.classList.remove('flying');
    }
  };
})(window.PC);
