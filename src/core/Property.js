const TYPES = {
  CHR: 'CHR', INT: 'INT', STR: 'STR', MNY: 'MNY', SPR: 'SPR',
  LIF: 'LIF', AGE: 'AGE',
  TLT: 'TLT', EVT: 'EVT',
  LCHR: 'LCHR', HCHR: 'HCHR', LINT: 'LINT', HINT: 'HINT',
  LSTR: 'LSTR', HSTR: 'HSTR', LMNY: 'LMNY', HMNY: 'HMNY',
  LSPR: 'LSPR', HSPR: 'HSPR', LAGE: 'LAGE', HAGE: 'HAGE',
  TMS: 'TMS', SUM: 'SUM',
  ATLT: 'ATLT', AEVT: 'AEVT', ACHV: 'ACHV',
  CTLT: 'CTLT', CEVT: 'CEVT', CACHV: 'CACHV',
  TTLT: 'TTLT', TEVT: 'TEVT', TACHV: 'TACHV',
  RTLT: 'RTLT', REVT: 'REVT', RACHV: 'RACHV',
  EXT: 'EXT', RDM: 'RDM',
  YUAN: 'YUAN',
};

export default class Property {
  static TYPES = TYPES;

  constructor(store) {
    this.store = store;
    this.data = {};
    this.total = {};
    this.judgeConfig = {};
  }

  init({ age, total, judge }) {
    this.ageData = age;
    this.total = total;
    this.judgeConfig = judge || {};
  }

  restart(data) {
    this.data = {
      [TYPES.AGE]: -1,
      [TYPES.CHR]: 0, [TYPES.INT]: 0, [TYPES.STR]: 0, [TYPES.MNY]: 0, [TYPES.SPR]: 0,
      [TYPES.LIF]: 1,
      [TYPES.TLT]: [], [TYPES.EVT]: [],
      [TYPES.LAGE]: Infinity, [TYPES.LCHR]: Infinity, [TYPES.LINT]: Infinity,
      [TYPES.LSTR]: Infinity, [TYPES.LMNY]: Infinity, [TYPES.LSPR]: Infinity,
      [TYPES.HAGE]: -Infinity, [TYPES.HCHR]: -Infinity, [TYPES.HINT]: -Infinity,
      [TYPES.HSTR]: -Infinity, [TYPES.HMNY]: -Infinity, [TYPES.HSPR]: -Infinity,
    };
    for (const k in data) this.set(k, data[k]);
    this._snapshot();
  }

  _snapshot() {
    for (const k of ['AGE','CHR','INT','STR','MNY','SPR'])
      this.data['L'+k] = this.data['H'+k] = this.data[k];
  }

  get(prop) {
    switch (prop) {
      case TYPES.AGE: case TYPES.CHR: case TYPES.INT: case TYPES.STR:
      case TYPES.MNY: case TYPES.SPR: case TYPES.LIF:
        return this.data[prop];
      case TYPES.LAGE: return Math.min(this.data.LAGE, this.data.AGE);
      case TYPES.HAGE: return Math.max(this.data.HAGE, this.data.AGE);
      case TYPES.LCHR: return Math.min(this.data.LCHR, this.data.CHR);
      case TYPES.HCHR: return Math.max(this.data.HCHR, this.data.CHR);
      case TYPES.LINT: return Math.min(this.data.LINT, this.data.INT);
      case TYPES.HINT: return Math.max(this.data.HINT, this.data.INT);
      case TYPES.LSTR: return Math.min(this.data.LSTR, this.data.STR);
      case TYPES.HSTR: return Math.max(this.data.HSTR, this.data.STR);
      case TYPES.LMNY: return Math.min(this.data.LMNY, this.data.MNY);
      case TYPES.HMNY: return Math.max(this.data.HMNY, this.data.MNY);
      case TYPES.LSPR: return Math.min(this.data.LSPR, this.data.SPR);
      case TYPES.HSPR: return Math.max(this.data.HSPR, this.data.SPR);
      case TYPES.TLT: return [...this.data.TLT];
      case TYPES.EVT: return [...this.data.EVT];
      case TYPES.SUM: {
        const s = this.get(TYPES.HCHR)+this.get(TYPES.HINT)+this.get(TYPES.HSTR)+this.get(TYPES.HMNY)+this.get(TYPES.HSPR);
        return Math.floor(s * 2 + this.get(TYPES.HAGE) / 2);
      }
      case TYPES.TMS: return this.store.get('times') || 0;
      case TYPES.EXT: return this.store.get('extendTalent') || null;
      case TYPES.YUAN: return this.store.get('yuan') || 0;
      case TYPES.ATLT: return this.store.get('ATLT') || [];
      case TYPES.AEVT: return this.store.get('AEVT') || [];
      case TYPES.ACHV: return this.store.get('ACHV') || [];
      case TYPES.CTLT: return this.get(TYPES.ATLT).length;
      case TYPES.CEVT: return this.get(TYPES.AEVT).length;
      case TYPES.CACHV: return this.store.get('ACHV')?.length || 0;
      case TYPES.TTLT: return this.total?.TTLT || 0;
      case TYPES.TEVT: return this.total?.TEVT || 0;
      case TYPES.TACHV: return this.total?.TACHV || 0;
      case TYPES.RTLT: return this.get(TYPES.CTLT) / Math.max(this.get(TYPES.TTLT),1);
      case TYPES.REVT: return this.get(TYPES.CEVT) / Math.max(this.get(TYPES.TEVT),1);
      case TYPES.RACHV: return this.get(TYPES.CACHV) / Math.max(this.get(TYPES.TACHV),1);
      default: return 0;
    }
  }

