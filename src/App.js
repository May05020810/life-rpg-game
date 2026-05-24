import Life from './core/Life.js';
import Storage from './storage/Storage.js';
import StartScreen from './ui/StartScreen.js';
import GameScreen from './ui/GameScreen.js';
import BranchModal from './ui/BranchModal.js';
import DeathScreen from './ui/DeathScreen.js';
import EndScreen from './ui/EndScreen.js';
import Share from './share/Share.js';

const sleep = ms => new Promise(r => setTimeout(r, ms));

export default class App {
  constructor(container) {
    this.container = container;
    this.store = new Storage();
    this.life = new Life(this.store);
    this.share = new Share(this.life, this.store);

    this.screens = {
      start: new StartScreen(container, {
        onStart: (talents, alloc) => this.startGame(talents, alloc),
        onShop: () => this.showShop(),
      }),
      game: new GameScreen(container),
      branch: new BranchModal(container),
      death: new DeathScreen(container, {
        onRevive: () => this.revive(),
        onRestart: () => this.goStart(),
        onShare: () => this.shareDeath(),
      }),
      end: new EndScreen(container, {
        onRestart: () => this.goStart(),
        onShare: () => this.shareEnd(),
      }),
    };

    this._running = false;
    this._abort = false;
    this._debounce = false;
  }

  async init() {
    this.screens.start.show(this.life);
  }

  async startGame(talents, alloc) {
    this.container.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    this.screens.game.show();
    this.screens.game.clear();

    const replacements = this.life.remake(talents);
    this.life.start(alloc);

    // Show talent replacements
    if (replacements && replacements.length > 0) {
      for (const r of replacements) {
        const src = this.life.talent.get(r.source);
        const tgt = this.life.talent.get(r.target);
        const srcName = src ? src.name : `#${r.source}`;
        const tgtName = tgt ? tgt.name : `#${r.target}`;
        this.screens.game.addText(`天赋替换：${srcName} → ${tgtName}`, 2);
        await sleep(800);
      }
    }

    this._running = true;
    this._abort = false;
    await this._gameLoop();
  }

  async _gameLoop() {
    while (this._running && !this._abort) {
      if (this.life.isEnded) break;

      const result = this.life.next();
      if (!result) break;

      // Update stats display
      this.screens.game.render(this.life.propertys, result.age, this.life.getYuan());

      // Display outputs with staggered timing
      for (const output of result.outputs) {
        if (this._abort) return;
        this.screens.game.addEvent(output);
        if (output.type !== 'death') await sleep(600);
      }

      if (result.isEnd) {
        await sleep(500);
        await this._handleEnd(result);
        return;
      }

      // Check for branch decision
      if (this.life.branchPending) {
        const branchData = this.life.branchPending;
        const choice = await this.screens.branch.show(branchData);
        if (this._abort) return;
        const branchOutputs = this.life.resolveBranch(choice);
        if (branchOutputs) {
          for (const bo of branchOutputs) {
            this.screens.game.addEvent(bo);
            await sleep(600);
          }
        }
        this.screens.game.render(this.life.propertys, this.life.age, this.life.getYuan());
      }

      const delay = this.screens.game.autoAdvance(this.life.age);
      await sleep(delay);
    }
  }

  async _handleEnd(result) {
    const deathOutput = result.outputs.find(o => o.type === 'death');
    const yuan = this._calcYuan(result);

    if (deathOutput) {
      this.life.earnYuan(yuan);
      this.share.setDeathCause(deathOutput.cause);
      this.screens.death.show(deathOutput, yuan, this._getNewAchievements(result));
    } else {
      this.life.earnYuan(yuan);
      this.screens.end.show(this.life, yuan, this._getNewAchievements(result));
    }
  }

  async revive() {
    this.screens.death.hide();
    const revived = this.life.revive();
    if (!revived) {
      this.goStart();
      return;
    }
    this._running = true;
    this._abort = false;
    await this._gameLoop();
  }

  async shareDeath() {
    const shared = await this.share.shareDeath();
    if (shared) {
      this.share.markShared();
      const btn = this.container.querySelector('#death-share-btn');
      if (btn) {
        btn.textContent = '✅ 已分享，点击重开';
        btn.onclick = () => this.revive();
      }
    }
  }

  async shareEnd() {
    const shared = await this.share.shareEnd();
    if (shared) this.share.markShared();
  }

  goStart() {
    this._abort = true;
    this._running = false;
    this.container.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    this.screens.branch.hide();
    this.screens.start.show(this.life);
  }

  showShop() {
    const yuan = this.life.getYuan();
    const items = [
      { name: '随机解锁一个天赋', desc: '永久解锁一个未拥有的天赋', cost: 50, action: () => this._buyRandomTalent() },
      { name: '属性+3', desc: '开局额外获得3点属性点', cost: 30, action: () => this._buyPropertyBoost() },
      { name: '重置天赋', desc: '重置所有已解锁天赋', cost: 100, action: () => this._buyTalentReset() },
    ];
    this.screens.start.renderShop(yuan, items, (i) => items[i].action());
  }

  _buyRandomTalent() {
    if (this.life.getYuan() < 50) return false;
    const allTalents = this.life.talent.getAll();
    const unlocked = this.life.getUnlockedTalents();
    const locked = Object.keys(allTalents).filter(id => !unlocked.includes(Number(id)));
    if (locked.length === 0) return false;
    const pick = locked[Math.floor(Math.random() * locked.length)];
    this.store.unlockTalent(Number(pick));
    this.store.addYuan(-50);
    alert(`解锁天赋：${allTalents[pick].name}`);
    return true;
  }

  _buyPropertyBoost() {
    if (this.life.getYuan() < 30) return false;
    let boost = this.store.get('propBoost') || 0;
    this.store.set('propBoost', boost + 3);
    this.store.addYuan(-30);
    alert('下次开局获得 +3 属性点！');
    return true;
  }

  _buyTalentReset() {
    if (this.life.getYuan() < 100) return false;
    this.store.set('unlockedTalents', '[]');
    this.store.addYuan(-100);
    alert('天赋已重置！');
    return true;
  }

  _calcYuan(result) {
    const p = this.life.propertys;
    const age = this.life.age;
    let yuan = Math.max(1, Math.floor(age / 10));
    for (const k of ['CHR', 'INT', 'STR', 'MNY', 'SPR']) {
      if (p[k] > 5) yuan += 1;
      if (p[k] > 10) yuan += 1;
    }
    return yuan;
  }

  _getNewAchievements(result) {
    return (result.outputs || []).filter(o => o.type === 'achievement');
  }
}
