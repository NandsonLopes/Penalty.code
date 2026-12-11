/* js/execution.js — Executa a simulação passo a passo com animação, pausa e cancelamento. */
(function (PC) {
  let paused = false, token = 0;
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const factor = () => (PC.storage.get().settings.animations ? 1 : 0.35);

  /** Espera ms (de tempo "não pausado"). Devolve false se a execução foi cancelada. */
  async function wait(ms) {
    const my = token;
    let left = ms * factor(), last = performance.now();
    while (left > 0 && my === token) {
      await sleep(Math.min(40, left));
      const now = performance.now();
      if (!paused) left -= now - last;
      last = now;
    }
    return my === token;
  }

  const anims = () => { const s = document.getElementById('stage'); return s && s.getAnimations ? s.getAnimations({ subtree: true }) : []; };
  function pause() { paused = true; anims().forEach(a => a.pause()); }
  function resume() { paused = false; anims().forEach(a => { if (a.playState === 'paused') a.play(); }); }
  function abort() { token++; resume(); }

  async function kick(shot) {
    const F = PC.field, ms = { fraca: 1100, media: 750, forte: 450 }[shot.force];
    PC.player.kick();
    await wait(260);
    PC.audio.play('kick');
    PC.fx.grass(F.SPOT.x, F.SPOT.y);

    let target;
    if (shot.result === 'fora') target = { x: shot.outSide === 'esquerda' ? 16 : 84, y: 10 };
    else if (shot.result === 'bloqueio') target = { x: F.DEF_X[shot.zone], y: F.DEF_Y + 4 };
    else if (shot.result === 'defesa') target = { x: F.ZONE_X[shot.keeper.dive], y: F.KEEPER_Y - 1 };
    else target = { x: F.ZONE_X[shot.zone], y: 11.5 };
    // Com vento, a bola sai na direção mirada e é desviada no meio do caminho.
    const legs = shot.windShift
      ? [{ x: F.ZONE_X[shot.aim], y: 42, ms: ms * 0.45 }, { x: target.x, y: target.y, ms: ms * 0.55 }]
      : [{ x: target.x, y: target.y, ms }];
    const flight = (async () => { for (const l of legs) await PC.ball.fly(l, l.ms); })();
    const dive = (async () => { await wait(150); await PC.goalkeeper.dive(shot.keeper.dive, Math.min(ms, 650)); })();
    await Promise.all([flight, dive]);

    const hard = shot.force === 'forte' || (shot.force === 'media' && shot.zone && shot.zone !== 'centro');
    if (shot.result === 'defesa' || shot.result === 'bloqueio') {
      PC.audio.play('save');
      if (shot.result === 'bloqueio' || hard) PC.fx.shake(shot.result === 'bloqueio' ? 4 : 5);   // tremor sutil nas defesas difíceis
      await PC.ball.fly({ x: target.x + (shot.zone === 'esquerda' ? -8 : shot.zone === 'direita' ? 8 : 0), y: 38 }, 350);
    } else if (shot.result === 'gol') {
      PC.audio.play('goal');
      F.celebrate();
      PC.player.celebrate();
      const p = PC.player.pos();
      PC.fx.burst(target.x, 14, 26);
      PC.fx.burst(p.x, p.y, 16);
    } else PC.audio.play('miss');
  }

  /** Anima todos os passos. hooks: { highlight(uid, classe), caption(passo) }. Devolve false se cancelado. */
  async function run(sim, hooks) {
    const my = ++token;
    paused = false;
    PC.audio.play('whistle');
    for (let i = 0; i < sim.steps.length; i++) {
      const s = sim.steps[i];
      if (my !== token) return false;
      hooks.highlight(s.uid, 'running');
      hooks.caption(s);
      if (s.kind === 'move') { PC.audio.play('step'); await PC.player.moveTo(s.x, s.y, 550); }
      else if (s.kind === 'turn') { PC.audio.play('step'); await PC.player.turn(s.delta, 380); }
      else if (s.kind === 'blocked') { PC.audio.play('error'); PC.fx.shake(2); await PC.player.shake(); }
      else if (s.kind === 'set') { if (s.what === 'dir') PC.field.setAim(s.value); await wait(500); }
      else if (s.kind === 'kick') await kick(sim.shot);
      if (my !== token) return false;
      const isErr = sim.error && sim.error.uid === s.uid && i === sim.steps.length - 1;
      hooks.highlight(s.uid, isErr ? 'error' : 'done');
      await wait(180);
    }
    return my === token;
  }

  PC.exec = { run, wait, pause, resume, abort, factor };
})(window.PC);