  set(prop, val) {
    switch (prop) {
      case TYPES.AGE: case TYPES.CHR: case TYPES.INT: case TYPES.STR:
      case TYPES.MNY: case TYPES.SPR: case TYPES.LIF:
        this.data[prop] = val; this._track(prop, val); return;
      case TYPES.TLT: case TYPES.EVT:
        this.data[prop] = [...val]; return;
    }
  }

  change(prop, val) {
    if (Array.isArray(val)) { val.forEach(v => this.change(prop, v)); return; }
    switch (prop) {
      case TYPES.AGE: case TYPES.CHR: case TYPES.INT: case TYPES.STR:
      case TYPES.MNY: case TYPES.SPR: case TYPES.LIF:
        this.data[prop] += Number(val); this._track(prop, this.data[prop]); return;
      case TYPES.TLT: case TYPES.EVT: {
        const arr = this.data[prop];
        if (!arr.includes(val)) arr.push(val);
        this._persist(prop, val); return;
      }
      case TYPES.TMS: this.store.set('times', (this.store.get('times')||0)+1); return;
      case TYPES.YUAN: this.store.set('yuan', (this.store.get('yuan')||0)+Number(val)); return;
    }
  }

  effect(effects) {
    if (!effects) return;
    for (let k in effects) {
      const target = k === TYPES.RDM ? this._rdm() : k;
      this.change(target, Number(effects[k]));
    }
  }

  ageNext() {
    this.change(TYPES.AGE, 1);
    const age = this.get(TYPES.AGE);
    const d = this.ageData[age] || { event: [], talent: [] };
    return { age, event: d.event || [], talent: d.talent || [] };
  }

  isEnd() { return this.get(TYPES.LIF) < 1; }

  propertys() {
    return { CHR:this.get(TYPES.CHR), INT:this.get(TYPES.INT), STR:this.get(TYPES.STR), MNY:this.get(TYPES.MNY), SPR:this.get(TYPES.SPR) };
  }

  judge(prop) {
    const val = this.get(prop);
    const cfg = this.judgeConfig[prop];
    if (!cfg) return { prop, value: val, judge: 'E', grade: 0, progress: 0 };
    for (let i = cfg.length - 1; i >= 0; i--) {
      const [min, grade, label] = cfg[i];
      if (val >= min) return { prop, value: val, judge: label, grade, progress: Math.max(0, Math.min(val, 10)) / 10 };
    }
    return { prop, value: val, judge: 'E', grade: 0, progress: 0 };
  }

  _track(prop, val) {
    const l = 'L' + prop, h = 'H' + prop;
    if (this.data[l] !== undefined) this.data[l] = Math.min(this.data[l], val);
    if (this.data[h] !== undefined) this.data[h] = Math.max(this.data[h], val);
  }

  _persist(prop, val) {
    const key = prop === TYPES.TLT ? 'ATLT' : prop === TYPES.EVT ? 'AEVT' : null;
    if (!key) return;
    const list = this.store.get(key) || [];
    if (!list.includes(val)) { list.push(val); this.store.set(key, list); }
  }

  _rdm() {
    const props = [TYPES.CHR, TYPES.INT, TYPES.STR, TYPES.MNY, TYPES.SPR];
    return props[Math.floor(Math.random() * props.length)];
  }
}
