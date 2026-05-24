export default class StartScreen {
  constructor(container, callbacks) {
    this.el = container.querySelector('.start-screen');
    this.onStart = callbacks.onStart;
    this.onShop = callbacks.onShop;
    this.life = null;
  }

  show(life) {
    this.life = life;
    this.el.classList.add('active');
    this._render();
  }

  hide() {
    this.el.classList.remove('active');
  }

  _render() {
    const talents = this.life.talent.getAll();
    const unlocked = this.life.getUnlockedTalents();
    const maxSelect = this.life.talentSelectLimit;
    const points = this.life.getPropertyPoints();
    const types = this.life.getPropertyTypes();
    const yuan = this.life.getYuan();

    const unlockedSet = new Set(unlocked.map(id => String(id)));

    this.el.innerHTML = `
      <h1>人生重开模拟器</h1>
      <p class="subtitle">现代都市版 — 体验不一样的人生</p>

      <div class="stat-display">
        <div class="stat-item">
          <div class="value">💰 ${yuan}</div>
          <div class="label">缘</div>
        </div>
      </div>

      <div style="margin-bottom:12px;font-size:0.85em;color:#90a4ae">
        选择天赋（最多选 <span id="selected-count">0</span>/${maxSelect}）
      </div>
      <div class="talent-grid" id="talent-grid">
        ${Object.entries(talents)
          .sort((a, b) => {
            const aUnlocked = unlockedSet.has(a[0]);
            const bUnlocked = unlockedSet.has(b[0]);
            if (aUnlocked !== bUnlocked) return aUnlocked ? -1 : 1;
            return a[1].grade - b[1].grade;
          })
          .map(([id, t]) => {
            const isUnlocked = unlockedSet.has(id);
            const gradeLabel = ['普通', '稀有', '史诗', '传说'][t.grade] || '普通';
            return `
              <div class="talent-card ${isUnlocked ? '' : 'selected'}" data-id="${id}" data-locked="${!isUnlocked}" style="${!isUnlocked ? 'opacity:0.5;cursor:not-allowed' : ''}">
                <div class="t-grade t-grade-${t.grade}">${gradeLabel}</div>
                <div class="t-name">${t.name}</div>
                <div class="t-desc">${t.desc}</div>
                ${t.effect ? `<div class="t-desc" style="margin-top:2px;color:#ff8a65">${t.effect}</div>` : ''}
              </div>
            `;
          }).join('')}
      </div>

      <div style="margin:16px 0 8px;font-size:0.85em;color:#90a4ae">
        分配初始属性（剩余点数：<span id="remain-points">${points}</span>）
      </div>
      <div id="alloc-container">
        ${['CHR','INT','STR','MNY','SPR'].map(k => {
          const label = { CHR: '颜值', INT: '智力', STR: '体质', MNY: '家境', SPR: '快乐' }[k];
          return `
            <div class="alloc-row">
              <span class="al-label">${label}</span>
              <button class="alloc-btn" data-key="${k}" data-dir="-1">−</button>
              <span class="al-value" data-key="${k}">0</span>
              <button class="alloc-btn" data-key="${k}" data-dir="1">+</button>
            </div>
          `;
        }).join('')}
      </div>

      <button class="start-btn" id="start-btn" style="margin-top:20px">开始新人生</button>
      <button class="restart-btn" id="shop-btn" style="margin-top:8px" ${yuan < 1 ? 'disabled' : ''}>缘商城</button>
    `;

    this._setupEvents(maxSelect, points);
  }

  _setupEvents(maxSelect, totalPoints) {
    const grid = this.el.querySelector('#talent-grid');
    const selected = new Set();
    const alloc = { CHR: 0, INT: 0, STR: 0, MNY: 0, SPR: 0 };
    let remain = totalPoints;

    const updateUI = () => {
      this.el.querySelector('#selected-count').textContent = selected.size;
      this.el.querySelector('#remain-points').textContent = remain;
      for (const k of Object.keys(alloc)) {
        const v = alloc[k];
        const valEl = this.el.querySelector(`.al-value[data-key="${k}"]`);
        const minusBtn = this.el.querySelector(`.alloc-btn[data-key="${k}"][data-dir="-1"]`);
        const plusBtn = this.el.querySelector(`.alloc-btn[data-key="${k}"][data-dir="1"]`);
        if (valEl) valEl.textContent = v;
        if (minusBtn) minusBtn.disabled = v <= 0;
        if (plusBtn) plusBtn.disabled = remain <= 0;
      }
    };

    // Talent selection
    grid.addEventListener('click', e => {
      const card = e.target.closest('.talent-card');
      if (!card) return;
      const id = card.dataset.id;
      if (card.dataset.locked === 'true') return;
      if (selected.has(id)) {
        selected.delete(id);
        card.classList.remove('selected');
      } else if (selected.size < maxSelect) {
        selected.add(id);
        card.classList.add('selected');
      }
    });

    // Property allocation
    this.el.querySelector('#alloc-container').addEventListener('click', e => {
      const btn = e.target.closest('.alloc-btn');
      if (!btn || btn.disabled) return;
      const key = btn.dataset.key;
      const dir = parseInt(btn.dataset.dir);
      const newVal = alloc[key] + dir;
      if (newVal < 0) return;
      if (dir > 0 && remain <= 0) return;
      if (dir < 0 && alloc[key] <= 0) return;
      alloc[key] = newVal;
      remain -= dir;
      updateUI();
    });

    this.el.querySelector('#start-btn').addEventListener('click', () => {
      if (selected.size === 0) return;
      this.onStart([...selected].map(Number), { ...alloc });
    });

    this.el.querySelector('#shop-btn').addEventListener('click', () => {
      if (this.onShop) this.onShop();
    });

    updateUI();
  }

  renderShop(yuan, items, onBuy) {
    const overlay = document.createElement('div');
    overlay.className = 'branch-overlay active';
    overlay.style.alignItems = 'center';
    overlay.innerHTML = `
      <div class="branch-panel" style="border-radius:16px;max-height:80vh;overflow-y:auto">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px">
          <div class="branch-title">缘商城</div>
          <button id="shop-close" style="background:none;border:none;color:#90a4ae;font-size:1.2em;cursor:pointer">✕</button>
        </div>
        <div class="yuan-amount">💰 ${yuan} 缘</div>
        <div id="shop-items">
          ${items.map((item, i) => `
            <div class="shop-item">
              <div class="si-info">
                <div class="si-name">${item.name}</div>
                <div class="si-desc">${item.desc}</div>
              </div>
              <div class="si-cost">${item.cost}缘</div>
              <button class="shop-btn" data-i="${i}" ${yuan < item.cost ? 'disabled' : ''}>购买</button>
            </div>
          `).join('')}
        </div>
      </div>
    `;
    document.body.appendChild(overlay);

    overlay.querySelector('#shop-close').addEventListener('click', () => overlay.remove());
    overlay.querySelector('#shop-items').addEventListener('click', e => {
      const btn = e.target.closest('.shop-btn');
      if (!btn || btn.disabled) return;
      const i = parseInt(btn.dataset.i);
      if (onBuy(i)) {
        overlay.remove();
        this.show(this.life);
      }
    });
    overlay.addEventListener('click', e => {
      if (e.target === overlay) overlay.remove();
    });
  }
}
