/* js/score.js — Pontuação "estilo golfe" (menos blocos = melhor), estrelas e tela de resultado / vitória. */
(function (PC) {
  const $ = id => document.getElementById(id);

  function golfLabel(diff) {
    if (diff <= -2) return '🦅 Eagle (' + diff + ')';
    if (diff === -1) return '🐦 Birdie (-1)';
    if (diff === 0) return '⛳ Par';
    if (diff === 1) return 'Bogey (+1)';
    return 'Bogey (+' + diff + ')';
  }

  /** ★ concluir · ★★ até par+2 blocos · ★★★ até o par (e, nas fases "robust", funcionando em todos os cenários). */
  function compute(cfg, failed, sim, seq) {
    const blocks = sim.cmds, diff = blocks - cfg.par;
    const scenarioReport = cfg.robust ? PC.logic.evaluateScenarios(seq, cfg) : null;
    const robust = scenarioReport ? scenarioReport.allPassed : true;
    let stars = 1;
    if (diff <= 2) stars = 2;
    if (diff <= 0 && robust) stars = 3;
    const bonus = diff <= 0 ? 30 + 15 * (-diff) : diff <= 2 ? 10 : 0;
    const points = 100 + 50 + bonus + (failed === 0 ? 20 : 0) - Math.min(failed * 10, 60);
    return { points, stars, blocks, diff, robust, scenarioReport, golf: golfLabel(diff), efficient: diff <= 0 };
  }

  function confetti() {
    const box = $('confetti'), colors = ['#facc15', '#22c55e', '#f8fafc', '#38bdf8'];
    box.innerHTML = '';
    for (let i = 0; i < 36; i++) {
      const s = document.createElement('span');
      s.style.left = Math.random() * 100 + '%';
      s.style.background = colors[i % colors.length];
      s.style.animationDelay = (Math.random() * 2).toFixed(2) + 's';
      s.style.animationDuration = (2.5 + Math.random() * 2).toFixed(2) + 's';
      box.appendChild(s);
    }
  }

  function render(d) {
    const c = d.cfg, r = d.r, isCup = !!c.isCup, cupFinal = isCup && c.cupRound === c.cupTotal;
    const victory = (!isCup && c.id === PC.LEVELS.length && !d.challenge) || cupFinal, st = PC.storage.get();
    $('screen-result').classList.toggle('is-victory', victory);
    $('result-banner').textContent = cupFinal ? '🏆🥇' : victory ? '🏆' : isCup ? '⚽ CLASSIFICADO!' : d.challenge ? '🧩 DESAFIO VENCIDO!' : '⚽ GOOOL!';
    $('result-title').textContent = cupFinal ? 'CAMPEÃO DA COPA PENALTY CODE!'
      : victory ? 'CAMPEÃO DO PENALTY CODE!'
      : isCup ? (c.stageName + ' vencida!')
      : (d.challenge ? 'Desafio da fase ' : 'Fase ') + c.id + ' concluíd' + (d.challenge ? 'o!' : 'a!');
    $('result-stars').innerHTML = [1, 2, 3].map(n => '<span class="' + (n <= r.stars ? 'on' : '') + '">★</span>').join('');
    $('res-points').textContent = '+' + r.points;
    $('res-attempts').textContent = d.attempts;
    $('res-cmds').textContent = r.blocks + ' / par ' + c.par;
    $('res-golf').textContent = r.golf;
    $('result-fb').textContent = d.fb.text;

    const hints = [];
    if (r.diff > 0) hints.push('Para 3 estrelas, use no máximo ' + c.par + ' blocos (FORÇA não conta). Menos blocos = melhor!');
    if (!r.robust) {
      if (r.scenarioReport && r.scenarioReport.firstFailure) {
        const rep = r.scenarioReport, ff = rep.firstFailure;
        hints.push('Validação multi-cenário (' + rep.passedCount + '/' + rep.total + ' cenários aprovados): sua jogada funcionou neste chute, mas falhou no Cenário ' + ff.index + ' (' + ff.summary + ') porque ' + ff.reason + ' Use o bloco SE / SENÃO para adaptar o chute a cada posição!');
      } else {
        hints.push('Para 3 estrelas, sua jogada precisa funcionar em todas as posições do cenário: use SE / SENÃO.');
      }
    }
    if (d.failed > 0) hints.push('Cada tentativa errada tira 10 pontos. Acertar de primeira dá bônus!');
    $('result-hints').innerHTML = hints.map(h => '<li>' + h + '</li>').join('');
    $('result-hints').hidden = !hints.length;

    $('result-ach').innerHTML = d.fresh.map(a => '<li><span aria-hidden="true">' + a.icon + '</span> <strong>' + a.name + '</strong> — ' + a.desc + '</li>').join('');
    $('result-ach-box').hidden = !d.fresh.length;
    $('result-concept').innerHTML = '<strong>🧠 Conceito aprendido: ' + c.concept + '</strong><br>' + c.learned;

    $('victory-extra').hidden = !victory;
    if (victory) {
      $('v-score').textContent = PC.storage.totalScore();
      $('v-goals').textContent = st.stats.goals;
      $('v-attempts').textContent = st.stats.attempts;
      $('v-concepts').innerHTML = (isCup ? PC.CUP_ROUNDS : PC.LEVELS).map(l => '<span class="chip">' + l.concept + '</span>').join(' ');
      confetti();
    } else $('confetti').innerHTML = '';
    $('res-next').hidden = victory || d.challenge;
    $('res-next').textContent = isCup ? 'PRÓXIMA FASE DA COPA ▶' : 'PRÓXIMA FASE ▶';
    $('res-retry').textContent = isCup ? '↻ REINICIAR COPA' : '↻ TENTAR NOVAMENTE';
  }

  PC.score = { compute, render, golfLabel };
})(window.PC);
