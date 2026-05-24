export default class EndScreen {
  constructor(container, callbacks) {
    this.el = container.querySelector('.end-screen');
    this.onRestart = callbacks.onRestart;
    this.onShare = callbacks.onShare;
  }

  show(life, yuan, achievements) {
    this.el.classList.add('active');
    const p = life.propertys;
    const age = life.age;
    const labels = { CHR: '颜值', INT: '智力', STR: '体质', MNY: '家境', SPR: '快乐' };

    const maxStat = Object.entries(p).filter(([k]) => labels[k]).sort((a, b) => b[1] - a[1])[0];
    const maxLabel = maxStat ? labels[maxStat[0]] : '';

    this.el.innerHTML = `
      <h2>🎉 圆满人生</h2>
      <div style="color:#90a4ae;margin:8px 0 20px;font-size:0.95em">享年 ${age} 岁</div>
      <div class="result-stats" style="max-width:300px;width:100%">
        ${Object.entries(labels).map(([k, v]) => `
          <div class="result-stat">
            <div class="rs-label">${v}</div>
            <div class="rs-value" style="color:${p[k] >= 0 ? '#66bb6a' : '#ef5350'}">${p[k]}</div>
          </div>
        `).join('')}
        ${achievements.map(a => `
          <div class="result-stat">
            <div class="rs-label">🏆 成就</div>
            <div class="rs-value" style="font-size:0.85em">${a.name}</div>
          </div>
        `).join('')}
      </div>
      <div style="color:#ffd54f;margin-bottom:8px">获得 ${yuan} 缘</div>
      <div style="color:#90a4ae;font-size:0.8em;margin-bottom:16px">
        💡 分享可解锁此结局，下次可随机到相关天赋
      </div>
      <button class="share-btn" id="end-share-btn">分享结局</button>
      <button class="restart-btn" id="end-restart-btn">重新开始</button>
    `;

    this.el.querySelector('#end-share-btn').addEventListener('click', () => {
      if (this.onShare) this.onShare();
    });
    this.el.querySelector('#end-restart-btn').addEventListener('click', () => {
      if (this.onRestart) this.onRestart();
    });
  }

  hide() {
    this.el.classList.remove('active');
  }
}
