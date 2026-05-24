import { checkCondition } from './Condition.js';

export default class Talent {
  constructor(property) {
    this.property = property;
    this.talents = {};
  }

  init(talents) {
    this.talents = talents;
    return Object.keys(talents).length;
  }

  get(id) {
    const t = this.talents[id];
    return t ? JSON.parse(JSON.stringify(t)) : null;
  }

  canTrigger(id) {
    const t = this.talents[id];
    if (!t) return false;
    if (t.condition) return checkCondition(this.property, t.condition);
    return true;
  }

  do(id) {
    const t = this.get(id);
    if (!t) return null;
    if (t.condition && !checkCondition(this.property, t.condition)) return null;
    if (!t.effect) return { name: t.name, description: t.description, grade: t.grade, effect: null };
    return { name: t.name, description: t.description, grade: t.grade, effect: t.effect };
  }

  replace(talents) {
    const results = [];
    for (const id of [...talents]) {
      const t = this.talents[id];
      if (!t || !t.replacement) continue;
      const idx = talents.indexOf(id);
      if (idx === -1) continue;
      let newId = null;
      if (t.replacement.grade) {
        const pool = Object.entries(this.talents)
          .filter(([, v]) => v.grade === t.replacement.grade[0] && !talents.includes(Number(v.id)))
          .map(([k]) => Number(k));
        if (pool.length) newId = pool[Math.floor(Math.random() * pool.length)];
      } else if (t.replacement.talent) {
        const pool = t.replacement.talent.map(v => {
          const [tid, w] = typeof v === 'string' ? v.split('*') : [v, 1];
          return { id: Number(tid), weight: Number(w) || 1 };
        });
        const total = pool.reduce((s, p) => s + p.weight, 0);
        let r = Math.random() * total;
        for (const p of pool) { r -= p.weight; if (r <= 0) { newId = p.id; break; } }
      }
      if (newId) { talents[idx] = newId; results.push({ source: id, target: newId }); }
    }
    return results;
  }

  getAll() {
    return JSON.parse(JSON.stringify(this.talents));
  }

  random(excludeIds = [], extras = {}) {
    const pool = [];
    for (const [id, t] of Object.entries(this.talents)) {
      const nid = Number(id);
      if (t.exclusive || excludeIds.includes(nid)) continue;
      pool.push(nid);
    }
    const selected = [];
    const count = 3 + (extras.extraSlot || 0);
    for (let i = 0; i < count && pool.length; i++) {
      const idx = Math.floor(Math.random() * pool.length);
      selected.push(pool[idx]);
      pool.splice(idx, 1);
    }
    return selected;
  }

  filterByGrade(talents, grade) {
    return talents.filter(id => (this.talents[id]?.grade || 0) === grade);
  }
}
