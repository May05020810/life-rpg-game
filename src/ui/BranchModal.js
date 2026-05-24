export default class BranchModal {
  constructor(container) {
    this.overlay = container.querySelector('.branch-overlay');
    this.panel = this.overlay.querySelector('.branch-panel');
    this._resolve = null;
  }

  show(branchData) {
    return new Promise(resolve => {
      this._resolve = resolve;
      this.panel.innerHTML = `
        <div class="branch-title">做出选择</div>
        ${branchData.branch.map((b, i) => `
          <button class="branch-option" data-i="${i}">${b.text || `选项 ${i + 1}`}</button>
        `).join('')}
      `;
      this.overlay.classList.add('active');

      this.panel.querySelectorAll('.branch-option').forEach(btn => {
        btn.addEventListener('click', () => {
          const i = parseInt(btn.dataset.i);
          this.overlay.classList.remove('active');
          if (this._resolve) this._resolve(branchData.branch[i]);
        });
      });
    });
  }

  hide() {
    this.overlay.classList.remove('active');
  }
}
