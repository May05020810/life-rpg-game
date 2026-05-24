import { checkCondition } from './Condition.js';

export default class Achieve {
  constructor(property, store) {
    this.property = property;
    this.store = store;
    this.achieves = {};
  }

  init(achieves) {
    this.achieves = achieves;
    return Object.keys(achieves).length;
  }

  list() {
    const achieved = this.store.get('ACHV') || [];
    return Object.entries(this.achieves)
      .map(([id, a]) => {
        const unlocked = achieved.some(e => e[0] === Number(id));
        return { id: Number(id), ...a, unlocked };
      })
      .sort((a, b) => {
        if (a.unlocked && !b.unlocked) return -1;
        if (!a.unlocked && b.unlocked) return 1;
        return (a.grade || 0) - (b.grade || 0);
      });
  }

  check() {
    const achieved = this.store.get('ACHV') || [];
    const achievedIds = new Set(achieved.map(e => e[0]));
    const newOnes = [];

    for (const [id, a] of Object.entries(this.achieves)) {
      const nid = Number(id);
      if (achievedIds.has(nid)) continue;
      if (a.condition && checkCondition(this.property, a.condition)) {
        achieved.push([nid, Date.now()]);
        this.store.set('ACHV', achieved);
        newOnes.push({ id: nid, ...a });
      }
    }
    return newOnes;
  }
}
