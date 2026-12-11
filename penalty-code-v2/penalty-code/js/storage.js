/* js/storage.js — Persistência em LocalStorage (única responsabilidade: ler/gravar o progresso). */
(function (PC) {
  const KEY = 'penaltyCode:v1';
  const TOTAL = PC.LEVELS.length;

  const defaults = () => ({
    player: '',
    unlocked: 1,                // maior fase liberada
    levels: {},                 // { [id]: { score, stars, attempts, blocks } }
    challenge: {},              // { [id]: { score, stars, blocks } } — Modo Desafio
    achievements: {},           // { [id]: true }
    tutorialDone: false,
    cupWins: 0,
    stats: { goals: 0, attempts: 0 },
    settings: { sound: true, volume: 70, animations: true }
  });

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return defaults();
      const d = defaults(), p = JSON.parse(raw);
      return { ...d, ...p, cupWins: p.cupWins || 0, settings: { ...d.settings, ...p.settings }, stats: { ...d.stats, ...p.stats },
        levels: p.levels || {}, challenge: p.challenge || {}, achievements: p.achievements || {} };
    } catch (e) { return defaults(); }
  }

  let state = load();

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* modo privado: segue sem salvar */ }
    document.dispatchEvent(new CustomEvent('pc:data-changed'));
  }

  const levelList = () => Object.values(state.levels);
  const best = (a, b) => (a == null ? b : Math.min(a, b));

  PC.storage = {
    get: () => state,
    save,
    reset() { state = defaults(); save(); },
    setPlayer(name) { state.player = name; save(); },
    getPlayerName: () => state.player || 'Jogador',
    setTutorialDone() { state.tutorialDone = true; save(); },
    addCupWin() { state.cupWins = (state.cupWins || 0) + 1; save(); },
    addStats(goals, attempts) { state.stats.goals += goals; state.stats.attempts += attempts; save(); },
    /** Guarda o melhor resultado da fase e libera a próxima quando há ao menos 1 estrela. */
    saveLevelResult(id, score, stars, blocks) {
      const old = state.levels[id] || { score: 0, stars: 0, attempts: 0, blocks: null };
      state.levels[id] = { score: Math.max(old.score, score), stars: Math.max(old.stars, stars), attempts: old.attempts + 1, blocks: best(old.blocks, blocks) };
      if (stars >= 1) state.unlocked = Math.max(state.unlocked, Math.min(id + 1, TOTAL));
      save();
    },
    saveChallenge(id, score, stars, blocks) {
      const old = state.challenge[id] || { score: 0, stars: 0, blocks: null };
      state.challenge[id] = { score: Math.max(old.score, score), stars: Math.max(old.stars, stars), blocks: best(old.blocks, blocks) };
      save();
    },
    /** Desbloqueia uma conquista. Devolve true se for nova. */
    unlock(id) { if (state.achievements[id]) return false; state.achievements[id] = true; save(); return true; },
    completedCount: () => levelList().filter(l => l.stars >= 1).length,
    totalStars: () => levelList().reduce((s, l) => s + l.stars, 0),
    totalScore: () => levelList().reduce((s, l) => s + l.score, 0),
    bestScore: () => levelList().reduce((m, l) => Math.max(m, l.score), 0)
  };
})(window.PC);
