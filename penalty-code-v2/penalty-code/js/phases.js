/* js/phases.js — Seleção de fases: bloqueios, estrelas, "golfe" e acesso ao Modo Desafio das fases finais. */
(function (PC) {
  const $ = id => document.getElementById(id);
  const stars = n => '★'.repeat(n) + '☆'.repeat(3 - n);

  function card(level, st) {
    const res = st.levels[level.id];
    const unlocked = level.id <= st.unlocked;
    const li = document.createElement('li');
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'phase-card' + (unlocked ? '' : ' is-locked') + (res && res.stars ? ' is-done' : '');
    btn.dataset.level = level.id;
    btn.setAttribute('aria-disabled', String(!unlocked));

    const status = !unlocked ? '🔒 Bloqueada'
      : res ? `<span class="phase-stars" aria-label="${res.stars} de 3 estrelas">${stars(res.stars)}</span> · ${res.score} pts` + (res.blocks ? ` · ${res.blocks} blocos (par ${level.par})` : '')
      : '▶ Disponível';

    btn.innerHTML =
      `<span class="phase-num">${level.id}</span>
       <span class="phase-body">
         <strong class="phase-name">${level.name}</strong>
         <span class="phase-desc">${level.description}</span>
         <span class="phase-meta"><span class="chip">${level.concept}</span>
           <span class="chip chip-d${level.difficulty}">${PC.DIFFICULTY[level.difficulty]}</span>
           <span class="chip chip-par">⛳ par ${level.par}</span></span>
         <span class="phase-status">${status}</span>
       </span>`;
    li.appendChild(btn);

    // Modo Desafio: "puzzle oculto" que aparece depois de concluir a fase
    if (level.challenge && res && res.stars >= 1) {
      const ch = st.challenge[level.id], b = document.createElement('button');
      b.type = 'button';
      b.className = 'phase-challenge';
      b.dataset.challenge = level.id;
      b.textContent = '🧩 MODO DESAFIO' + (ch ? ' · ' + stars(ch.stars) : '');
      li.appendChild(b);
    }
    return li;
  }

  function render() {
    const st = PC.storage.get();
    const grid = $('phase-grid');
    grid.innerHTML = '';
    PC.LEVELS.forEach(l => grid.appendChild(card(l, st)));

    const done = PC.storage.completedCount();
    $('phases-player').textContent = PC.storage.getPlayerName();
    $('phases-tip').hidden = st.tutorialDone;
    $('progress-label').textContent = `${done} de ${PC.LEVELS.length} fases concluídas`;
    $('progress-stars').textContent = PC.storage.totalStars();
    $('progress-max').textContent = PC.LEVELS.length * 3;
    $('progress-score').textContent = PC.storage.totalScore();
    $('progress-fill').style.width = (done / PC.LEVELS.length * 100) + '%';
    $('progress-bar').setAttribute('aria-valuenow', done);
    $('progress-bar').setAttribute('aria-valuemax', PC.LEVELS.length);
    const cupDesc = $('cup-banner-desc');
    if (cupDesc) {
      cupDesc.textContent = st.cupWins > 0
        ? `3 partidas eliminatórias: Quartas → Semifinal → Final · 🥇 Títulos conquistados: ${st.cupWins}`
        : '3 partidas eliminatórias: Quartas → Semifinal → Grande Final!';
    }
  }

  function init() {
    const btnCup = $('btn-start-cup');
    if (btnCup) btnCup.addEventListener('click', () => { PC.audio.play('click'); PC.game.startCup(1); });
    $('phase-grid').addEventListener('click', e => {
      const ch = e.target.closest('.phase-challenge');
      if (ch) { PC.audio.play('click'); PC.game.start(Number(ch.dataset.challenge), true); return; }
      const btn = e.target.closest('.phase-card');
      if (!btn) return;
      const id = Number(btn.dataset.level);
      if (id > PC.storage.get().unlocked) {
        PC.audio.play('error');
        PC.nav.toast(`Fase bloqueada: conclua a fase ${id - 1} para liberar.`);
        return;
      }
      PC.audio.play('click');
      PC.game.start(id);
    });
    document.addEventListener('pc:data-changed', render);
    render();
  }

  PC.phases = { init, render };
})(window.PC);
