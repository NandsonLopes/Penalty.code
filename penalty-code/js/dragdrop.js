/* js/dragdrop.js — Arrastar e soltar nativo (HTML5 Drag and Drop):
   paleta → lista (novo bloco), lista → lista (reordenar) e lista → paleta (remover). Genérico: o jogo injeta os callbacks. */
(function (PC) {
  let drag = null;   // { kind: 'new', type } | { kind: 'move', uid }

  function init(cfg) {
    const palette = cfg.palette, list = cfg.list;
    let indicator = null;

    const items = () => [...list.querySelectorAll('.seq-item:not(.dragging)')];
    function indexAt(y) {
      const its = items();
      for (let i = 0; i < its.length; i++) { const r = its[i].getBoundingClientRect(); if (y < r.top + r.height / 2) return i; }
      return its.length;
    }
    function showIndicator(i) {
      if (!indicator) { indicator = document.createElement('li'); indicator.className = 'drop-indicator'; }
      const its = items();
      list.insertBefore(indicator, its[i] || null);
      list.classList.add('drag-over');
    }
    function clearIndicator() { if (indicator && indicator.parentNode) indicator.remove(); list.classList.remove('drag-over'); }
    function end() {
      drag = null; clearIndicator();
      document.body.classList.remove('is-dragging');
      palette.classList.remove('drop-delete');
      list.querySelectorAll('.seq-item').forEach(li => { li.classList.remove('dragging'); li.draggable = false; });
    }

    // Paleta: arrastar um bloco novo
    palette.addEventListener('dragstart', e => {
      const b = e.target.closest('[data-add]');
      if (!b || !cfg.canDrag()) { e.preventDefault(); return; }
      drag = { kind: 'new', type: b.dataset.add };
      e.dataTransfer.effectAllowed = 'copy';
      e.dataTransfer.setData('text/plain', 'new:' + b.dataset.add);
      document.body.classList.add('is-dragging');
    });

    // Lista: só começa a arrastar pela "alça" ⠿ (para não atrapalhar os campos de seleção)
    list.addEventListener('mousedown', e => {
      const li = e.target.closest('.seq-item');
      if (li && e.target.closest('.seq-grip') && cfg.canDrag()) li.draggable = true;
    });
    list.addEventListener('dragstart', e => {
      const li = e.target.closest('.seq-item');
      if (!li || !cfg.canDrag()) { e.preventDefault(); return; }
      drag = { kind: 'move', uid: Number(li.dataset.uid) };
      e.dataTransfer.effectAllowed = 'move';
      e.dataTransfer.setData('text/plain', 'move:' + li.dataset.uid);
      document.body.classList.add('is-dragging');
      setTimeout(() => li.classList.add('dragging'), 0);
    });
    list.addEventListener('dragover', e => {
      if (!drag) return;
      e.preventDefault();
      e.dataTransfer.dropEffect = drag.kind === 'new' ? 'copy' : 'move';
      showIndicator(indexAt(e.clientY));
    });
    list.addEventListener('dragleave', e => { if (!list.contains(e.relatedTarget)) clearIndicator(); });
    list.addEventListener('drop', e => {
      if (!drag) return;
      e.preventDefault();
      const idx = indexAt(e.clientY), d = drag;
      end();
      if (d.kind === 'new') cfg.onInsert(d.type, idx); else cfg.onMove(d.uid, idx);
    });

    // Paleta como lixeira: soltar um bloco da lista aqui remove o bloco
    palette.addEventListener('dragover', e => { if (drag && drag.kind === 'move') { e.preventDefault(); palette.classList.add('drop-delete'); } });
    palette.addEventListener('dragleave', e => { if (!palette.contains(e.relatedTarget)) palette.classList.remove('drop-delete'); });
    palette.addEventListener('drop', e => {
      if (!drag || drag.kind !== 'move') return;
      e.preventDefault();
      const d = drag;
      end();
      cfg.onRemove(d.uid);
    });

    document.addEventListener('dragend', end);
    document.addEventListener('mouseup', () => { if (!drag) list.querySelectorAll('.seq-item').forEach(li => { li.draggable = false; }); });
  }

  PC.dnd = { init };
})(window.PC);
