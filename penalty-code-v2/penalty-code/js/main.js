/* js/main.js — Ponto de entrada: inicializa os módulos e controla a tela inicial. */
(function (PC) {
  const $ = id => document.getElementById(id);

  function showGreeting(name) {
    $('home-greeting').textContent = name ? `Bem-vindo ao jogo, ${name}!` : '';
  }

  function refreshHome() {
    const input = $('player-name');
    if (document.activeElement !== input) input.value = PC.storage.get().player;
    showGreeting(PC.storage.get().player);
    const best = PC.storage.bestScore();
    $('home-best').hidden = best === 0;
    $('home-best-value').textContent = best;
  }

  function init() {
    PC.settings.init();
    PC.nav.init();
    PC.achievements.init();
    PC.phases.init();
    PC.game.init();
    PC.tutorial.init();

    $('player-name').addEventListener('input', e => showGreeting(e.target.value.trim()));
    $('home-form').addEventListener('submit', e => {
      e.preventDefault();
      PC.storage.setPlayer($('player-name').value.trim()); // vazio => "Jogador"
      PC.audio.play('click');
      PC.nav.show('phases');
    });

    document.addEventListener('pc:data-changed', refreshHome);
    refreshHome();
  }

  document.addEventListener('DOMContentLoaded', init);
})(window.PC);
