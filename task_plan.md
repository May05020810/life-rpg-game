# 人生模拟文字RPG — 任务计划

## Goal
构建纯前端人生模拟文字RPG网页游戏，GitHub Pages部署。都市题材，分享裂变+养成系统，量大体活。

## 约束
- 纯前端，零后端，全静态
- 数据驱动（JSON），改内容不动代码
- GitHub Pages 部署
- 移动优先，微信内可打开

## Phases

### Phase 1: 基础设施 ✅
- [x] 需求规约 (brainstorm)
- [x] 架构设计 (ARCHITECTURE.md)
- [x] 竞品源码分析 (人生重开模拟器)
- [x] 项目目录结构
- [x] package.json + vite.config + index.html
- **Status:** complete

### Phase 2: 核心引擎
- [ ] Condition.js — 条件解析器
- [ ] Property.js — 属性系统
- [ ] Event.js — 事件引擎
- [ ] Talent.js — 天赋引擎
- [ ] Achieve.js — 成就系统
- [ ] Life.js — 主循环控制器
- [ ] Storage.js — localStorage 封装
- **Status:** in_progress

### Phase 3: 数据内容
- [ ] events.json — 400+ 事件定义（都市人生）
- [ ] talents.json — 50 天赋
- [ ] age.json — 0-80岁事件池
- [ ] achievements.json — 40 成就
- **Status:** pending

### Phase 4: UI 层
- [ ] style.css — 视觉设计（毛玻璃+暗色调+像素风混搭）
- [ ] App.js — 路由/根组件
- [ ] StartScreen.js — 开局界面（天赋选择+属性分配）
- [ ] GameScreen.js — 主游戏界面
- [ ] BranchModal.js — 分支选择
- [ ] DeathScreen.js — 死亡报告
- [ ] EndScreen.js — 结局+分享
- **Status:** pending

### Phase 5: 分享+养成
- [ ] Share.js — 分享模块（Web Share API + 降级）
- [ ] 缘系统——跨局养成数据流
- [ ] 分享复活锁逻辑
- [ ] 结局分享解锁逻辑
- **Status:** pending

### Phase 6: 部署上线
- [ ] GitHub Actions 自动部署
- [ ] GitHub Pages 配置
- [ ] 自定义域名（可选）
- **Status:** pending

## Decisions
| Decision | Rationale |
|----------|-----------|
| 都市人生题材 | 共鸣感强，易传播 |
| 碎片化叙事+分支 | 相比竞品增加主动选择 |
| 混合模式 | 自动推进为主+关键节点选择 |
| 组合分享锁 | 死亡复活+结局解锁双保险 |
| 缘系统 | 跨局养成，驱动重复游玩 |
| 先不加变现 | 有流量再加AdSense |
| CSS氛围设计 | 零图片成本，效果好 |
