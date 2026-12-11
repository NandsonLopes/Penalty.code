/* js/navigation.js — Troca de telas, modais (com foco e ESC) e avisos (toast). */
(function (PC) {
  let current = 'home', previous = 'home', lastFocus = null, toastTimer = null;

  function show(id) {
    if (id === 'back') id = previous;
    const target = document.getElementById('screen-' + id);
    if (!target) return;
    document.querySelectorAll('[data-screen]').forEach(s => {
      const on = s === target;
      s.hidden = !on;
      s.classList.toggle('is-active', on);
    });
    if (id !== current) { previous = current; current = id; }
    window.scrollTo(0, 0);
    const h = target.querySelector('h1, h2');
    if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }
    document.dispatchEvent(new CustomEvent('pc:screen', { detail: id }));
  }

  const openModalEl = () => document.querySelector('.modal:not([hidden])');

  function openModal(id) {
    closeModal();
    const m = document.getElementById(id);
    if (!m) return;
    lastFocus = document.activeElement;
    m.hidden = false;
    document.dispatchEvent(new CustomEvent('pc:data-changed')); // sincroniza controles
    const first = m.querySelector('button, input');
    if (first) first.focus();
  }

  function closeModal() {
    const m = openModalEl();
    if (!m) return;
    m.hidden = true;
    if (lastFocus && document.contains(lastFocus)) lastFocus.focus();
    document.dispatchEvent(new CustomEvent('pc:modal-closed', { detail: m.id }));
  }

  function toast(msg) {
    const el = document.getElementById('toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 3200);
  }

  function init() {
    document.addEventListener('click', e => {
      const nav = e.target.closest('[data-nav]');
      const modal = e.target.closest('[data-modal]');
      if (nav) { PC.audio.play('click'); show(nav.dataset.nav); }
      else if (modal) { PC.audio.play('click'); openModal(modal.dataset.modal); }
      else if (e.target.closest('[data-close]')) { PC.audio.play('click'); closeModal(); }
      else if (e.target.classList.contains('modal')) closeModal(); // clique no fundo
    });

    document.addEventListener('keydown', e => {
      const m = openModalEl();
      if (!m) return;
      if (e.key === 'Escape') { closeModal(); return; }
      if (e.key === 'Tab') { // mantém o foco dentro do modal
        const items = [...m.querySelectorAll('button, input')].filter(i => !i.disabled && i.offsetParent !== null);
        if (!items.length) return;
        const first = items[0], last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
  }

  PC.nav = { init, show, openModal, closeModal, toast, current: () => current, previous: () => previous };
})(window.PC);
