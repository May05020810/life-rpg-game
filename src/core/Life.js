import Property from './Property.js';
import Event from './Event.js';
import Talent from './Talent.js';
import Achieve from './Achieve.js';

export default class Life {
  constructor(store) {
    this.store = store;
    this.property = new Property(store);
    this.event = new Event(this.property);
    this.talent = new Talent(this.property);
    this.achieve = new Achieve(this.property, store);
    this.ageData = {};
    this._branchPending = null;
    this._sharedThisLife = false;
    this._yuanEarned = 0;
  }

  async init() {
    const [age, events, talents, achieves] = await Promise.all([
      fetch('data/age.json').then(r => r.json()),
      fetch('data/events.json').then(r => r.json()),
      fetch('data/talents.json').then(r => r.json()),
      fetch('data/achievements.json').then(r => r.json()),
    ]);
    const total = {
      TEVT: this.event.init(events),
      TTLT: this.talent.init(talents),
      TACHV: this.achieve.init(achieves),
    };
    this.ageData = age;
    this.property.init({ age, total, judge: this._judgeConfig() });
  }

  _judgeConfig() {
    return {
      CHR: [[10,5,'S'],[8,4,'A'],[6,3,'B'],[4,2,'C'],[2,1,'D']],
      INT: [[10,5,'S'],[8,4,'A'],[6,3,'B'],[4,2,'C'],[2,1,'D']],
      STR: [[10,5,'S'],[8,4,'A'],[6,3,'B'],[4,2,'C'],[2,1,'D']],
      MNY: [[10,5,'S'],[8,4,'A'],[6,3,'B'],[4,2,'C'],[2,1,'D']],
      SPR: [[10,5,'S'],[8,4,'A'],[6,3,'B'],[4,2,'C'],[2,1,'D']],
    };
  }

  getPropertyTypes() { return Property.TYPES; }

  get pt() { return Property.TYPES; }

  remake(talents) {
    this._sharedThisLife = false;
    this._yuanEarned = 0;
    this.property.restart({ TLT: [...talents] });
    const replacements = this.talent.replace(this.property.data.TLT);
    this.property._snapshot();
    return replacements;
  }

  start(allocation) {
    const data = this.property.data;
    for (const k in allocation) data[k] = allocation[k];
    this.property._snapshot();
  }

  get talentSelectLimit() { return 3; }
  get propertyAllocateLimit() { return [0, 10]; }

  getPropertyPoints() {
    let base = 20;
    const talents = this.property.get(this.pt.TLT);
    for (const id of talents) {
      const t = this.talent.get(id);
      if (t && t.status) base += t.status;
    }
    // Add permanent boost from shop
    const boost = this.store.get('propBoost') || 0;
    base += boost;
    return base;
  }

  get talents() { return this.property.get(this.pt.TLT); }
  get propertys() { return this.property.propertys(); }
  get age() { return this.property.get(this.pt.AGE); }
  get summary() { return this.property.get(this.pt.SUM); }
  get times() { return this.property.get(this.pt.TMS); }
  set times(v) { this.property.set(this.pt.TMS, v); }
  get isEnded() { return this.property.isEnd(); }

  getUnlockedTalents() { return this.store.getUnlockedTalents(); }
  getYuan() { return this.property.get(this.pt.YUAN); }

  get branchPending() { return this._branchPending; }

  next() {
    if (this.property.isEnd()) return null;

    const { age, event: evtPool, talent: talentPool } = this.property.ageNext();
    const outputs = [];

    // Trigger talents
    for (const tid of talentPool) {
      const result = this.talent.do(tid);
      if (result && result.effect) {
        this.property.effect(result.effect);
        outputs.push({ type: 'talent', ...result });
      }
    }

    // Pick and do event
    const parsedPool = evtPool.map(item => {
      if (typeof item === 'number') return { id: item, weight: 1 };
      const s = String(item);
      const [id, w] = s.split('*');
      return { id: Number(id), weight: Number(w) || 1 };
    });
    const available = parsedPool.filter(({ id }) => this.event.canTrigger(id));
    if (available.length > 0) {
      const picked = this._pickWeighted(available);
      const result = this.event.do(picked);
      if (result) {
        this.property.change(this.pt.EVT, picked);
        if (result.effect) this.property.effect(result.effect);
        outputs.push({ type: 'event', id: picked, ...result });

        // Check for player-choice branches
        const branches = this.event.getValidBranches(picked);
        if (branches.length > 0) {
          this._branchPending = {
            text: result.description,
            branch: branches,
          };
        }
      }
    }

    // Check achievements
    const newAch = this.achieve.check();
    for (const a of newAch) {
      outputs.push({ type: 'achievement', ...a });
    }

    // Check death events
    const deathCheck = this._checkDeath();
    if (deathCheck) outputs.push({ type: 'death', ...deathCheck });

    return { age, outputs, isEnd: this.property.isEnd() };
  }

  resolveBranch(choice) {
    this._branchPending = null;
    const evtId = choice.eventId;
    if (!evtId) return [];
    const result = this.event.do(evtId);
    if (!result) return [];
    const outputs = [];
    this.property.change(this.pt.EVT, evtId);
    if (result.effect) this.property.effect(result.effect);
    outputs.push({ type: 'event', id: evtId, ...result });
    return outputs;
  }

  _checkDeath() {
    if (!this.property.isEnd()) return null;
    const p = this.property.propertys();
    const age = this.property.get(this.pt.AGE);
    let cause = '未知';
    if (p.STR < -5) cause = '过劳死';
    else if (p.SPR < -5) cause = '抑郁症';
    else if (p.MNY < -5) cause = '破产';
    else if (p.STR < -3) cause = '疾病';
    else if (age > 80) cause = '寿终正寝';
    else cause = '意外';
    return { cause, age };
  }

  revive() {
    if (this.property.get(this.pt.LIF) < 1) {
      this.property.set(this.pt.LIF, 1);
      return true;
    }
    return false;
  }

  earnYuan(amount) {
    this._yuanEarned += amount;
    this.store.addYuan(amount);
    return this._yuanEarned;
  }

  markShared() { this._sharedThisLife = true; }
  get sharedThisLife() { return this._sharedThisLife; }

  _pickWeighted(parsed) {
    const total = parsed.reduce((s, p) => s + p.weight, 0);
    let r = Math.random() * total;
    for (const p of parsed) { r -= p.weight; if (r <= 0) return p.id; }
    return parsed[parsed.length - 1]?.id;
  }
}
