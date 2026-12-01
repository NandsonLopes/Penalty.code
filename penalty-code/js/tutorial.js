/* js/tutorial.js — Tutorial interativo de 6 etapas (com mini-demonstrações clicáveis). */
(function (PC) {
  const $ = id => document.getElementById(id);
  const D = () => PC.commands.DEFS;
  const chip = id => '<span class="t-chip"><span aria-hidden="true">' + D()[id].icon + '</span> ' + D()[id].label + '</span>';
  const cmd = id => '<div class="t-cmd">' + chip(id) + '<small>' + D()[id].desc + '</small></div>';
  const ARROW = { N: '⬆️', E: '➡️', S: '⬇️', W: '⬅️' };
  const LEFT = { N: 'W', W: 'S', S: 'E', E: 'N' }, RIGHT = { N: 'E', E: 'S', S: 'W', W: 'N' }, VEC = { N: [0, -1], E: [1, 0], S: [0, 1], W: [-1, 0] };
  let i = 0, demo = [], fix = [], mini = null, fromGame = false;

  const STEPS = [
    { title: '⚽ Conhecendo o Penalty Code', html: () =>
      '<div class="t-field" aria-hidden="true"><span class="t-player">🏃</span><span class="t-ball">⚽</span><span class="t-goal">🥅</span></div>' +
      '<p>Seu objetivo é <strong>montar uma sequência de comandos</strong> para o jogador cobrar um pênalti.</p>' +
      '<p>Você não controla o jogador com o teclado: <strong>quem joga é a sua sequência</strong>! Isso é programar: dar instruções na ordem certa para o computador executar.</p>' },

    { title: '🧩 Conhecendo os comandos', html: () =>
      '<h4>Movimentação</h4><div class="t-grid">' + ['avancar', 'passo', 'girar_esq', 'girar_dir'].map(cmd).join('') + '</div>' +
      '<p class="t-note"><strong>Virar e andar são coisas diferentes!</strong> GIRAR só muda para onde o jogador olha; ele só anda se você usar AVANÇAR ou DAR UM PASSO. Experimente:</p>' +
      '<div class="t-mini"><div class="t-mgrid" id="t-mgrid" aria-label="Mini campo"></div>' +
      '<div class="t-mctl"><button type="button" class="btn btn-secondary" data-mini="girar_esq">↩️ GIRAR À ESQUERDA</button><button type="button" class="btn btn-secondary" data-mini="girar_dir">↪️ GIRAR À DIREITA</button>' +
      '<button type="button" class="btn btn-secondary" data-mini="passo">👟 DAR UM PASSO</button><button type="button" class="btn btn-secondary" data-mini="reset">↺ RECOMEÇAR</button></div>' +
      '<p class="t-note" id="t-mmsg" aria-live="polite"></p></div>' +
      '<h4>Finalização</h4><div class="t-grid">' + ['chutar_esq', 'chutar_cen', 'chutar_dir', 'forca_fraca', 'forca_media', 'forca_forte', 'finalizar'].map(cmd).join('') + '</div>' +
      '<p class="t-note">Direção = <strong>para onde</strong> chutar; força = <strong>quão rápido</strong>. Mais tarde você ganha REPETIR e SE / SENÃO.</p>',
      bind() {
        mini = { x: 2, y: 1, dir: 'N', steps: 0 }; paintMini();
        document.querySelectorAll('[data-mini]').forEach(b => b.addEventListener('click', () => {
          const a = b.dataset.mini, m = mini;
          if (a === 'reset') mini = { x: 2, y: 1, dir: 'N', steps: 0 };
          else if (a === 'girar_esq') m.dir = LEFT[m.dir];
          else if (a === 'girar_dir') m.dir = RIGHT[m.dir];
          else { const nx = m.x + VEC[m.dir][0], ny = m.y + VEC[m.dir][1]; if (nx >= 0 && nx < 5 && ny >= 0 && ny < 3) { m.x = nx; m.y = ny; m.steps++; } }
          PC.audio.play('click'); paintMini(a);
        })); } },

    { title: '📋 Montando uma sequência', html: () =>
      '<p>Clique nos comandos para adicioná-los à sua jogada. No jogo você também pode <strong>arrastar e soltar</strong> os blocos para encaixar e reordenar. <strong>Experimente:</strong></p>' +
      '<div class="t-palette">' + ['passo', 'chutar_esq', 'forca_forte', 'finalizar'].map(id => '<button type="button" class="t-btn" data-demo="' + id + '">' + chip(id) + '</button>').join('') + '</div>' +
      '<ol class="t-list" id="t-demo-list"></ol><p id="t-demo-msg" class="t-note" aria-live="polite"></p>' +
      '<button type="button" class="btn btn-secondary" id="t-demo-clear">🧹 LIMPAR</button>' +
      '<p class="t-note">A <strong>ordem</strong> importa: primeiro você chega à bola, depois escolhe a direção, e só no fim finaliza.</p>',
      bind() { demo = []; paintDemo();
        document.querySelectorAll('[data-demo]').forEach(b => b.addEventListener('click', () => { if (demo.length < 6) demo.push(b.dataset.demo); PC.audio.play('click'); paintDemo(); }));
        $('t-demo-clear').addEventListener('click', () => { demo = []; paintDemo(); }); } },

    { title: '▶️ Executando a cobrança', html: () =>
      '<p>Com a sequência pronta, aperte <span class="t-fake-btn">▶ EXECUTAR</span> e assista à cobrança:</p>' +
      '<ol class="t-steps"><li>O jogo confere se a sequência tem o necessário.</li><li>O jogador gira e anda, comando por comando.</li><li>Ele chuta e a bola voa conforme direção e força.</li><li>O goleiro reage.</li><li>Você vê o resultado e a pontuação.</li></ol>' +
      '<p class="t-note">Durante a execução, o comando atual fica destacado e a edição é bloqueada. Você pode pausar a qualquer momento.</p>' +
      '<p class="t-note">⛳ <strong>Estilo golfe:</strong> existe um número ideal de blocos (o "par"). Quanto menos blocos você usar, mais estrelas ganha!</p>' },

    { title: '🏁 Entendendo os resultados', html: () =>
      '<div class="t-results">' +
      '<div class="t-res ok"><span>⚽🥅</span><strong>GOL</strong><small>A bola entrou! Você vence a fase.</small></div>' +
      '<div class="t-res"><span>🧤</span><strong>DEFESA</strong><small>O goleiro (ou o zagueiro) alcançou a bola. Observe para onde ele vai.</small></div>' +
      '<div class="t-res"><span>💨</span><strong>PARA FORA</strong><small>A bola passou ao lado. Força forte demais em fases difíceis, ou vento, podem errar o gol.</small></div>' +
      '<div class="t-res bad"><span>⚠️</span><strong>ERRO NA SEQUÊNCIA</strong><small>Comandos fora de ordem ou faltando. O jogo explica o motivo.</small></div></div>' },

    { title: '🔧 Aprendendo com os erros', html: () =>
      '<p>Errar faz parte! Programadores chamam de <strong>depuração</strong> o ato de encontrar e corrigir erros. Esta jogada está com a ordem errada. Use ▲ ▼ para arrumar:</p>' +
      '<ol class="t-list" id="t-fix-list"></ol><p id="t-fix-msg" class="t-note" aria-live="polite"></p>',
      bind() { fix = ['finalizar', 'passo', 'chutar_esq']; paintFix(); } }
  ];

  function paintMini(action) {
    const m = mini;
    let h = '';
    for (let y = 0; y < 3; y++) for (let x = 0; x < 5; x++) h += '<div class="t-cell' + (x === m.x && y === m.y ? ' me' : '') + '">' + (x === m.x && y === m.y ? ARROW[m.dir] : '') + '</div>';
    $('t-mgrid').innerHTML = h;
    $('t-mmsg').textContent = action === 'girar_esq' || action === 'girar_dir' ? '✅ Ele só virou — continua na mesma casa! Girar não anda.'
      : action === 'passo' ? '👟 Andou 1 casa para a FRENTE de onde olha.' : 'Gire e ande: o personagem só se move quando você manda andar.';
  }

  function paintDemo() {
    $('t-demo-list').innerHTML = demo.map((id, k) => '<li><span class="seq-num">' + (k + 1) + '</span> ' + chip(id) + '</li>').join('') || '<li class="seq-empty">Sua sequência aparece aqui.</li>';
    const ok = demo.includes('passo') && demo.includes('finalizar') && demo.lastIndexOf('finalizar') === demo.length - 1;
    $('t-demo-msg').textContent = !demo.length ? '' : ok ? '✅ Boa! Anda até a bola e finaliza por último.' : '⚠️ Dica: comece por DAR UM PASSO e deixe FINALIZAR por último.';
  }

  function paintFix() {
    $('t-fix-list').innerHTML = fix.map((id, k) => '<li><span class="seq-num">' + (k + 1) + '</span> ' + chip(id) +
      '<span class="t-ud"><button type="button" class="t-btn" data-fix="' + k + ':-1" aria-label="Subir">▲</button><button type="button" class="t-btn" data-fix="' + k + ':1" aria-label="Descer">▼</button></span></li>').join('');
    document.querySelectorAll('[data-fix]').forEach(b => b.addEventListener('click', () => {
      const [k, d] = b.dataset.fix.split(':').map(Number), j = k + d;
      if (j >= 0 && j < fix.length) { [fix[k], fix[j]] = [fix[j], fix[k]]; PC.audio.play('click'); paintFix(); }
    }));
    const ok = fix.indexOf('passo') < fix.indexOf('chutar_esq') && fix.indexOf('chutar_esq') < fix.indexOf('finalizar');
    $('t-fix-msg').textContent = ok ? '✅ Corrigido! Agora a sequência faz sentido: andar, escolher a direção e finalizar.' : '⚠️ Ainda não: FINALIZAR só funciona depois de chegar à bola e escolher a direção.';
  }

  function render() {
    const s = STEPS[i];
    $('tut-nav').hidden = false;
    $('tut-count').textContent = 'Etapa ' + (i + 1) + ' de ' + STEPS.length;
    $('tut-body').innerHTML = '<h3>' + s.title + '</h3>' + s.html();
    $('tut-dots').innerHTML = STEPS.map((_, k) => '<span class="dot' + (k === i ? ' on' : k < i ? ' past' : '') + '"></span>').join('');
    $('tut-prev').disabled = i === 0;
    $('tut-next').textContent = i === STEPS.length - 1 ? '✔ CONCLUIR' : 'PRÓXIMO ▶';
    $('tut-skip').hidden = i === STEPS.length - 1;
    if (s.bind) s.bind();
  }

  function finish() {
    PC.storage.setTutorialDone();
    $('tut-nav').hidden = true;
    $('tut-count').textContent = 'Tutorial concluído';
    $('tut-body').innerHTML = '<h3>🏆 Você está pronto!</h3><p>Excelente! Agora você já sabe montar uma jogada, executar e aprender com os erros. Lembre-se: <strong>experimentar é a melhor forma de aprender</strong>.</p>' +
      '<div class="btn-row">' + (fromGame ? '' : '<button type="button" class="btn btn-primary" id="tut-start">⚽ COMEÇAR FASE 1</button>') + '<button type="button" class="btn btn-secondary" id="tut-back">← VOLTAR</button></div>';
    if (!fromGame) $('tut-start').addEventListener('click', () => PC.game.start(1));
    $('tut-back').addEventListener('click', () => PC.nav.show('back'));
  }

  function init() {
    $('tut-prev').addEventListener('click', () => { if (i > 0) { i--; render(); } });
    $('tut-next').addEventListener('click', () => { PC.audio.play('click'); if (i < STEPS.length - 1) { i++; render(); } else finish(); });
    $('tut-skip').addEventListener('click', () => { PC.storage.setTutorialDone(); PC.nav.show('back'); });
    document.addEventListener('pc:screen', e => { if (e.detail === 'tutorial') { i = 0; fromGame = PC.nav.previous() === 'game'; render(); } });
  }

  PC.tutorial = { init };
})(window.PC);
