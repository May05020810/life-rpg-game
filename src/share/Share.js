export default class Share {
  constructor(life, store) {
    this.life = life;
    this.store = store;
  }

  async share(text) {
    // Try native Web Share API first (mobile)
    if (navigator.share) {
      try {
        await navigator.share({ title: '人生重开模拟器', text });
        return true;
      } catch (e) {
        if (e.name === 'AbortError') return false;
      }
    }

    // Fallback: copy to clipboard
    try {
      await navigator.clipboard.writeText(text);
      this._showToast('已复制到剪贴板，快去分享给好友吧！');
      return true;
    } catch {
      // Final fallback: prompt
      prompt('复制以下内容分享给好友：', text);
      return true;
    }
  }

  shareDeath() {
    const p = this.life.propertys;
    const age = this.life.age;
    const text = `💀 我在「人生重开模拟器」中活到了 ${age} 岁，死于 ${this._lastDeathCause}。\n颜值${p.CHR} | 智力${p.INT} | 体质${p.STR} | 家境${p.MNY} | 快乐${p.SPR}\n你能比我活得久吗？👉 https://luke-lv.github.io/life-rpg-game/`;
    return this.share(text);
  }

  shareEnd() {
    const p = this.life.propertys;
    const age = this.life.age;
    const text = `🎉 我在「人生重开模拟器」中安享晚年，活到了 ${age} 岁！\n颜值${p.CHR} | 智力${p.INT} | 体质${p.STR} | 家境${p.MNY} | 快乐${p.SPR}\n来体验你的人生吧！👉 https://luke-lv.github.io/life-rpg-game/`;
    return this.share(text);
  }

  setDeathCause(cause) {
    this._lastDeathCause = cause;
  }

  markShared() {
    this.life.markShared();
    this.store.addShareCount();
  }

  _showToast(msg) {
    const existing = document.querySelector('.achieve-toast');
    if (existing) existing.remove();
    const toast = document.createElement('div');
    toast.className = 'achieve-toast';
    toast.style.background = 'linear-gradient(135deg, #4fc3f7, #2196f3)';
    toast.style.color = '#fff';
    toast.textContent = msg;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 3500);
  }
}
