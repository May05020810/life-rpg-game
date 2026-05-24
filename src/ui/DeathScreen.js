export default class DeathScreen {
  constructor(container, callbacks) {
    this.el = container.querySelector('.death-screen');
    this.onRevive = callbacks.onRevive;
    this.onRestart = callbacks.onRestart;
    this.onShare = callbacks.onShare;
  }

  show(result, yuan, achievements) {
    this.el.classList.add('active');
    this.el.innerHTML = `
      <h2>💀 人生结束</h2>
      <div class="cause">${result.cause}</div>
      <div style="color:#90a4ae;margin-bottom:16px;font-size:0.9em">享年 ${result.age} 岁</div>
      <div class="result-stats" style="max-width:300px;width:100%">
        ${achievements.map(a => `
          <div class="result-stat">
            <div class="rs-label">🏆 成就</div>
            <div class="rs-value" style="font-size:0.85em">${a.name}</div>
          </div>
        `).join('')}
      </div>
      <div style="color:#ffd54f;margin-bottom:16px">获得 ${yuan} 缘</div>
      <div style="color:#90a4ae;font-size:0.8em;margin-bottom:16px;padding:0 20px">
        💡 分享给好友可重开此人生
      </div>
      <button class="share-btn" id="death-share-btn">分享给好友（解锁重开）</button>
      <button class="restart-btn" id="death-restart-btn">重新开始</button>
    `;

    this.el.querySelector('#death-share-btn').addEventListener('click', () => {
      if (this.onShare) this.onShare();
    });
    this.el.querySelector('#death-restart-btn').addEventListener('click', () => {
      if (this.onRestart) this.onRestart();
    });
  }

  hide() {
    this.el.classList.remove('active');
  }
}
