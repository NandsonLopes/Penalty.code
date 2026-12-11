/* js/gameLogic.js — Regras PURAS: simula a sequência (posição e direção do jogador), resolve o chute
   (goleiro, zagueiro, vento, força) e gera o feedback educativo. Não mexe na tela. */
(function (PC) {
  const VEC = { N: [0, -1], E: [1, 0], S: [0, 1], W: [-1, 0] };
  const TURN = { girar_esq: { N: 'W', W: 'S', S: 'E', E: 'N' }, girar_dir: { N: 'E', E: 'S', S: 'W', W: 'N' } };
  const GRID = { minX: -2, maxX: 2, minY: -1, maxY: 5 };
  const BALL = { x: 0, y: 0 }, KICK = { x: 0, y: 1 };   // casa de chute: logo atrás da bola, olhando para N (o gol)
  const CELLS = { avancar: 2, passo: 1 };
  const DIR = { chutar_esq: 'esquerda', chutar_cen: 'centro', chutar_dir: 'direita' };
  const FORCE = { forca_fraca: 'fraca', forca_media: 'media', forca_forte: 'forte' };
  const ZONES = ['esquerda', 'centro', 'direita'];
  const ZP = { esquerda: 'à esquerda', centro: 'no centro', direita: 'à direita' };

  const ERR = {
    bola: 'Você esbarrou na bola! Pare antes dela: use menos passos ou confira para onde o jogador está virado.',
    borda: 'Você tentou sair do campo de movimento. Lembre-se: andar vai sempre para a FRENTE de onde o jogador está olhando.',
    longe: 'Você tentou finalizar fora da casa de chute (a casa dourada, logo atrás da bola). Chegue lá antes de finalizar: a ordem das instruções é importante!',
    virado: 'Você chegou na casa certa, mas não está olhando para o gol! Use GIRAR para virar para o gol antes de FINALIZAR.',
    semdirecao: 'Você finalizou sem escolher a direção. Escolha CHUTAR À ESQUERDA, NO CENTRO ou À DIREITA antes de FINALIZAR.',
    semfinalizar: 'Sua sequência terminou e ninguém chutou! Falta o comando FINALIZAR no final.'
  };

  /** Expande REPETIR em operações individuais. */
  function flatten(seq) {
    const ops = [];
    seq.forEach(it => {
      if (it.type === 'repetir') for (let k = 1; k <= it.times; k++) ops.push({ type: it.inner, uid: it.uid, item: it, tag: k + '/' + it.times });
      else ops.push({ type: it.type, uid: it.uid, item: it });
    });
    return ops;
  }

  /** Sensor do SE / SENÃO: lê o cenário (goleiro, zagueiro ou vento). */
  function sense(cond, w) {
    const p = String(cond).split(':'), what = p[0], val = p[1];
    if (what === 'goleiro') return w.keeper.start === val;
    if (what === 'zagueiro') return !!w.defender && w.defender.zone === val;
    if (what === 'vento') return w.wind === val;
    return false;
  }

  /** Regras do chute (determinísticas): vento → força forte → zagueiro → goleiro. */
  function resolve(aim, force, world, level) {
    const k = world.keeper, d = world.defender, w = world.wind;
    let zone = aim, result = 'gol', reason = null, outSide = null, windShift = false;
    if (w && force !== 'forte') {                       // vento empurra chutes fracos e médios 1 zona
      windShift = true;
      const idx = ZONES.indexOf(aim) + (w === 'direita' ? 1 : -1);
      if (idx < 0 || idx > 2) { result = 'fora'; reason = 'vento'; outSide = w; zone = null; }
      else zone = ZONES[idx];
    }
    if (result !== 'fora') {
      if (level.difficulty >= 3 && force === 'forte' && zone !== 'centro') { result = 'fora'; reason = 'forte'; outSide = zone; }
      else if (d && d.zone === zone) { result = 'bloqueio'; reason = 'zagueiro'; }
      else if (k.dive === zone) { result = 'defesa'; reason = 'mesmo'; }
      else if (force === 'fraca' && (k.dive === 'centro' || zone === 'centro')) { result = 'defesa'; reason = 'fraco'; }
    }
    return { aim, zone, force, result, reason, windShift, wind: w, outSide, keeper: k, defender: d };
  }

  /** Executa a sequência "no papel": devolve passos para animar, o erro (se houver) e o chute. */
  function simulate(seq, level, shotIndex) {
    const world = level.world(shotIndex);
    const st = { x: level.start.x, y: level.start.y, dir: level.start.dir, aim: null, force: null };
    const steps = [], ops = flatten(seq);
    let error = null, shot = null, ignored = 0;
    const fail = (code, uid) => { error = { code, uid }; steps.push({ kind: 'blocked', uid }); };

    for (let i = 0; i < ops.length && !error && !shot; i++) {
      const { type: t, uid, item, tag } = ops[i];
      if (CELLS[t]) {                                    // ANDAR: sempre para a frente da direção atual
        let moved = 0, hit = null;
        for (let k = 0; k < CELLS[t]; k++) {
          const nx = st.x + VEC[st.dir][0], ny = st.y + VEC[st.dir][1];
          if (nx === BALL.x && ny === BALL.y) { hit = 'bola'; break; }
          if (nx < GRID.minX || nx > GRID.maxX || ny < GRID.minY || ny > GRID.maxY) { hit = 'borda'; break; }
          st.x = nx; st.y = ny; moved++;
        }
        if (moved) steps.push({ kind: 'move', uid, x: st.x, y: st.y, tag });
        if (hit) fail(hit, uid);
      } else if (TURN[t]) {                              // GIRAR: muda só a direção, não a posição
        st.dir = TURN[t][st.dir];
        steps.push({ kind: 'turn', uid, dir: st.dir, delta: t === 'girar_esq' ? -90 : 90, tag });
      } else if (DIR[t]) {
        st.aim = DIR[t];
        steps.push({ kind: 'set', uid, what: 'dir', value: st.aim, tag });
      } else if (t === 'se') {
        const yes = sense(item.cond, world);
        st.aim = DIR[yes ? item.yes : item.no];
        steps.push({ kind: 'set', uid, what: 'dir', value: st.aim, note: yes ? 'ENTÃO' : 'SENÃO' });
      } else if (FORCE[t]) {
        st.force = FORCE[t];
        steps.push({ kind: 'set', uid, what: 'force', value: st.force });
      } else if (t === 'finalizar') {
        if (st.x !== KICK.x || st.y !== KICK.y) fail('longe', uid);
        else if (st.dir !== 'N') fail('virado', uid);
        else if (!st.aim) fail('semdirecao', uid);
        else {
          shot = resolve(st.aim, st.force || 'media', world, level);
          steps.push({ kind: 'kick', uid });
          ignored = ops.length - i - 1;
        }
      }
    }
    if (!error && !shot) error = { code: 'semfinalizar', uid: null };

    return {
      steps, error, shot, ignored, world, keeper: world.keeper,
      cmds: PC.commands.count(seq),
      usedRepeat: seq.some(i => i.type === 'repetir'),
      usedIf: seq.some(i => i.type === 'se'),
      usedTurn: seq.some(i => TURN[i.type] || (i.type === 'repetir' && TURN[i.inner]))
    };
  }

  function describeWorld(w) {
    const parts = ['goleiro ' + ZP[w.keeper.start]];
    if (w.defender) parts.push('zagueiro ' + ZP[w.defender.zone]);
    if (w.wind) parts.push('vento p/ ' + w.wind);
    return parts.join(', ');
  }

  function failureReasonText(sim) {
    if (sim.error) return ERR[sim.error.code];
    const s = sim.shot;
    if (!s) return 'não houve finalização.';
    if (s.result === 'defesa') {
      return s.reason === 'fraco'
        ? 'o chute fraco foi lento e o goleiro defendeu.'
        : 'você chutou ' + ZP[s.zone] + ' e o goleiro pulou justamente para esse lado.';
    }
    if (s.result === 'bloqueio') return 'o chute foi bloqueado pelo zagueiro na zona ' + s.zone + '.';
    if (s.result === 'fora') return s.reason === 'vento' ? 'o vento empurrou a bola para fora.' : 'o chute forte saiu pela linha de fundo.';
    return 'não resultou em gol.';
  }

  /** Avalia todos os cenários da fase e detalha onde a jogada passou ou falhou. */
  function evaluateScenarios(seq, level) {
    const total = level.scenarios || 1;
    const results = [];
    for (let i = 0; i < total; i++) {
      const sim = simulate(seq, level, i);
      const passed = !!(sim.shot && sim.shot.result === 'gol');
      results.push({
        index: i + 1,
        passed,
        world: sim.world,
        summary: describeWorld(sim.world),
        reason: passed ? 'GOOOL!' : failureReasonText(sim)
      });
    }
    const passedCount = results.filter(r => r.passed).length;
    const firstFailure = results.find(r => !r.passed) || null;
    return {
      allPassed: passedCount === total,
      passedCount,
      total,
      results,
      firstFailure
    };
  }

  /** A jogada funciona em TODOS os cenários da fase? (3ª estrela nas fases com "robust"). */
  function robust(seq, level) {
    return evaluateScenarios(seq, level).allPassed;
  }

  /** Validação ANTES de executar. */
  function validate(seq, level) {
    if (!seq.length) return { ok: false, msg: 'Adicione comandos à sua jogada para começar.' };
    const has = t => seq.some(i => i.type === t);
    for (const n of level.needs || []) {
      if (!has(n)) return { ok: false, msg: 'Nesta fase você precisa usar o bloco ' + (n === 'se' ? 'SE / SENÃO.' : 'REPETIR.') };
    }
    const blocks = PC.commands.count(seq);
    if (level.maxBlocks && blocks > level.maxBlocks) return { ok: false, msg: 'Você usou ' + blocks + ' blocos, mas o limite desta fase é ' + level.maxBlocks + '. Remova algum.' };
    if (!has('finalizar')) return { ok: false, msg: 'Falta o comando FINALIZAR para chutar a bola.' };
    if (!seq.some(i => DIR[i.type] || i.type === 'se')) return { ok: false, msg: 'Falta escolher a direção do chute.' };
    return { ok: true, msg: 'Tudo pronto! Aperte EXECUTAR.' };
  }

  function describe(it) {
    const D = PC.commands.DEFS;
    if (it.type === 'repetir') return 'REPETIR ' + it.times + 'x ' + D[it.inner].label;
    if (it.type === 'se') return 'SE ' + PC.commands.COND_LABEL[it.cond] + ': ' + D[it.yes].label + ', SENÃO ' + D[it.no].label;
    return D[it.type].label;
  }

  /** Mensagem educativa: explica POR QUE deu certo ou errado. */
  function feedback(sim, level) {
    if (sim.error) {
      const pre = level.id === 5 && !level.isChallenge ? 'Ops! Sua sequência possui comandos em uma ordem incorreta. Tente reorganizá-los. ' : '';
      return { type: 'erro', title: 'Ops! Algo deu errado na sequência', text: pre + ERR[sim.error.code] };
    }
    const s = sim.shot, k = s.keeper;
    const kTxt = k.dive === 'centro' ? 'O goleiro ficou no centro'
      : k.start !== k.dive ? 'O goleiro estava à ' + k.start + ' mas pulou para a ' + k.dive
      : 'O goleiro pulou para a ' + k.dive;
    const wind = s.windShift ? ' O vento empurrou a bola ' + (s.zone ? ZP[s.zone] : 'para fora') + '.' : '';
    const note = sim.ignored > 0 ? ' (Os comandos depois de FINALIZAR foram ignorados.)' : '';

    if (s.result === 'gol') {
      let praise = '';
      if (level.id === 2 && sim.usedTurn) praise += ' Você usou GIRAR para virar e DAR UM PASSO para andar: virar e andar são instruções diferentes!';
      if (sim.usedIf) praise += ' Boa escolha! Você utilizou uma condição para tomar uma decisão.';
      if (sim.usedRepeat) praise += ' Excelente! Você utilizou um comando de repetição para evitar instruções desnecessárias.';
      return { type: 'gol', title: 'GOOOL!', text: kTxt + ' e você mirou ' + ZP[s.aim] + '.' + wind + praise + note };
    }
    if (s.result === 'fora') {
      return { type: 'fora', title: 'Chutou para fora!', text: (s.reason === 'vento'
        ? 'O vento levou a bola para fora! Chutes fracos e médios nos cantos são empurrados pelo vento: mire mais para o lado contrário.'
        : 'Força FORTE nos cantos é difícil de controlar nas fases difíceis: a bola passou ao lado da trave. Tente FORÇA MÉDIA.') + note };
    }
    if (s.result === 'bloqueio') {
      return { type: 'defesa', title: 'Bloqueado pelo zagueiro!', text: 'O zagueiro estava na zona ' + s.zone + ' e bloqueou o chute.' + wind + ' Use SE / SENÃO ou outra zona para driblar a marcação.' + note };
    }
    const why = s.reason === 'mesmo'
      ? (k.dive === 'centro' ? 'O goleiro estava no centro e sua bola foi no meio do gol. Mire em um canto!'
        : kTxt + ' e sua bola foi ' + ZP[s.zone] + ': ele estava no lugar da bola. Observe o goleiro e escolha o outro lado!')
      : 'Chute FRACO demais: a bola foi lenta e o goleiro teve tempo de alcançá-la. Use FORÇA MÉDIA.';
    return { type: 'defesa', title: 'Defendeu!', text: why + wind + note };
  }

  PC.logic = { simulate, robust, evaluateScenarios, validate, describe, feedback, resolve, GRID, BALL, KICK, ZP };
})(window.PC);
