import { checkCondition } from './Condition.js';

export default class Event {
  constructor(property) {
    this.property = property;
    this.events = {};
  }

  init(events) {
    this.events = events;
    for (const id in events) {
      const e = events[id];
      if (e.branch) {
        e.branch = e.branch.map(b => {
          const sep = b.lastIndexOf(':');
          return [b.substring(0, sep), Number(b.substring(sep + 1))];
        });
      }
    }
    return Object.keys(events).length;
  }

  canTrigger(id) {
    const e = this.events[id];
    if (!e) return false;
    if (e.NoRandom) return false;
    if (e.exclude && checkCondition(this.property, e.exclude)) return false;
    if (e.include) return checkCondition(this.property, e.include);
    return true;
  }

  get(id) {
    const e = this.events[id];
    if (!e) return null;
    return JSON.parse(JSON.stringify(e));
  }

  do(id) {
    const e = this.get(id);
    if (!e) return null;
    return {
      effect: e.effect,
      description: e.event,
      postEvent: e.postEvent,
      grade: e.grade,
      branches: e.branch || null,
    };
  }

  getValidBranches(id) {
    const e = this.events[id];
    if (!e || !e.branch) return [];
    const valid = [];
    for (const [cond, nextId] of e.branch) {
      if (checkCondition(this.property, cond)) {
        const next = this.events[nextId];
        valid.push({
          eventId: nextId,
          text: next ? next.event : '未知',
          condition: cond,
        });
      }
    }
    return valid;
  }
}
