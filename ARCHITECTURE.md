# 人生模拟文字RPG — 架构设计

## 1. 项目概览

纯前端文字人生模拟游戏，GitHub Pages 静态部署。数据驱动架构，零后端。

**核心约束：**
- 零后端，纯静态
- 所有游戏内容由 JSON 数据驱动
- localStorage 持久化
- 分享裂变：死亡复活锁 + 结局解锁锁
- 先无变现，有流量再加

## 2. 项目结构

```
life-rpg-game/
├── index.html              # 入口
├── assets/
│   ├── css/
│   │   └── style.css       # 全局样式
│   └── fonts/              # 字体文件
├── src/
│   ├── index.js            # 入口初始化
│   ├── core/
│   │   ├── Life.js         # 主生命周期（Game Loop）
│   │   ├── Property.js     # 属性系统（5维+状态）
│   │   ├── Event.js        # 事件引擎
│   │   ├── Talent.js       # 天赋引擎
│   │   ├── Condition.js    # 条件解析器
│   │   └── Achieve.js      # 成就系统
│   ├── ui/
│   │   ├── App.js          # 根组件/路由
│   │   ├── StartScreen.js  # 开局界面（天赋选择+属性分配）
│   │   ├── GameScreen.js   # 游戏主界面（人生推进）
│   │   ├── BranchModal.js  # 分支选择弹窗
│   │   ├── DeathScreen.js  # 死亡界面（含分享复活）
│   │   └── EndScreen.js    # 结局界面（含分享解锁）
│   ├── share/
│   │   └── Share.js        # 分享模块（Web Share API + 图片生成）
│   └── storage/
│       └── Storage.js      # localStorage 封装
├── data/
│   ├── age.json            # 每岁事件池
│   ├── events.json         # 事件定义
│   ├── talents.json        # 天赋定义
│   └── achievements.json   # 成就定义
└── .github/
    └── workflows/
        └── deploy.yml      # GitHub Pages 自动部署
```

## 3. 架构分层

```
┌──────────────────────────────────────────┐
│                UI Layer                  │
│  StartScreen  GameScreen  BranchModal    │
│  DeathScreen  EndScreen                  │
└────────────────┬─────────────────────────┘
                 │ 调用
┌────────────────▼─────────────────────────┐
│             Core Layer                   │
│  Life.js (主控制器)                       │
│  ├─ Property.js — 属性数值管理            │
│  ├─ Event.js   — 事件抽取+执行            │
│  ├─ Talent.js  — 天赋效果+条件触发         │
│  ├─ Condition.js — 条件表达式解析          │
│  └─ Achieve.js — 成就检测与解锁            │
└────────────────┬─────────────────────────┘
                 │ 读写
┌────────────────▼─────────────────────────┐
│           Data / Storage Layer           │
│  data/*.json  — 游戏数据                  │
│  Storage.js   — localStorage 持久化       │
└──────────────────────────────────────────┘
```

## 4. 核心模块设计

### 4.1 Life.js — 主循环

```
状态:  INIT → TALENT_SELECT → ALLOCATE → PLAYING → BRANCH → DEAD → END

PLAYING 循环:
  1. age++
  2. 触发该年龄天赋效果（doTalent）
  3. 从 age.json 取该年龄事件池
  4. 按条件过滤+权重随机选事件（doEvent）
  5. 事件执行：扣属性、触发分支
  6. 检查是否死亡 (LIF < 1)
  7. 关键年龄/条件下弹出分支选择
```

### 4.2 Property.js — 属性系统

**5 维属性（-10 ~ 20 范围）：**
- CHR (颜值/魅力)
- INT (智力)
- STR (体质)
- MNY (家境/财富)
- SPR (快乐/精神)

**系统属性：**
- AGE (当前年龄)
- LIF (生命值，0=死亡)
- TLT (已拥有的天赋ID列表)
- EVT (已触发的事件ID列表)

**扩展属性（locaStorage 跨局持久）：**
- ATLT (拥有过的天赋)
- AEVT (触发过的事件)
- ACHV (达成的成就)
- TMS (游戏次数)
- EXT (继承天赋)

### 4.3 Event.js — 事件引擎

事件结构：
```json
{
  "id": 10003,
  "event": "你生了场重病。",
  "postEvent": "家里花了不少钱。",
  "effect": { "MNY": -1, "SPR": -1 },
  "exclude": "STR>6",
  "branch": [
    "TLT?[1001]:10004",
    "STR<2&MNY<3:10000"
  ]
}
```

执行流程：
1. 检查 exclude — 条件满足则跳过
2. 检查 include — 条件不满足则跳过
3. 检查 branch — 从分支列表依次匹配，命中则走分支事件
4. 无分支或分支不命中 → 执行 effect 和 postEvent

### 4.4 Condition.js — 条件解析

支持的表达式：
- `STR>5` — 属性比较（> < >= <= = !=）
- `AGE?[18]` — 年龄检测（=18岁）
- `AGE?[18,30]` — 年龄在区间内
- `TLT?[1003,1004]` — 拥有指定天赋
- `EVT?[10007]` — 触发过指定事件
- `(STR>5)&(MNY>3)` — 与组合
- `(CHR>5)|(INT>5)` — 或组合

