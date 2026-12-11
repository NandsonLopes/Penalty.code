/* js/game.js — Controlador da tela de jogo: missão, comandos (clique, arrastar e teclado), sequência, execução, pausa e resultados. */
(function (PC) {
  const $ = id => document.getElementById(id);
  const D = () => PC.commands.DEFS;
  const S = { id: 0, base: null, cfg: null, challenge: false, shots: 0, failed: 0, tries: 0, running: false, afterRun: false, keepPaused: false };
  const opt = (arr, sel, label) => arr.map(v => '<option value="' + v + '"' + (v === sel ? ' selected' : '') + '>' + label(v) + '</option>').join('');
  const world = () => S.cfg.world(S.shots);

  /** Fase + sobreposições do Modo Desafio (se ativo). */
  function cfgFor(L, challenge) {
    const c = Object.assign({}, L);
    if (challenge && L.challenge) Object.assign(c, L.challenge, { isChallenge: true });
    return c;
  }

  /* ---------- Renderização ---------- */
  function updateHud() {
    const n = PC.commands.count();
    $('hud-blocks').textContent = S.cfg.maxBlocks ? n + '/' + S.cfg.maxBlocks : n;
    $('hud-par').textContent = S.cfg.par;
    $('hud-attempt').textContent = S.tries + 1;
  }

  /** Chaveamento visual do Modo Copa (M6: Torneio Mata-Mata em 3 etapas). */
  function cupBracketHtml(c) {
    if (!c.isCup) return '';
    const rounds = PC.CUP_ROUNDS;
    const nodes = rounds.map(r => {
      const state = r.cupRound < c.cupRound ? 'done' : r.cupRound === c.cupRound ? 'active' : 'locked';
      const icon = state === 'done' ? '✅' : state === 'active' ? '⚽' : '🔒';
      return '<div class="cup-node is-' + state + '">' +
        '<span class="cup-round">' + icon + ' ' + r.stageName + '</span>' +
        '<small>vs. ' + r.opponent + '</small>' +
      '</div>';
    }).join('<span class="cup-arrow" aria-hidden="true">➔</span>');
    return '<div class="cup-bracket" role="region" aria-label="Chaveamento da Copa">' +
      '<div class="cup-bracket-head"><strong>🏆 COPA PENALTY CODE · PARTIDA ' + c.cupRound + ' DE ' + c.cupTotal + '</strong></div>' +
      '<div class="cup-nodes">' + nodes + '</div>' +
    '</div>';
  }

  /** Cartão didático expansível (M5) explicando o conceito da fase sem entregar a resposta. */
  function conceptCardHtml(c) {
    const g = c.conceptGuide;
    if (!g) return '';
    return '<details class="concept-guide"' + (c.id <= 3 ? ' open' : '') + '>' +
      '<summary>📘 Entenda o conceito desta fase: ' + g.title + '</summary>' +
      '<div class="concept-guide-body">' +
        '<p>' + g.summary + '</p>' +
        '<div class="concept-visual">' + g.visual + '</div>' +
        '<small class="concept-note">💡 ' + g.note + '</small>' +
      '</div></details>';
  }

  /** Indicador visual de validação multi-cenário (M1) nas Fases 6 e 7. */
  function scenarioPanelHtml(c) {
    if (!c.robust) return '';
    const total = c.scenarios || 1;
    const currentIdx = (S.shots % total) + 1;
    const seq = PC.commands.get();
    const report = seq.length ? PC.logic.evaluateScenarios(seq, c) : null;

    const pills = Array.from({ length: total }, (_, idx) => {
      const n = idx + 1;
      const isCur = n === currentIdx;
      const stClass = report ? (report.results[idx].passed ? 'sc-ok' : 'sc-pending') : '';
      const tip = report ? ('Cenário ' + n + ': ' + report.results[idx].summary + (report.results[idx].passed ? ' (Aprovado)' : ' (Pendente)')) : ('Cenário ' + n);
      return '<span class="sc-pill ' + stClass + (isCur ? ' is-current' : '') + '" title="' + tip + '">C' + n + '</span>';
    }).join('');

    const statusLine = report
      ? (report.allPassed
          ? '<span class="sc-badge ok">✅ Todos os ' + total + '/' + total + ' cenários cobertos (pronto para 3★!)</span>'
          : '<span class="sc-badge warn">⚠️ Jogada atual vence ' + report.passedCount + '/' + total + ' cenários — use SE / SENÃO para cobrir todos</span>')
      : '<span class="sc-badge">🎯 Para 3 estrelas, a mesma jogada será validada em ' + total + ' cenários consecutivos</span>';

    return '<div class="scenario-box" role="region" aria-label="Validação multi-cenário">' +
      '<div class="scenario-top">' +
        '<strong>🔄 Validação Multi-Cenário</strong>' +
        '<span class="scenario-counter">Cenário em campo: <strong>' + currentIdx + '/' + total + '</strong></span>' +
      '</div>' +
      '<div class="scenario-pills">' + pills + '</div>' +
      '<div class="scenario-status">' + statusLine + '</div>' +
    '</div>';
  }

  function renderMission() {
    const c = S.cfg, w = world();
    $('game-title').textContent = c.isCup ? ('🏆 Copa · ' + c.name) : ('Fase ' + c.id + ' — ' + c.name);
    const lines = ['🧤 ' + c.keeperInfo + ' <strong>Agora: ' + (w.keeper.start === 'centro' ? 'no centro' : 'à ' + w.keeper.start) + '.</strong>'];
    if (w.defender) lines.push('🛡️ <strong>Zagueiro na zona ' + w.defender.zone + '.</strong> Chutes nessa zona são bloqueados.');
    if (w.wind) lines.push('🌬️ <strong>Vento para a ' + w.wind + '.</strong> Empurra chutes fracos e médios 1 zona para o lado; chutes fortes resistem.');
    $('mission').innerHTML =
      '<h3>🎯 MISSÃO' + (c.isCup ? ' · MATA-MATA' : c.isChallenge ? ' · MODO DESAFIO' : '') + '</h3>' + cupBracketHtml(c) + '<p>' + c.mission + '</p>' +
      '<p class="chips"><span class="chip">' + c.concept + '</span><span class="chip chip-par">⛳ Par: ' + c.par + ' blocos</span>' +
      (c.maxBlocks ? '<span class="chip chip-limit">🚧 Limite: ' + c.maxBlocks + ' blocos</span>' : '') + '</p>' +
      scenarioPanelHtml(c) +
      '<p class="keeper-info">' + lines.join('<br>') + '</p>' +
      conceptCardHtml(c) +
      '<details><summary>💡 Dica</summary><p>' + c.tip + '</p></details>' +
      '<details><summary>📏 Regras do campo</summary><ul>' +
      '<li>Cada pontinho é uma casa. ANDAR (AVANÇAR = 2, DAR UM PASSO = 1) vai sempre para a <strong>frente</strong> de onde o jogador olha.</li>' +
      '<li>GIRAR só vira o jogador 90°, <strong>não anda</strong>. Para andar, use um comando de andar.</li>' +
      '<li>Para chutar, fique na <strong>casa dourada</strong> (logo atrás da bola) olhando para o gol.</li>' +
      '<li>Se o goleiro pular para a zona do chute, ele defende. Chute fraco é lento: o goleiro costuma alcançar.</li>' +
      '<li>Nas fases difíceis, FORÇA FORTE nos cantos pode ir para fora.</li>' +
      '<li>Estrelas "estilo golfe": quanto menos blocos, melhor. FORÇA não conta como bloco.</li></ul></details>';
    updateHud();
  }

  /** Lista ordenada dos comandos visíveis na paleta (para mapeamento de teclas 1 a 9). */
  function visibleCommands() {
    const out = [];
    PC.commands.GROUPS.forEach(g => {
      g.ids.forEach(id => { if (S.cfg.allowed.includes(id)) out.push(id); });
    });
    return out;
  }

  function renderPalette() {
    let keyNum = 0;
    $('cmd-palette').innerHTML = PC.commands.GROUPS.map(g => {
      const ids = g.ids.filter(id => S.cfg.allowed.includes(id));
      if (!ids.length) return '';
      return '<div class="cmd-group"><h4>' + g.title + '</h4><div class="cmd-grid">' + ids.map(id => {
        keyNum++;
        const shortcutBadge = keyNum <= 9 ? '<kbd class="cmd-kbd" title="Atalho: tecla ' + keyNum + '">' + keyNum + '</kbd>' : '';
        return '<div class="cmd-btn cmd-' + g.id + '" role="button" tabindex="0" draggable="true" data-add="' + id + '" data-key="' + (keyNum <= 9 ? keyNum : '') + '" title="' + D()[id].desc + (keyNum <= 9 ? ' (Tecla ' + keyNum + ')' : '') + '">' +
          shortcutBadge +
          '<span class="cmd-icon" aria-hidden="true">' + D()[id].icon + '</span><span class="cmd-text"><strong>' + D()[id].label + '</strong><small>' + D()[id].desc + '</small></span></div>';
      }).join('') + '</div></div>';
    }).join('');
  }

  function itemHtml(it, i) {
    const C = PC.commands;
    let body = '<strong>' + D()[it.type].label + '</strong>';
    if (it.type === 'repetir') {
      body = '<strong>REPETIR</strong> <select data-field="times" aria-label="Quantidade de vezes">' + opt([2, 3, 4, 5], it.times, v => v + ' vezes') + '</select>' +
        ' <select data-field="inner" aria-label="Comando repetido">' + opt(C.INNER, it.inner, v => D()[v].label) + '</select>';
    } else if (it.type === 'se') {
      body = '<strong>SE</strong> <select data-field="cond" aria-label="Condição">' + opt(S.cfg.conds, it.cond, v => C.COND_LABEL[v]) + '</select>' +
        '<span class="se-line">ENTÃO <select data-field="yes" aria-label="Se verdadeiro">' + opt(C.DIRS, it.yes, v => D()[v].label) + '</select></span>' +
        '<span class="se-line">SENÃO <select data-field="no" aria-label="Se falso">' + opt(C.DIRS, it.no, v => D()[v].label) + '</select></span>';
    }
    return '<li class="seq-item' + (it.type === 'se' || it.type === 'repetir' ? ' tall' : '') + '" data-uid="' + it.uid + '"><span class="seq-grip" title="Arraste para reordenar" aria-hidden="true">⠿</span>' +
      '<span class="seq-num">' + (i + 1) + '</span><span class="seq-icon" aria-hidden="true">' + D()[it.type].icon + '</span>' +
      '<div class="seq-main">' + body + '</div>' +
      '<span class="seq-run-tag" aria-hidden="true">▶ RODANDO</span>' +
      '<div class="seq-ctl">' +
      '<button type="button" data-act="up" aria-label="Subir comando ' + (i + 1) + '">▲</button>' +
      '<button type="button" data-act="down" aria-label="Descer comando ' + (i + 1) + '">▼</button>' +
      '<button type="button" data-act="del" aria-label="Remover comando ' + (i + 1) + '">✕</button></div></li>';
  }

  /** Posição vertical de cada bloco (para a animação de encaixe FLIP). */
  function snapshot() {
    const m = {};
    document.querySelectorAll('.seq-item').forEach(li => { m[li.dataset.uid] = li.getBoundingClientRect().top; });
    return m;
  }

  /** Animação de encaixe suave: blocos novos "pulam" para dentro; os demais deslizam para o novo lugar. */
  function flip(before, snapUid) {
    if (!PC.fx.enabled()) return;
    document.querySelectorAll('.seq-item').forEach(li => {
      const id = li.dataset.uid, was = before[id], isSnap = String(snapUid) === id;
      if (was == null) {
        li.animate([{ transform: 'scale(.55)', opacity: 0 }, { transform: 'scale(1.07)', opacity: 1, offset: .6 }, { transform: 'scale(1)', opacity: 1 }], { duration: 280, easing: 'ease-out' });
        return;
      }
      const dy = was - li.getBoundingClientRect().top;
      if (isSnap) li.animate([{ transform: 'translateY(' + dy + 'px) scale(1)' }, { transform: 'translateY(0) scale(1.05)', offset: .65 }, { transform: 'none' }], { duration: 300, easing: 'ease-out' });
      else if (Math.abs(dy) > 1) li.animate([{ transform: 'translateY(' + dy + 'px)' }, { transform: 'none' }], { duration: 240, easing: 'ease-out' });
    });
  }

  /** Brilho no próximo comando recomendado (fases guiadas). */
  function renderGuide() {
    const g = S.cfg.guide, hint = $('guide-hint');
    document.querySelectorAll('.cmd-btn.guide-next').forEach(b => b.classList.remove('guide-next'));
    if (!g || S.challenge) { hint.hidden = true; return; }
    const seq = PC.commands.get(), n = Math.min(seq.length, g.length);
    let off = false;
    for (let i = 0; i < n; i++) if ([].concat(g[i]).indexOf(seq[i].type) < 0) off = true;
    hint.hidden = false;
    if (off) { hint.textContent = '🤔 Você saiu do passo a passo — tudo bem! Para voltar ao caminho guiado, use DESFAZER ÚLTIMO COMANDO.'; return; }
    if (seq.length >= g.length) { hint.textContent = '✅ Sequência completa! Ajuste o que quiser e aperte EXECUTAR.'; return; }
    const next = [].concat(g[seq.length]);
    hint.textContent = next.length > 1 ? '👉 Próximo: escolha para onde chutar (brilho amarelo).' : '👉 Próximo: ' + D()[next[0]].label;
    next.forEach(t => { const b = document.querySelector('.cmd-btn[data-add="' + t + '"]'); if (b) b.classList.add('guide-next'); });
  }

  function renderSequence(snapUid, before) {
    const seq = PC.commands.get(), v = PC.logic.validate(seq, S.cfg);
    $('seq-list').innerHTML = seq.length ? seq.map(itemHtml).join('') : '<li class="seq-empty">Clique, arraste ou use as teclas <strong>1–9</strong> para montar sua jogada.</li>';
    $('seq-preview').textContent = seq.length ? 'Leitura: ' + seq.map(PC.logic.describe).join(' → ') : '';
    $('seq-status').textContent = (v.ok ? '✅ ' : '⚠️ ') + v.msg;
    $('seq-status').className = 'seq-status ' + (v.ok ? 'ok' : 'warn');
    $('btn-undo').disabled = $('btn-clear').disabled = !seq.length;
    if (!S.running) $('exec-progress').hidden = true;
    if (before) flip(before, snapUid);
    renderGuide();
    if (S.cfg && S.cfg.robust) renderMission();
    else updateHud();
  }

  function resetField() {
    const w = world();
    PC.player.reset(S.cfg.start);
    PC.ball.reset();
    PC.goalkeeper.reset(w.keeper.start);
    PC.defender.show(w.defender ? w.defender.zone : null);
    PC.field.setWind(w.wind);
    PC.field.setAim(null);
    $('stage').classList.remove('goal-flash');
    $('feedback').hidden = true;
    $('exec-progress').hidden = true;
    $('exec-caption').textContent = 'Monte sua jogada e aperte EXECUTAR.';
    S.afterRun = false;
  }

  /* ---------- Edição da sequência ---------- */
  /** Se a última tentativa já terminou, volta o campo ao início antes de qualquer edição. */
  function touch() { if (S.afterRun) resetField(); }

  function addBlock(type, index) {
    if (S.running) return;
    touch();
    const before = snapshot(), r = PC.commands.insert(type, index);
    if (r.status === 'max') { PC.nav.toast('Limite de ' + PC.commands.MAX + ' comandos atingido.'); return; }
    if (r.status === 'limit') { PC.audio.play('error'); PC.nav.toast('Limite de ' + S.cfg.maxBlocks + ' blocos nesta fase! Remova algum para encaixar este (FORÇA não conta).'); return; }
    if (r.status !== 'ok') return;
    PC.audio.play('click');
    renderSequence(r.item.uid, before);
    const li = document.querySelector('.seq-item[data-uid="' + r.item.uid + '"]');
    if (li && index == null) $('seq-list').scrollTop = $('seq-list').scrollHeight;
  }

  /* ---------- Controle da execução ---------- */
  function lock(on) {
    const g = $('screen-game');
    g.classList.toggle('is-running', on);
    g.querySelectorAll('button, select').forEach(el => { if (el.id !== 'btn-pause') el.disabled = on; });
    g.querySelectorAll('.cmd-btn').forEach(el => el.setAttribute('aria-disabled', String(on)));
    if (!on) $('btn-undo').disabled = $('btn-clear').disabled = !PC.commands.get().length;
  }

  function highlight(uid, cls) {
    const li = document.querySelector('.seq-item[data-uid="' + uid + '"]');
    if (!li) return;
    li.classList.remove('running', 'done', 'error');
    li.classList.add(cls);
    if (cls === 'running') {   // rola só a lista (não a página), para o campo continuar visível
      const list = $('seq-list');
      if (li.offsetTop < list.scrollTop || li.offsetTop + li.offsetHeight > list.scrollTop + list.clientHeight) list.scrollTop = li.offsetTop - list.clientHeight / 2;
    }
  }

  function caption(s) {
    const seq = PC.commands.get(), idx = seq.findIndex(i => i.uid === s.uid);
    if (idx < 0) return;
    const prog = $('exec-progress');
    prog.hidden = false;
    prog.textContent = 'Executando passo ' + (idx + 1) + ' de ' + seq.length;

    let t = 'Passo ' + (idx + 1) + ' de ' + seq.length + ': ' + PC.logic.describe(seq[idx]);
    if (s.tag) t += ' (vez ' + s.tag + ')';
    if (s.note) t += ' → ' + s.note;
    $('exec-caption').textContent = t;
  }

  function showFeedback(fb) {
    $('feedback').className = 'feedback fb-' + fb.type;
    $('fb-title').textContent = fb.title;
    $('fb-text').textContent = fb.text;
    $('feedback').hidden = false;
    $('fb-retry').focus();
  }

  async function execute() {
    if (S.running) return;
    const seq = PC.commands.get(), v = PC.logic.validate(seq, S.cfg);
    if (!v.ok) { PC.audio.play('error'); PC.nav.toast(v.msg); return; }
    resetField();
    const sim = PC.logic.simulate(seq, S.cfg, S.shots);
    S.running = true; S.tries++;
    lock(true); renderMission();
    $('exec-progress').hidden = false;
    $('exec-progress').textContent = 'Executando passo 1 de ' + seq.length;
    $('stage').scrollIntoView({ block: 'center', behavior: 'smooth' }); // no celular, mostra o campo
    const done = await PC.exec.run(sim, { highlight, caption });
    if (!done) return;                       // cancelada (reiniciar fase / voltar ao menu)
    S.running = false; S.afterRun = true;
    $('exec-progress').hidden = true;
    lock(false);
    if (sim.shot) S.shots++;
    renderMission();
    await outcome(sim, seq);
  }

  async function outcome(sim, seq) {
    const c = S.cfg, fb = PC.logic.feedback(sim, c), goal = !!sim.shot && sim.shot.result === 'gol';
    PC.storage.addStats(goal ? 1 : 0, 1);
    if (!goal) { S.failed++; showFeedback(fb); return; }
    $('exec-caption').textContent = 'GOOOL! 🎉';
    if (!(await PC.exec.wait(1900))) return;   // tempo para a comemoração
    const r = PC.score.compute(c, S.failed, sim, seq);
    if (c.isCup) {
      if (!r.robust && r.scenarioReport && r.scenarioReport.firstFailure) {
        const ff = r.scenarioReport.firstFailure;
        S.failed++;
        showFeedback({
          type: 'defesa',
          title: 'Eliminado no critério de desempate!',
          text: 'Você marcou neste chute, mas no mata-mata sua jogada precisa vencer todos os ' + r.scenarioReport.total + ' cenários da partida (' + r.scenarioReport.passedCount + '/' + r.scenarioReport.total + ' aprovados). Falhou no Cenário ' + ff.index + ' (' + ff.summary + ') porque ' + ff.reason + ' Ajuste com SE / SENÃO!'
        });
        return;
      }
      if (c.cupRound === c.cupTotal) PC.storage.addCupWin();
    } else if (S.challenge) {
      PC.storage.saveChallenge(c.id, r.points, r.stars, r.blocks);
    } else {
      PC.storage.saveLevelResult(c.id, r.points, r.stars, r.blocks);
    }
    const fresh = PC.achievements.check({ cfg: c, r, sim, seq, failed: S.failed, challenge: S.challenge });
    PC.score.render({ cfg: c, r, sim, fb, failed: S.failed, attempts: S.failed + 1, fresh, challenge: S.challenge });
    PC.audio.play('success');
    PC.nav.show('result');
    if (fresh.length) PC.nav.toast('🏅 Nova conquista: ' + fresh[0].name + (fresh.length > 1 ? ' (+' + (fresh.length - 1) + ')' : ''));
  }

  function restart() {
    PC.exec.abort();
    S.running = false; S.shots = 0; S.failed = 0; S.tries = 0; S.afterRun = false;
    PC.commands.setContext({ conds: S.cfg.conds, max: S.cfg.maxBlocks });
    PC.commands.load(S.cfg.preset || []);
    lock(false);
    renderMission(); renderPalette(); renderSequence(); resetField();
  }

  function start(id, challenge) {
    const L = PC.LEVELS[id - 1];
    if (!L) return;
    S.id = id; S.base = L; S.challenge = !!challenge && !!L.challenge; S.cfg = cfgFor(L, S.challenge);
    PC.currentLevel = id;
    restart();
    PC.nav.show('game');
  }

  function startCup(round) {
    const R = PC.CUP_ROUNDS[round - 1];
    if (!R) return;
    S.id = round; S.base = R; S.challenge = false; S.cfg = Object.assign({}, R);
    PC.currentLevel = 0;
    restart();
    PC.nav.show('game');
  }

  function leave(target) { PC.exec.abort(); S.running = false; lock(false); PC.nav.show(target); }
  function openPause() { PC.exec.pause(); PC.nav.openModal('modal-pause'); }

  /* ---------- Atalhos de teclado (M4) ---------- */
  function handleKeydown(e) {
    if (PC.nav.current() !== 'game') return;
    const openModal = document.querySelector('.modal:not([hidden])');
    // Esc fecha o modal de pausa (tratado também pelo navigation.js, mas garantimos alternância limpa)
    if (openModal) return;

    const tag = (e.target && e.target.tagName) || '';
    const isSelectOrInput = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';

    if (e.key === 'Escape') {
      e.preventDefault();
      PC.audio.play('click');
      openPause();
      return;
    }

    if (S.running) return;

    // Enter executa a sequência (exceto se o foco estiver num botão específico da paleta ou resumo)
    if (e.key === 'Enter' && !isSelectOrInput) {
      const active = document.activeElement;
      if (active && (active.hasAttribute('data-add') || active.tagName === 'SUMMARY' || active.id === 'btn-pause')) return;
      e.preventDefault();
      execute();
      return;
    }

    if (isSelectOrInput) return;

    // Teclas 1 a 9 adicionam os comandos da paleta
    if (/^[1-9]$/.test(e.key) && !e.ctrlKey && !e.metaKey && !e.altKey) {
      const cmds = visibleCommands();
      const idx = Number(e.key) - 1;
      if (idx < cmds.length) {
        e.preventDefault();
        addBlock(cmds[idx], null);
      }
      return;
    }

    // Backspace desfaz o último comando
    if (e.key === 'Backspace') {
      if (PC.commands.get().length) {
        e.preventDefault();
        touch();
        const b = snapshot();
        PC.commands.undo();
        PC.audio.play('click');
        renderSequence(null, b);
      }
      return;
    }

    // R reinicia a tentativa
    if ((e.key === 'r' || e.key === 'R') && !e.ctrlKey && !e.metaKey && !e.altKey) {
      e.preventDefault();
      resetField();
      renderSequence();
      PC.audio.play('click');
      PC.nav.toast('Tentativa reiniciada.');
    }
  }

  /* ---------- Eventos ---------- */
  function init() {
    PC.field.build($('stage'));
    PC.player.create(); PC.defender.create(); PC.ball.create(); PC.goalkeeper.create();

    const palette = $('cmd-palette');
    palette.addEventListener('click', e => { const b = e.target.closest('[data-add]'); if (b) addBlock(b.dataset.add, null); });
    palette.addEventListener('keydown', e => {
      const b = e.target.closest('[data-add]');
      if (b && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); addBlock(b.dataset.add, null); }
    });

    $('seq-list').addEventListener('click', e => {
      const b = e.target.closest('[data-act]'), li = e.target.closest('.seq-item');
      if (!b || !li || S.running) return;
      const id = Number(li.dataset.uid);
      touch();
      const before = snapshot();
      if (b.dataset.act === 'up') PC.commands.move(id, -1);
      else if (b.dataset.act === 'down') PC.commands.move(id, 1);
      else PC.commands.remove(id);
      PC.audio.play('click');
      renderSequence(b.dataset.act === 'del' ? null : id, before);
    });

    $('seq-list').addEventListener('change', e => {
      const sel = e.target.closest('select[data-field]'), li = e.target.closest('.seq-item');
      if (!sel || !li) return;
      touch();
      PC.commands.update(Number(li.dataset.uid), { [sel.dataset.field]: sel.dataset.field === 'times' ? Number(sel.value) : sel.value });
      renderSequence();
    });

    // Arrastar e soltar: paleta → lista (novo), lista → lista (reordenar), lista → paleta (remover)
    PC.dnd.init({
      palette, list: $('seq-list'), canDrag: () => !S.running,
      onInsert: (type, i) => addBlock(type, i),
      onMove: (uid, i) => { touch(); const before = snapshot(); PC.commands.moveTo(uid, i); PC.audio.play('click'); renderSequence(uid, before); },
      onRemove: uid => { touch(); const before = snapshot(); PC.commands.remove(uid); PC.audio.play('click'); renderSequence(null, before); }
    });

    $('btn-run').addEventListener('click', execute);
    $('btn-undo').addEventListener('click', () => { touch(); const b = snapshot(); PC.commands.undo(); PC.audio.play('click'); renderSequence(null, b); });
    $('btn-clear').addEventListener('click', () => { touch(); PC.commands.clear(); PC.audio.play('click'); renderSequence(); });
    $('btn-reset').addEventListener('click', () => { if (!S.running) { resetField(); renderSequence(); PC.audio.play('click'); } });
    $('fb-retry').addEventListener('click', () => { resetField(); renderSequence(); renderMission(); });

    $('btn-pause').addEventListener('click', openPause);
    $('pause-restart').addEventListener('click', () => { PC.nav.closeModal(); restart(); });
    $('pause-menu').addEventListener('click', () => { PC.nav.closeModal(); leave('phases'); });
    $('pause-tutorial').addEventListener('click', () => { S.keepPaused = true; PC.nav.closeModal(); PC.nav.show('tutorial'); });

    document.addEventListener('pc:modal-closed', e => { if (e.detail === 'modal-pause' && !S.keepPaused) PC.exec.resume(); });
    document.addEventListener('pc:screen', e => { if (e.detail === 'game' && S.keepPaused) { S.keepPaused = false; openPause(); } });
    document.addEventListener('keydown', handleKeydown);

    $('res-retry').addEventListener('click', () => S.cfg && S.cfg.isCup ? startCup(1) : start(S.id, S.challenge));
    $('res-next').addEventListener('click', () => S.cfg && S.cfg.isCup ? startCup(S.cfg.cupRound + 1) : start(S.id + 1));
    $('res-menu').addEventListener('click', () => PC.nav.show('phases'));
  }

  PC.game = { init, start, startCup };
})(window.PC);
