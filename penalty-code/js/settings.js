/* js/settings.js — Configurações (som, volume, animações, reinício) e efeitos sonoros via Web Audio. */
(function (PC) {
  let ctx = null;
  const SOUNDS = { // [frequência, duração, tipo]
    click: [[520, 0.07]], step: [[300, 0.05]], kick: [[140, 0.12, 'square']],
    success: [[660, 0.1], [880, 0.14]], goal: [[523, 0.12], [659, 0.12], [784, 0.12], [1046, 0.3]],
    save: [[220, 0.15], [170, 0.2]], error: [[200, 0.2]]
  };

  function play(name) {
    const s = PC.storage.get().settings;
    if (!s.sound || s.volume === 0) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = ctx || new AC();
    if (ctx.state === 'suspended') ctx.resume();
    let t = ctx.currentTime;
    (SOUNDS[name] || SOUNDS.click).forEach(([freq, dur, type]) => {
      const osc = ctx.createOscillator(), gain = ctx.createGain();
      osc.type = type || 'triangle';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime((s.volume / 100) * 0.25, t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      osc.connect(gain).connect(ctx.destination);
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
