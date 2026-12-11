/* js/settings.js — Configurações (som, volume, animações, reinício) e efeitos sonoros temáticos de futebol via Web Audio API. */
(function (PC) {
  let ctx = null;

  function ensureCtx() {
    const s = PC.storage.get().settings;
    if (!s.sound || s.volume === 0) return null;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = ctx || new AC();
    if (ctx.state === 'suspended') ctx.resume();
    return { ctx, vol: s.volume / 100 };
  }

  /** Apito de árbitro (trinado realista de dois tons agudos modulados). */
  function playWhistle(ac, vol) {
    const now = ac.currentTime, dur = 0.42;
    const osc1 = ac.createOscillator(), osc2 = ac.createOscillator();
    const lfo = ac.createOscillator(), lfoGain = ac.createGain();
    const gain = ac.createGain();

    osc1.type = 'sine';
    osc2.type = 'triangle';
    osc1.frequency.setValueAtTime(2750, now);
    osc1.frequency.exponentialRampToValueAtTime(2920, now + 0.08);
    osc1.frequency.setValueAtTime(2860, now + dur);

    osc2.frequency.setValueAtTime(2980, now);
    osc2.frequency.exponentialRampToValueAtTime(3140, now + 0.08);

    // Modulação de "ervilha" do apito (~38 Hz)
    lfo.type = 'sine';
    lfo.frequency.value = 38;
    lfoGain.gain.value = 95;
    lfo.connect(lfoGain);
    lfoGain.connect(osc1.frequency);
    lfoGain.connect(osc2.frequency);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(vol * 0.22, now + 0.025);
    gain.gain.setValueAtTime(vol * 0.20, now + dur - 0.06);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    osc1.connect(gain);
    osc2.connect(gain);
    gain.connect(ac.destination);

    lfo.start(now); osc1.start(now); osc2.start(now);
    lfo.stop(now + dur); osc1.stop(now + dur); osc2.stop(now + dur);
  }

  /** Comemoração de GOOOL! (rugido de torcida filtrado + fanfarra triunfal de estádio). */
  function playGoal(ac, vol) {
    const now = ac.currentTime, crowdDur = 1.45;
    // 1) Ruído branco filtrado simulando torcida vibrando no estádio
    const bufSize = Math.floor(ac.sampleRate * crowdDur);
    const buffer = ac.createBuffer(1, bufSize, ac.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufSize; i++) data[i] = (Math.random() * 2 - 1);

    const noise = ac.createBufferSource();
    noise.buffer = buffer;
    const filter = ac.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(650, now);
    filter.frequency.linearRampToValueAtTime(1150, now + 0.35);
    filter.frequency.linearRampToValueAtTime(800, now + crowdDur);
    filter.Q.value = 1.1;

    const crowdGain = ac.createGain();
    crowdGain.gain.setValueAtTime(0.001, now);
    crowdGain.gain.linearRampToValueAtTime(vol * 0.32, now + 0.14);
    crowdGain.gain.setValueAtTime(vol * 0.28, now + 0.85);
    crowdGain.gain.exponentialRampToValueAtTime(0.0001, now + crowdDur);

    noise.connect(filter).connect(crowdGain).connect(ac.destination);
    noise.start(now);
    noise.stop(now + crowdDur);

    // 2) Fanfarra melódica de gol (Dó - Mi - Sol - Dó5 com brilho)
    const notes = [[523.25, 0.11], [659.25, 0.11], [783.99, 0.12], [1046.5, 0.45]];
    let t = now + 0.04;
    notes.forEach(([freq, dur]) => {
      const osc = ac.createOscillator(), g = ac.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(vol * 0.26, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      osc.connect(g).connect(ac.destination);
      osc.start(t);
      osc.stop(t + dur);
      t += dur * 0.88;
    });
  }

  /** Som distinto de chute para fora / trave ("uhhh" descendente + toque metálico). */
  function playMiss(ac, vol) {
    const now = ac.currentTime;
    // Toque metálico agudo breve (trave) + queda grave
    const ping = ac.createOscillator(), pg = ac.createGain();
    ping.type = 'sine';
    ping.frequency.setValueAtTime(920, now);
    ping.frequency.exponentialRampToValueAtTime(410, now + 0.16);
    pg.gain.setValueAtTime(vol * 0.22, now);
    pg.gain.exponentialRampToValueAtTime(0.0001, now + 0.17);
    ping.connect(pg).connect(ac.destination);
    ping.start(now);
    ping.stop(now + 0.17);

    const low = ac.createOscillator(), lg = ac.createGain();
    low.type = 'sawtooth';
    low.frequency.setValueAtTime(240, now + 0.08);
    low.frequency.exponentialRampToValueAtTime(115, now + 0.44);
    lg.gain.setValueAtTime(vol * 0.18, now + 0.08);
    lg.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);
    low.connect(lg).connect(ac.destination);
    low.start(now + 0.08);
    low.stop(now + 0.45);
  }

  /** Chute seco na bola (impacto grave + impulso). */
  function playKick(ac, vol) {
    const now = ac.currentTime;
    const osc = ac.createOscillator(), g = ac.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(190, now);
    osc.frequency.exponentialRampToValueAtTime(52, now + 0.15);
    g.gain.setValueAtTime(vol * 0.35, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
    osc.connect(g).connect(ac.destination);
    osc.start(now);
    osc.stop(now + 0.16);
  }

  const SOUNDS = { // [frequência, duração, tipo]
    click: [[520, 0.07, 'triangle']],
    step: [[310, 0.05, 'triangle']],
    success: [[660, 0.1, 'triangle'], [880, 0.14, 'triangle'], [1174.66, 0.22, 'triangle']],
    save: [[260, 0.12, 'square'], [185, 0.22, 'sawtooth']],
    error: [[210, 0.14, 'sawtooth'], [155, 0.22, 'sawtooth']]
  };

  function play(name) {
    const env = ensureCtx();
    if (!env) return;
    const { ctx: ac, vol } = env;

    if (name === 'whistle') { playWhistle(ac, vol); return; }
    if (name === 'goal') { playGoal(ac, vol); return; }
    if (name === 'miss') { playMiss(ac, vol); return; }
    if (name === 'kick') { playKick(ac, vol); return; }

    let t = ac.currentTime;
    (SOUNDS[name] || SOUNDS.click).forEach(([freq, dur, type]) => {
      const osc = ac.createOscillator(), gain = ac.createGain();
      osc.type = type || 'triangle';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(vol * 0.24, t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      osc.connect(gain).connect(ac.destination);
      osc.start(t);
      osc.stop(t + dur);
      t += dur * 0.9;
    });
  }

  function apply() {
    document.body.classList.toggle('no-anim', !PC.storage.get().settings.animations);
  }

  /** Atualiza os controles do modal com os valores salvos. */
  function syncControls() {
    const s = PC.storage.get().settings;
    document.getElementById('set-sound').checked = s.sound;
    document.getElementById('set-volume').value = s.volume;
    document.getElementById('set-volume').disabled = !s.sound;
    document.getElementById('set-volume-out').textContent = s.volume + '%';
    document.getElementById('set-anim').checked = s.animations;
  }

  function init() {
    const s = () => PC.storage.get().settings;
    const $ = id => document.getElementById(id);

    $('set-sound').addEventListener('change', e => { s().sound = e.target.checked; PC.storage.save(); play('click'); });
    $('set-volume').addEventListener('input', e => { s().volume = Number(e.target.value); $('set-volume-out').textContent = e.target.value + '%'; });
    $('set-volume').addEventListener('change', () => { PC.storage.save(); play('click'); });
    $('set-anim').addEventListener('change', e => { s().animations = e.target.checked; PC.storage.save(); });

    $('reset-ask').addEventListener('click', () => { $('reset-confirm').hidden = false; $('reset-ask').hidden = true; });
    $('reset-no').addEventListener('click', () => { $('reset-confirm').hidden = true; $('reset-ask').hidden = false; });
    $('reset-yes').addEventListener('click', () => {
      PC.storage.reset();
      $('reset-confirm').hidden = true;
      $('reset-ask').hidden = false;
      PC.nav.closeModal();
      PC.nav.show('home');
      PC.nav.toast('Progresso reiniciado.');
    });

    document.addEventListener('pc:data-changed', () => { apply(); syncControls(); });
    apply();
    syncControls();
  }

  PC.audio = { play };
  PC.settings = { init, apply, syncControls };
})(window.PC);
