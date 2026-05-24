export default class Storage {
  constructor() {
    this.prefix = 'liferpg_';
  }

  get(key) {
    try {
      const raw = localStorage.getItem(this.prefix + key);
      if (raw === null || raw === 'undefined') return undefined;
      return JSON.parse(raw);
    } catch { return undefined; }
  }

  set(key, value) {
    try {
      localStorage.setItem(this.prefix + key, JSON.stringify(value));
    } catch { /* quota exceeded */ }
  }

  addYuan(amount) {
    const cur = this.get('yuan') || 0;
    this.set('yuan', cur + amount);
    return cur + amount;
  }

  unlockTalent(talentId) {
    const list = this.get('unlockedTalents') || [];
    if (!list.includes(talentId)) {
      list.push(talentId);
      this.set('unlockedTalents', list);
    }
  }

  getUnlockedTalents() {
    return this.get('unlockedTalents') || [];
  }

  addShareCount() {
    const cur = this.get('shareCount') || 0;
    this.set('shareCount', cur + 1);
  }

  clear() {
    const keys = Object.keys(localStorage);
    keys.filter(k => k.startsWith(this.prefix)).forEach(k => localStorage.removeItem(k));
  }
}
