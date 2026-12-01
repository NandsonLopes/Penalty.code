/* js/commands.js — Catálogo de comandos e a sequência montada pelo jogador (inserir, remover, reordenar, limite de blocos). */
(function (PC) {
  const DEFS = {
    avancar:     { label: 'AVANÇAR',            icon: '🏃', desc: 'Anda 2 casas para a frente' },
    passo:       { label: 'DAR UM PASSO',       icon: '👟', desc: 'Anda 1 casa para a frente' },
    girar_esq:   { label: 'GIRAR À ESQUERDA',   icon: '↩️', desc: 'Vira 90° para a esquerda (não anda)' },
    girar_dir:   { label: 'GIRAR À DIREITA',    icon: '↪️', desc: 'Vira 90° para a direita (não anda)' },
    chutar_esq:  { label: 'CHUTAR À ESQUERDA',  icon: '↖️', desc: 'Mira no canto esquerdo' },
    chutar_cen:  { label: 'CHUTAR NO CENTRO',   icon: '⬆️', desc: 'Mira no meio do gol' },
    chutar_dir:  { label: 'CHUTAR À DIREITA',   icon: '↗️', desc: 'Mira no canto direito' },
    forca_fraca: { label: 'FORÇA FRACA',        icon: '🐢', desc: 'Chute lento' },
    forca_media: { label: 'FORÇA MÉDIA',        icon: '⚽', desc: 'Chute equilibrado' },
    forca_forte: { label: 'FORÇA FORTE',        icon: '🚀', desc: 'Chute veloz' },
    finalizar:   { label: 'FINALIZAR',          icon: '🥅', desc: 'Executa o chute' },
    repetir:     { label: 'REPETIR',            icon: '🔁', desc: 'Repete 1 comando várias vezes' },
    se:          { label: 'SE / SENÃO',         icon: '🔀', desc: 'Decide olhando o cenário' }
  };

  const GROUPS = [
    { id: 'mov', title: 'MOVIMENTAÇÃO', ids: ['avancar', 'passo', 'girar_esq', 'girar_dir'] },
    { id: 'fin', title: 'FINALIZAÇÃO',  ids: ['chutar_esq', 'chutar_cen', 'chutar_dir', 'forca_fraca', 'forca_media', 'forca_forte', 'finalizar'] },
    { id: 'ctl', title: 'CONTROLE',     ids: ['repetir', 'se'] }
  ];

  const COND_LABEL = {
    'goleiro:esquerda': 'goleiro à esquerda', 'goleiro:direita': 'goleiro à direita',
    'zagueiro:esquerda': 'zagueiro à esquerda', 'zagueiro:centro': 'zagueiro no centro', 'zagueiro:direita': 'zagueiro à direita',
    'vento:esquerda': 'vento para a esquerda', 'vento:direita': 'vento para a direita'
  };

  const MAX = 16;                      // máximo de itens na lista (inclui FORÇA)
  const isForce = t => t.indexOf('forca_') === 0;
  let seq = [], uid = 0, ctx = { conds: ['goleiro:esquerda', 'goleiro:direita'], max: null };

  function make(type) {
    const it = { uid: ++uid, type };
    if (type === 'repetir') { it.times = 3; it.inner = 'passo'; }
    if (type === 'se') { it.cond = ctx.conds[0]; it.yes = 'chutar_esq'; it.no = 'chutar_dir'; }
    return it;
  }

  /** Blocos contados no limite e no "golfe": tudo, exceto FORÇA. */
  const count = list => (list || seq).filter(i => !isForce(i.type)).length;

  PC.commands = {
    DEFS, GROUPS, MAX, COND_LABEL, isForce, count,
    INNER: ['avancar', 'passo', 'girar_esq', 'girar_dir'],
    DIRS: ['chutar_esq', 'chutar_cen', 'chutar_dir'],
    get: () => seq,
    /** Define o contexto da fase: condições disponíveis no SE e limite de blocos. */
    setContext(c) { ctx = { conds: c.conds && c.conds.length ? c.conds : ['goleiro:esquerda', 'goleiro:direita'], max: c.max || null }; },
    load(types) { seq = types.map(make); },
    /** Insere um bloco novo na posição index (ou no fim). Devolve { status: 'ok'|'max'|'limit'|'invalid', item }. */
    insert(type, index) {
      if (!DEFS[type]) return { status: 'invalid' };
      if (seq.length >= MAX) return { status: 'max' };
      if (!isForce(type) && ctx.max && count() >= ctx.max) return { status: 'limit' };
      const item = make(type), i = index == null ? seq.length : Math.max(0, Math.min(index, seq.length));
      seq.splice(i, 0, item);
      return { status: 'ok', item };
    },
    add(type) { return this.insert(type, null); },
    remove(id) { seq = seq.filter(i => i.uid !== id); },
    move(id, delta) {
      const i = seq.findIndex(x => x.uid === id), j = i + delta;
      if (i < 0 || j < 0 || j >= seq.length) return;
      [seq[i], seq[j]] = [seq[j], seq[i]];
    },
    /** Move o bloco para a posição index (contada sem o próprio bloco) — usado no arrastar e soltar. */
    moveTo(id, index) {
      const i = seq.findIndex(x => x.uid === id);
      if (i < 0) return;
      const [it] = seq.splice(i, 1);
      seq.splice(Math.max(0, Math.min(index, seq.length)), 0, it);
    },
    update(id, patch) { const it = seq.find(x => x.uid === id); if (it) Object.assign(it, patch); },
    undo() { return seq.pop(); },
    clear() { seq = []; }
  };
})(window.PC);