## 5. 数据流

### 开局流程
```
用户打开页面 → App.js 渲染
  → 检测 localStorage 是否有「继承天赋」
    → 有则解锁额外天赋(上一世分享获得)
  → StartScreen 展示随机天赋池
  → 用户选3个天赋
  → 分配初始属性点 (20点基础 + 天赋加成)
  → Life.start() 启动游戏
```

### 游戏循环
```
Life.next()
  → Property.ageNext() → age+1, 取该岁事件池+天赋列表
  → doTalent(天赋列表) → 触发条件天赋效果
  → random(事件池) → 按权重+条件过滤抽事件
  → doEvent(eventId) → 执行事件(属性变化+分支)
  → 检查 isEnd()
    → 是 → DeathScreen / EndScreen
    → 否 → 继续
  → 检查是否有分支选项
    → 是 → BranchModal 弹出让用户选
```

### 分享流程
```
死亡 → DeathScreen 展示
  → 点击「分享复活」 → Share.share()
    → 尝试 Web Share API
    → 降级: 复制链接 + 生成分享图(Canvas)
  → 分享成功 → LIF+1 → 继续游戏

寿终 → EndScreen 展示生平
  → 点击「分享解锁下一世」 → Share.share()
  → 分享成功 → localStorage 标记解锁天赋
  → 点击「再活一世」 → 回到 StartScreen（带解锁内容）
```

## 6. 数据文件设计

### 6.1 age.json（每岁事件池）

```json
{
  "0": {
    "event": ["10001*110", "10002*100", "10110"],
    "talent": []
  },
  "1": {
    "event": ["10009*10", "10010*10", "10011"],
    "talent": []
  },
  "18": {
    "event": ["10500", "10501", "10502*2"],
    "talent": [1007, 1060]
  }
}
```

- key 为年龄
- event: 事件ID数组，`*N` 为权重倍数
- talent: 该岁会触发的天赋ID列表（按天赋的条件触发）

### 6.2 events.json（事件定义）

```json
{
  "10003": {
    "id": 10003,
    "event": "事件文案",
    "postEvent": "事后补充文案",
    "effect": { "SPR": -1, "MNY": -1 },
    "exclude": "STR>6",
    "include": "INT>3",
    "branch": [
      ["TLT?[1001]", 10004],
      ["STR<2&MNY<3", 10000]
    ],
    "grade": 0
  }
}
```

- `event`: 主要文案（支持 `{age}` `{charm}` 变量注入）
- `postEvent`: 补充文案
- `effect`: 属性变化键值对
- `exclude` / `include`: 条件表达式，控制谁能触发
- `branch`: 条件→跳转事件ID数组，顺序匹配
- `grade`: 品质（影响UI显示色彩）

### 6.3 talents.json（天赋定义）

```json
{
  "1001": {
    "id": 1001,
    "name": "天赋名",
    "description": "描述",
    "grade": 0,
    "effect": { "SPR": 1 },
    "condition": "AGE?[18]",
    "exclude": ["1002", "1003"],
    "status": 2
  }
}
```

- `grade`: 0=白 1=蓝 2=紫 3=橙
- `effect`: 条件满足时触发的属性变化
- `condition`: 触发条件的表达式
- `exclude`: 互斥天赋ID
- `status`: 初始属性点修正

## 7. 分享模块设计

```
Share.js 职责:
├── canShare()        — 检测是否支持 Web Share API
├── share(options)    — 主要分享入口
│   ├── try Web Share API (移动端)
│   └── fallback: 复制链接到剪贴板
├── generateImage()   — Canvas 绘制分享图
│   ├── 死亡分享图: 「我活到了XX岁，来挑战！」
│   └── 结局分享图: 「我的人生评分: XXX」
└── onShareSuccess()  — 回调处理（复活/解锁）
```

分享触发点：
- **死亡**：LIF=0 → 弹出死亡报告 → 「分享复活」按钮 → 分享成功 → LIF=1 继续
- **结局**：正常寿终 → 展示生平+评分 → 「分享解锁下一世」 → 分享成功 → localStorage 存解锁标记

### URL 设计（适合分享）

```
https://[你的域名]/?from=share_xxx
```

通过 URL 参数区分分享来源，方便统计（可选）。

## 8. 部署

GitHub Actions 自动部署到 GitHub Pages：

```
main 分支推送 → build 静态文件 → 部署到 gh-pages 分支
```

## 9. 设计约束

| 约束 | 原因 |
|------|------|
| 零后端 | 免服务器，免运维，零成本 |
| 数据驱动 | 改文案/事件/天赋只需改 JSON，不动代码 |
| localStorage | 纯前端持久化，无数据库 |
| 渐进增强 | 分享功能在无 Web Share API 环境降级为复制链接 |
| 移动优先 | 微信内打开体验优先，适配手机屏幕 |
