/* data/levels.js — As 7 fases: curva de aprendizado guiada → desafios (giro, SE/SENÃO, REPETIR, limite de blocos, vento, zagueiro).
   world(n): estado do cenário no chute nº n → { keeper:{start,dive}, defender:{zone}|null, wind:null|'esquerda'|'direita' }.
   start: posição e direção iniciais do jogador (x,y na grade; dir N/E/S/W). A bola fica em (0,0); a casa de chute é (0,1) olhando para N. */
window.PC = window.PC || {};

(function (PC) {
  const CH = ['chutar_esq', 'chutar_cen', 'chutar_dir'];
  const FORCES = ['forca_fraca', 'forca_media', 'forca_forte'];
  const K = (start, dive) => ({ start, dive: dive || start });
  const W = (keeper, defender, wind) => ({ keeper, defender: defender ? { zone: defender } : null, wind: wind || null });
  const cycle = list => n => list[n % list.length];
  const GK = ['goleiro:esquerda', 'goleiro:direita'];

  PC.LEVELS = [
    { id: 1, name: 'Primeiro Chute', concept: 'Sequência de instruções', difficulty: 1,
      description: 'Dê um passo, escolha um canto e finalize. Você é guiado!',
      mission: 'Siga o brilho amarelo nos comandos: 1) DAR UM PASSO até a casa dourada (atrás da bola), 2) escolha um canto, 3) FINALIZAR. Os comandos rodam na ordem em que você os coloca.',
      tip: 'Chutar no centro com o goleiro parado no centro é defesa certa. Prefira um canto!',
      keeperInfo: 'Goleiro parado no centro.',
      start: { x: 0, y: 2, dir: 'N' }, par: 3, maxBlocks: null, needs: [], preset: [], conds: [],
      guide: ['passo', CH, 'finalizar'],
      allowed: ['passo'].concat(CH, ['finalizar']),
      world: () => W(K('centro')),
      learned: 'Sequência: o computador executa as instruções uma a uma, exatamente na ordem em que foram escritas.' },

    { id: 2, name: 'Na Direção Certa', concept: 'Algoritmos (virar × andar)', difficulty: 1,
      description: 'Gire, ande e gire de volta. Girar não anda!',
      mission: 'Você está na diagonal da casa dourada, olhando para o gol. GIRAR só vira o jogador; quem faz andar é DAR UM PASSO. Gire para o lado da casa, dê o passo, gire de volta para o gol, escolha o canto e finalize.',
      tip: 'Andar sempre vai para a FRENTE de onde o jogador está olhando. Para ir para o lado, primeiro gire.',
      keeperInfo: 'Goleiro parado no centro.',
      start: { x: -1, y: 1, dir: 'N' }, par: 5, maxBlocks: null, needs: [], preset: [], conds: [],
      guide: ['girar_dir', 'passo', 'girar_esq', CH, 'finalizar'],
      allowed: ['passo', 'girar_esq', 'girar_dir'].concat(CH, FORCES, ['finalizar']),
      world: () => W(K('centro')),
      learned: 'Algoritmo: um passo a passo completo e na ordem certa. Aqui, virar e andar são instruções diferentes.' },

    { id: 3, name: 'Escolha Inteligente', concept: 'Condicional (SE/SENÃO)', difficulty: 2,
      description: 'O goleiro sempre pula para a esquerda. Use isso a seu favor.',
      mission: 'Use o bloco SE / SENÃO: SE o goleiro está à esquerda, ENTÃO chute para o lado seguro, SENÃO chute para o outro. Dê um passo, configure o bloco e finalize.',
      tip: 'O goleiro está à esquerda. No bloco, a condição é "goleiro à esquerda": para onde você quer chutar no ENTÃO?',
      keeperInfo: 'Goleiro sempre pula para a esquerda.',
      start: { x: 0, y: 2, dir: 'N' }, par: 3, maxBlocks: null, needs: ['se'], preset: [], conds: GK,
      guide: ['passo', 'se', 'finalizar'],
      allowed: ['passo', 'se'].concat(CH, FORCES, ['finalizar']),
      world: () => W(K('esquerda')),
      learned: 'Condicional (SE/SENÃO): o programa escolhe caminhos diferentes dependendo de uma condição.' },

    { id: 4, name: 'Repetindo a Jogada', concept: 'Repetição + limite de blocos', difficulty: 2,
      description: 'Use REPETIR 3 vezes. Atenção: há um limite de blocos!',
      mission: 'Você está a 3 casas da casa dourada. Com o limite de 4 blocos, você não pode escrever DAR UM PASSO três vezes: use REPETIR. (FORÇA não conta como bloco.)',
      tip: 'Adicione REPETIR, escolha 3 vezes e o comando DAR UM PASSO. Depois: um canto e FINALIZAR.',
      keeperInfo: 'Goleiro sempre pula para a direita.',
      start: { x: 0, y: 4, dir: 'N' }, par: 3, maxBlocks: 4, needs: ['repetir'], preset: [], conds: [],
      allowed: ['passo', 'repetir'].concat(CH, FORCES, ['finalizar']),
      world: () => W(K('direita')),
      learned: 'Repetição: um laço executa a mesma instrução várias vezes. Menos blocos = código mais enxuto.' },

    { id: 5, name: 'Corrigindo o Erro', concept: 'Depuração', difficulty: 2,
      description: 'A jogada tem um erro proposital. Encontre e corrija.',
      mission: 'A jogada já vem montada, mas tem comandos fora de ordem. Execute para ver o erro e então reorganize (arraste os blocos ou use ▲ ▼).',
      tip: 'O jogador gira, anda e gira de volta. Será que ele anda antes ou depois de girar para o lado da casa?',
      keeperInfo: 'Goleiro alterna de lado a cada chute.',
      start: { x: -1, y: 1, dir: 'N' }, par: 5, maxBlocks: null, needs: [], conds: [],
      preset: ['girar_dir', 'girar_esq', 'passo', 'chutar_dir', 'finalizar'],
      allowed: ['avancar', 'passo', 'girar_esq', 'girar_dir'].concat(CH, FORCES, ['finalizar']),
      world: cycle([W(K('esquerda')), W(K('direita'))]),
      learned: 'Depuração: achar o erro, entender por que ele acontece e corrigir a sequência.' },

    { id: 6, name: 'Analise o Goleiro', concept: 'Tomada de decisão', difficulty: 3,
      description: 'O goleiro muda de posição a cada chute. Observe antes!',
      mission: 'O goleiro aparece à esquerda, à direita ou no centro, a cada chute. Um único SE / SENÃO resolve os três casos! Para 3 estrelas, a jogada deve funcionar em todas as posições.',
      tip: 'Pense: SE goleiro à esquerda → chute à direita; SENÃO → chute à esquerda (se ele está no centro, o canto também funciona). Nas fases difíceis, FORÇA FORTE nos cantos pode ir para fora.',
      keeperInfo: 'Goleiro muda de posição: olhe onde ele está.',
      start: { x: 0, y: 3, dir: 'N' }, par: 3, maxBlocks: null, needs: [], preset: [], conds: GK, robust: true, scenarios: 3,
      allowed: ['avancar', 'passo', 'girar_esq', 'girar_dir', 'repetir', 'se'].concat(CH, FORCES, ['finalizar']),
      world: cycle([W(K('esquerda')), W(K('direita')), W(K('centro'))]),
      challenge: {
        name: 'Desafio: Goleiro Imprevisível', maxBlocks: 3, scenarios: 6,
        mission: 'MODO DESAFIO: o goleiro agora é imprevisível e você só pode usar 3 blocos (FORÇA não conta). Monte uma jogada que funcione para qualquer posição!',
        world: cycle([W(K('esquerda')), W(K('centro')), W(K('direita')), W(K('direita')), W(K('centro')), W(K('esquerda'))])
      },
      learned: 'Tomada de decisão: analisar a situação e escolher a ação adequada para cada caso.' },

    { id: 7, name: 'A Grande Final', concept: 'Todos os conceitos', difficulty: 3,
      description: 'Vento, zagueiro e goleiro esperto: use tudo o que aprendeu!',
      mission: 'Chegue à casa dourada (gire e ande!), depois decida o chute. O vento empurra bolas fracas e médias para o lado, o zagueiro bloqueia uma zona e o goleiro engana: pula para o lado OPOSTO ao que está. Limite: 8 blocos.',
      tip: 'Sem vento, chutar para o lado onde o goleiro está seria seguro. Com vento para a direita, chutes médios andam uma zona para a direita. Você pode usar REPETIR para andar mais rápido.',
      keeperInfo: 'Goleiro esperto: pula para o lado OPOSTO ao que está.',
      start: { x: -2, y: 4, dir: 'N' }, par: 6, maxBlocks: 8, needs: ['se'], preset: [], robust: true, scenarios: 4,
      conds: ['goleiro:direita', 'goleiro:esquerda', 'zagueiro:esquerda', 'zagueiro:centro', 'zagueiro:direita'],
      allowed: ['avancar', 'passo', 'girar_esq', 'girar_dir', 'repetir', 'se'].concat(CH, FORCES, ['finalizar']),
      world: cycle([
        W(K('direita', 'esquerda'), 'esquerda', 'direita'), W(K('esquerda', 'direita'), 'direita', 'direita'),
        W(K('direita', 'esquerda'), 'centro', 'direita'), W(K('esquerda', 'direita'), 'esquerda', 'direita')]),
      challenge: {
        name: 'Desafio: Sem Vento, Sem Folga', maxBlocks: 6, scenarios: 4,
        mission: 'MODO DESAFIO: sem vento, mas o goleiro e o zagueiro mudam a cada chute. Limite de apenas 6 blocos! Dica: REPETIR economiza blocos na caminhada.',
        world: cycle([
          W(K('direita', 'esquerda'), 'centro'), W(K('esquerda', 'direita'), 'centro'),
          W(K('direita', 'esquerda'), 'esquerda'), W(K('esquerda', 'direita'), 'direita')])
      },
      learned: 'Integração: sequência, giro, repetição, condição e depuração juntas resolvem um problema completo.' }
  ];

  PC.DIFFICULTY = { 1: 'Fácil', 2: 'Médio', 3: 'Difícil' };
})(window.PC);
