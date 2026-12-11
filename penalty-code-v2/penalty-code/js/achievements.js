/* js/achievements.js — Conquistas: definição, verificação após cada gol e tela (modal) de conquistas. */
(function (PC) {
  const hasTurn = seq => seq.some(i => /^girar/.test(i.type) || (i.type === 'repetir' && /^girar/.test(i.inner)));

  /** ctx: { cfg, r (resultado do score), sim, seq, failed, challenge } */
  const LIST = [
    { id: 'primeiro_gol', icon: '⚽', name: 'Primeiro Gol', desc: 'Marque seu primeiro gol.', test: () => true },
    { id: 'de_primeira', icon: '🎯', name: 'De Primeira', desc: 'Marque sem errar nenhuma tentativa na fase.', test: c => c.failed === 0 },
    { id: 'giro', icon: '🔄', name: 'Gira-Gira', desc: 'Marque usando um comando de GIRAR.', test: c => hasTurn(c.seq) },
    { id: 'condicional', icon: '🔀', name: 'Mente Tática', desc: 'Marque usando o bloco SE / SENÃO.', test: c => c.sim.usedIf },
    { id: 'repeticao', icon: '🔁', name: 'Sem Copiar e Colar', desc: 'Marque usando o bloco REPETIR.', test: c => c.sim.usedRepeat },
    { id: 'depurador', icon: '🔧', name: 'Caçador de Bugs', desc: 'Conserte a jogada da fase 5.', test: c => c.cfg.id === 5 && !c.challenge },
    { id: 'par', icon: '⛳', name: 'No Par', desc: 'Termine uma fase com o número ideal de blocos (ou menos).', test: c => c.r.diff <= 0 },
    { id: 'birdie', icon: '🐦', name: 'Birdie!', desc: 'Termine uma fase com menos blocos que o par.', test: c => c.r.diff < 0 },
    { id: 'tres_estrelas', icon: '⭐', name: 'Estrela Máxima', desc: 'Conquiste 3 estrelas em uma fase.', test: c => c.r.stars === 3 },
    { id: 'cenario_hostil', icon: '🌪️', name: 'Cenário Hostil', desc: 'Marque com vento ou zagueiro em campo.', test: c => !!(c.sim.world.wind || c.sim.world.defender) },
    { id: 'desafiante', icon: '🧩', name: 'Desafiante', desc: 'Vença uma fase no Modo Desafio.', test: c => c.challenge },
        { id: 'campeao', icon: '🏆', name: 'Campeão do Penalty Code', desc: 'Conclua a Grande Final.', test: c => c.cfg.id === PC.LEVELS.length && !c.challenge && !c.cfg.isCup },
    { id: 'campeao_copa', icon: '🥇', name: 'Campeão da Copa', desc: 'Vença os 3 jogos eliminatórios da Copa Penalty Code.', test: c => !!c.cfg.isCup && c.cfg.cupRound === c.cfg.cupTotal },
    { id: 'perfeccionista', icon: '💎', name: 'Perfeccionista', desc: 'Conquiste 3 estrelas em todas as fases.',
      test: () => Object.values(PC.storage.get().levels).filter(l => l.stars === 3).length >= PC.LEVELS.length }
  ];

  /** Verifica e desbloqueia. Devolve as conquistas NOVAS. */
  function check(ctx) {
    const fresh = [];
    LIST.forEach(a => { if (!PC.storage.get().achievements[a.id] && a.test(ctx) && PC.storage.unlock(a.id)) fresh.push(a); });
    return fresh;
  }

  function render() {
    const got = PC.storage.get().achievements, n = LIST.filter(a => got[a.id]).length;
    const list = document.getElementById('ach-list');
    if (list) list.innerHTML = LIST.map(a => '<li class="ach' + (got[a.id] ? ' on' : '') + '"><span class="ach-icon" aria-hidden="true">' + (got[a.id] ? a.icon : '🔒') + '</span>' +
      '<div><strong>' + a.name + '</strong><small>' + a.desc + '</small></div></li>').join('');
    const c = document.getElementById('ach-count'); if (c) c.textContent = n + '/' + LIST.length;
    const t = document.getElementById('ach-total'); if (t) t.textContent = n + ' de ' + LIST.length + ' conquistas';
  }

  PC.achievements = { LIST, check, render, init() { document.addEventListener('pc:data-changed', render); render(); } };
})(window.PC);
