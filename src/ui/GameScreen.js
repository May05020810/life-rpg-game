export default class GameScreen {
  constructor(container) {
    this.el = container.querySelector('.game-screen');
    this.eventLog = this.el.querySelector('.event-log');
  }

  show() {
    this.el.classList.add('active');
  }

  hide() {
    this.el.classList.remove('active');
  }

  render(property, age, yuan) {
    const p = property;
    const labels = { CHR: '颜值', INT: '智力', STR: '体质', MNY: '家境', SPR: '快乐' };

    this.el.querySelector('.age-display').textContent = `🎂 ${age}岁`;
    this.el.querySelector('.yuan-display').textContent = `💰 ${yuan} 缘`;

    const bar = this.el.querySelector('.stats-bar');
    bar.innerHTML = Object.entries(labels).map(([k, v]) => `
      <div class="stat-pill">
        <span class="s-label">${v}</span>
        <span class="s-value" style="color:${p[k] >= 0 ? '#66bb6a' : '#ef5350'}">${p[k]}</span>
      </div>
    `).join('');
  }

  addEvent(output) {
    const card = document.createElement('div');
    card.className = 'event-card';

    if (output.type === 'talent') {
      card.classList.add('grade-2');
      card.innerHTML = `<div class="event-text">✨ ${output.description || output.name || '天赋触发'}</div>`;
    } else if (output.type === 'achievement') {
      card.classList.add('grade-3');
      card.innerHTML = `<div class="event-text">🏆 成就解锁：${output.name}</div><div class="event-post">${output.desc || ''}</div>`;
      this._showAchievementToast(output.name);
    } else if (output.type === 'event') {
      const grade = output.grade != null ? Math.min(output.grade, 3) : 0;
      card.classList.add(`grade-${grade}`);
      let html = `<div class="event-text">${output.description}</div>`;
      if (output.postEvent) html += `<div class="event-post">${output.postEvent}</div>`;
      if (output.effect) {
        const effText = this._formatEffect(output.effect);
        if (effText) html += `<div class="event-effect ${effText.good ? 'good' : ''}">${effText.text}</div>`;
      }
      card.innerHTML = html;
    } else if (output.type === 'death') {
      card.classList.add('death');
      card.innerHTML = `<div class="event-text">💀 ${output.cause}</div>`;
    }

    this.eventLog.appendChild(card);
    card.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }

  addText(text, grade) {
    const card = document.createElement('div');
    card.className = `event-card grade-${grade || 0}`;
    card.innerHTML = `<div class="event-text">${text}</div>`;
    this.eventLog.appendChild(card);
    card.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }

  _formatEffect(effect) {
    const parts = [];
    const labels = { CHR: '颜值', INT: '智力', STR: '体质', MNY: '家境', SPR: '快乐', LIF: '寿命', RDM: '随机' };
    for (const [k, v] of Object.entries(effect)) {
      if (v === 0) continue;
      const label = labels[k] || k;
      const sign = v > 0 ? '+' : '';
      parts.push(`${label} ${sign}${v}`);
    }
    if (parts.length === 0) return null;
    const allPositive = Object.values(effect).every(v => v >= 0);
    return { text: parts.join('  '), good: allPositive };
  }

  _showAchievementToast(name) {
    const existing = document.querySelector('.achieve-toast');
    if (existing) existing.remove();
    const toast = document.createElement('div');
    toast.className = 'achieve-toast';
    toast.textContent = `🏆 成就解锁：${name}`;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 4000);
  }

  clear() {
    this.eventLog.innerHTML = '';
  }

  autoAdvance(age) {
    if (age < 10) return 1200;
    if (age > 70) return 1500;
    return 1000;
  }
}
