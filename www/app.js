/* =========================================================
 * 霜原信使 · SnowRunner Android / Web 核心引擎 v2
 * - 图1《部落冲突》暖冬小镇：12座建筑（可自由移动并持久化）
 * - 随机覆雪松树与灌木不可移动：灌木 5 火种清除、树木 10 火种清除
 * - 步数商城：1000 / 3000 / 5000 / 10000 步兑换4款童话冬日树木并自由摆放/移动
 * - 漫步对话框信使 NPC（穿棉袄背邮包）
 * - 20 / 30 / 60 min + 1 min 运动模式：室内加速度计步器 / 室外GPS+融合计步器
 * - Capacitor 原生 Android AudioFocus 外部音乐自动压低/恢复桥接
 * ========================================================= */

(function () {
  'use strict';

  const STORAGE_KEY = 'snowrunner_coc_android_v4';
  const LEGACY_STORAGE_KEY = 'snowrunner_coc_android_v3';

  // ---------------- 1. 建筑、商城树木与剧集配置（40×40 超大雪原地图居中布局 + 升级换形） ----------------
  const BUILDING_DEFS = [
    {
      id: 'lh_1',
      name: '白松湾主灯塔（1号灯塔）',
      shortName: '1号主灯塔',
      gx: 19, gy: 19, size: 3,
      sprite: 'lighthouse_lv3.png',
      spriteUpgraded: 'lighthouse_lv4.png',
      scale: 1.32,
      scaleUpgraded: 1.44,
      upgradeSec: 24 * 3600,
      costEmber: 100,
      desc: '白松湾核心主灯塔，照亮整片霜原小镇。升级耗时 24 小时，消耗 100 暖光火种，升级后进化为双层极光水晶主灯塔！',
      warmthBase: 50,
    },
    { id: 'lh_2', name: '白松湾小灯塔（2号灯塔）', shortName: '2号灯塔', gx: 16, gy: 16, size: 2, sprite: 'small_lighthouse.png', spriteUpgraded: 'small_lighthouse_lv2.png', scale: 0.96, scaleUpgraded: 1.06, upgradeSec: 12 * 3600, costEmber: 70, desc: '北岸指引小灯塔，升级后进化为铜顶金光灯塔。耗时 12 小时，消耗 70 暖光火种。', warmthBase: 18 },
    { id: 'lh_3', name: '白松湾小灯塔（3号灯塔）', shortName: '3号灯塔', gx: 22, gy: 16, size: 2, sprite: 'small_lighthouse.png', spriteUpgraded: 'small_lighthouse_lv2.png', scale: 0.96, scaleUpgraded: 1.06, upgradeSec: 12 * 3600, costEmber: 70, desc: '东北冰湾小灯塔，升级后进化为铜顶金光灯塔。耗时 12 小时，消耗 70 暖光火种。', warmthBase: 18 },
    { id: 'lh_4', name: '白松湾小灯塔（4号灯塔）', shortName: '4号灯塔', gx: 24, gy: 20, size: 2, sprite: 'small_lighthouse.png', spriteUpgraded: 'small_lighthouse_lv2.png', scale: 0.96, scaleUpgraded: 1.06, upgradeSec: 12 * 3600, costEmber: 70, desc: '东侧雪坡小灯塔，升级后进化为铜顶金光灯塔。耗时 12 小时，消耗 70 暖光火种。', warmthBase: 18 },
    { id: 'lh_5', name: '白松湾小灯塔（5号灯塔）', shortName: '5号灯塔', gx: 22, gy: 24, size: 2, sprite: 'small_lighthouse.png', spriteUpgraded: 'small_lighthouse_lv2.png', scale: 0.96, scaleUpgraded: 1.06, upgradeSec: 12 * 3600, costEmber: 70, desc: '南岸码头小灯塔，升级后进化为铜顶金光灯塔。耗时 12 小时，消耗 70 暖光火种。', warmthBase: 18 },
    { id: 'lh_6', name: '白松湾小灯塔（6号灯塔）', shortName: '6号灯塔', gx: 16, gy: 24, size: 2, sprite: 'small_lighthouse.png', spriteUpgraded: 'small_lighthouse_lv2.png', scale: 0.96, scaleUpgraded: 1.06, upgradeSec: 12 * 3600, costEmber: 70, desc: '西南松林小灯塔，升级后进化为铜顶金光灯塔。耗时 12 小时，消耗 70 暖光火种。', warmthBase: 18 },
    { id: 'lh_7', name: '白松湾小灯塔（7号灯塔）', shortName: '7号灯塔', gx: 14, gy: 20, size: 2, sprite: 'small_lighthouse.png', spriteUpgraded: 'small_lighthouse_lv2.png', scale: 0.96, scaleUpgraded: 1.06, upgradeSec: 12 * 3600, costEmber: 70, desc: '西境霜原小灯塔，升级后进化为铜顶金光灯塔。耗时 12 小时，消耗 70 暖光火种。', warmthBase: 18 },
    {
      id: 'windmill_1',
      name: '步数风车',
      shortName: '步数风车',
      gx: 16, gy: 20, size: 2,
      sprite: 'windmill_lv2.png',
      spriteUpgraded: 'windmill_lv3.png',
      scale: 1.08,
      scaleUpgraded: 1.18,
      upgradeSec: 12 * 3600,
      costEmber: 50,
      kind: 'windmill',
      desc: '顶部卡通里程牌实时展示累计路程，升级后进化为金翼钟楼双层大风车！耗时 12 小时，消耗 50 暖光火种。',
      warmthBase: 22,
    },
    {
      id: 'post_1',
      name: '雪松邮局',
      shortName: '雪松邮局',
      gx: 22, gy: 19, size: 2,
      sprite: 'postoffice_lv2.png',
      spriteUpgraded: 'postoffice_lv3.png',
      scale: 1.06,
      scaleUpgraded: 1.16,
      upgradeSec: 12 * 3600,
      costEmber: 50,
      kind: 'post',
      desc: '发布每日送信与步行任务，升级后进化为皇家钟塔大邮局！耗时 12 小时，消耗 50 暖光火种。',
      warmthBase: 24,
    },
    {
      id: 'tea_1',
      name: '暖炉茶屋',
      shortName: '暖炉茶屋',
      gx: 19, gy: 23, size: 2,
      sprite: 'teahouse_lv2.png',
      spriteUpgraded: 'teahouse_lv3.png',
      scale: 1.05,
      scaleUpgraded: 1.16,
      upgradeSec: 12 * 3600,
      costEmber: 50,
      kind: 'teahouse',
      desc: '冬日热可可茶屋，升级后进化为双层彩窗壁炉雪屋！耗时 12 小时，消耗 50 暖光火种。',
      warmthBase: 24,
    },
    {
      id: 'greenhouse_1',
      name: '极光星尘温室',
      shortName: '极光星尘温室',
      gx: 19, gy: 15, size: 2,
      sprite: 'greenhouse_lv2.png',
      spriteUpgraded: 'greenhouse_lv3.png',
      scale: 1.06,
      scaleUpgraded: 1.16,
      upgradeSec: 12 * 3600,
      costEmber: 50,
      kind: 'greenhouse',
      desc: '汇聚北境极光微粒，升级后进化为皇冠水晶极光穹顶温室！耗时 12 小时，消耗 50 暖光火种。',
      warmthBase: 26,
    },
    {
      id: 'brazier_1',
      name: '驱雾火盆塔',
      shortName: '驱雾火盆塔',
      gx: 20, gy: 21, size: 2,
      sprite: 'brazier_lv2.png',
      spriteUpgraded: 'brazier_lv3.png',
      scale: 0.98,
      scaleUpgraded: 1.1,
      upgradeSec: 12 * 3600,
      costEmber: 50,
      kind: 'brazier',
      ratePerHour: 5,
      maxStore: 60,
      desc: '每小时自动生成 5 个暖光火种，升级后进化为金石符文烈焰圣塔且产速提升！耗时 12 小时，消耗 50 暖光火种。',
      warmthBase: 25,
    },
  ];

  function getBuildingVisual(def, level) {
    if (level >= 2 && def.spriteUpgraded) {
      return { sprite: def.spriteUpgraded, scale: def.scaleUpgraded || def.scale || 1 };
    }
    return { sprite: def.sprite, scale: def.scale || 1 };
  }

  // 步数商城：1000 / 3000 / 5000 / 10000 步兑换4款童话冬日树木
  const SHOP_TREES = [
    {
      id: 'tree_birch',
      name: '糖霜白桦树',
      priceSteps: 1000,
      sprite: 'tree_birch.png',
      scale: 1.08,
      warmth: 10,
      desc: '白桦枝头挂着暖冬小星灯，轻盈点缀雪原小道。',
    },
    {
      id: 'tree_berry_pine',
      name: '暖冬浆果圣诞松',
      priceSteps: 3000,
      sprite: 'tree_berry_pine.png',
      scale: 1.15,
      warmth: 25,
      desc: '缀满红冬青浆果与金色星星的节日童话松树。',
    },
    {
      id: 'tree_frost_sakura',
      name: '冰晶樱花雪树',
      priceSteps: 5000,
      sprite: 'tree_frost_sakura.png',
      scale: 1.22,
      warmth: 45,
      desc: '冰晶与粉樱交织的冬日花树，散发柔和柔光。',
    },
    {
      id: 'tree_aurora_ancient',
      name: '极光星愿古树',
      priceSteps: 10000,
      sprite: 'tree_aurora_ancient.png',
      scale: 1.38,
      warmth: 90,
      desc: '流淌翡翠与紫罗兰极光的传奇古树，照耀白松湾。',
    },
  ];

  // 野生障碍清除消耗（灌木 5 火种 / 树木 10 火种 / 积雪圆石 5 火种）
  const WILD_CLEAR_COST = {
    bush: 5,
    pine: 10,
    rock: 5,
  };

  const COURIER_LINES = [
    '这雪真大呀！',
    '还有几封信就送完了~',
    '棉袄裹紧点，冷风吹过来啦！',
    '白松湾的灯塔亮着真暖和。',
    '驱雾火盆塔又有火种啦，记得点泡泡收哦！',
    '步数风车转得越来越欢快啦~',
    '点击建筑就能自由搬家重新规划小镇哦！',
    '野生灌木 5 火种、野生松树 10 火种就能清掉~',
    '步数商城里新上了糖霜白桦和极光古树！',
    '听说极光星尘能让升级快两倍呢！',
    '暖炉茶屋飘来热可可的香味啦~',
    '今天也要稳稳走出好心情呀！',
  ];

  const QUEST_DEFS = [
    { id: 'q_collect', title: '收取一次驱雾火盆塔的暖光火种', target: 1, metric: 'collectCount', rewardEmber: 35, rewardStar: 1 },
    { id: 'q_steps_500', title: '今日自主步行达到 500 步', target: 500, metric: 'todaySteps', rewardEmber: 60, rewardStar: 2 },
    { id: 'q_run_1', title: '完成 1 次霜原送信旅程（任意时长）', target: 1, metric: 'runsDone', rewardEmber: 90, rewardStar: 3 },
    { id: 'q_upgrade_1', title: '启动 1 座小镇建筑的升级工程', target: 1, metric: 'upgradesStarted', rewardEmber: 70, rewardStar: 2 },
    { id: 'q_boost_1', title: '使用极光星尘进行 1 次 2 倍速加速', target: 1, metric: 'boostsUsed', rewardEmber: 50, rewardStar: 2 },
  ];

  const EPISODES = [
    {
      id: 'ep01',
      title: '第 1 集 · 熄灭的 3 号灯塔',
      ambient: './assets/audio/ambience/amb_snow_wind.mp3',
      clips: [
        { p: 0.02, role: '林岚', tag: '出发启程', text: '07号信使，这里是白松湾总台。3号小灯塔刚刚断联，戴好耳机，顺着雪原小道慢慢热身吧。', file: './assets/audio/ep01/ep01_01_open.mp3' },
        { p: 0.20, role: '老陈', tag: '邮局叮嘱', text: '邮包里多塞了两块热姜糖。别急着冲，脚步稳下来，步数风车才会转得最舒服。', file: './assets/audio/ep01/ep01_02_pickup.mp3' },
        { p: 0.44, role: '小雪', tag: '雪怪预警', yeti: true, text: '滴滴——短波插播！前方雪坡有毛茸茸的雪怪脚印靠近，可以稍微加快步频甩开它哦！', file: './assets/audio/ep01/ep01_03_yeti_alert.mp3' },
        { p: 0.56, role: '小雪', tag: '雪原追逐', text: '稳住呼吸和节奏，风雪把松树压出了白绒帽，你离 3 号灯塔越来越近啦！', file: './assets/audio/ep01/ep01_04_yeti_mid.mp3' },
        { p: 0.64, role: '小雪', tag: '甩开雪怪', yetiSuccess: true, text: '太棒啦！雪怪被甩在雪雾后面了，给你记上 2 颗亮闪闪的极光星尘！', file: './assets/audio/ep01/ep01_05_yeti_safe.mp3' },
        { p: 0.64, role: '林岚', tag: '暖光护航', yetiFallback: true, text: '没关系，我已经发射暖光信号弹把雪怪引开了，零惩罚，你按自己舒服的步速继续走就好。', file: './assets/audio/ep01/ep01_05_yeti_flare.mp3' },
        { p: 0.88, role: '林岚', tag: '灯塔重燃', text: '3号灯塔的暖黄灯光重新亮起来了！放慢脚步调整呼吸，带着暖光火种回白松湾吧。', file: './assets/audio/ep01/ep01_06_climax_end.mp3' },
      ],
    },
    {
      id: 'ep02',
      title: '第 2 集 · 雪松林里的旧邮筒',
      ambient: './assets/audio/ambience/amb_fireplace_tea.mp3',
      clips: [
        { p: 0.02, role: '老陈', tag: '雪松古道', text: '今天咱们去西边雪松林找那个老邮筒，里面躺着去年冬天还没寄出的明信片。', file: './assets/audio/ep02/ep02_01_open.mp3' },
        { p: 0.22, role: '小雪', tag: '拾取物资', text: '林间风声有点大，我把极光温室的星光频道调亮了一格，陪你一起穿过松林。', file: './assets/audio/ep02/ep02_02_pickup.mp3' },
        { p: 0.46, role: '小雪', tag: '雪怪预警', yeti: true, text: '注意！雪松林拐角处有雪怪在滚大雪球，试试提速 15 秒冲过林间空地吧！', file: './assets/audio/ep02/ep02_03_yeti_alert.mp3' },
        { p: 0.56, role: '小雪', tag: '松林穿梭', text: '脚步很稳哦，穿过这片白松林就能看见老邮筒啦！', file: './assets/audio/ep02/ep02_04_yeti_mid.mp3' },
        { p: 0.62, role: '小雪', tag: '甩开雪怪', yetiSuccess: true, text: '漂亮！大雪球扑了个空，极光星尘已装进你的邮包！', file: './assets/audio/ep02/ep02_05_yeti_safe.mp3' },
        { p: 0.62, role: '林岚', tag: '暖光护航', yetiFallback: true, text: '暖光信号弹已经照亮林间小路，雪怪绕道走啦，稳步向前就好。', file: './assets/audio/ep02/ep02_05_yeti_flare.mp3' },
        { p: 0.88, role: '老陈', tag: '满载而归', text: '明信片都安全收进邮包了，茶屋的炭火正旺着，慢走几步准备回家吧。', file: './assets/audio/ep02/ep02_06_climax_end.mp3' },
      ],
    },
    {
      id: 'ep03',
      title: '第 3 集 · 极光下的冰湖回响',
      ambient: './assets/audio/ambience/amb_bay_aurora.mp3',
      clips: [
        { p: 0.02, role: '林岚', tag: '极光启程', text: '今晚白松湾上空飘起了翡翠色极光，我们沿着冰湖栈道来一场轻松的夜巡。', file: './assets/audio/ep03/ep03_01_open.mp3' },
        { p: 0.24, role: '小雪', tag: '星尘共鸣', text: '冰面把极光倒映得像两条银河，每一步都在给小镇积攒暖光火种哦。', file: './assets/audio/ep03/ep03_02_pickup.mp3' },
        { p: 0.48, role: '小雪', tag: '雪怪预警', yeti: true, text: '冰湖对岸有雪怪踩着滑冰鞋追过来啦！快迈开轻快步伐把它甩开吧！', file: './assets/audio/ep03/ep03_03_yeti_alert.mp3' },
        { p: 0.58, role: '小雪', tag: '极光巡游', text: '极光在头顶舞动，保持轻快的步伐穿过冰湖栈道！', file: './assets/audio/ep03/ep03_04_yeti_mid.mp3' },
        { p: 0.64, role: '小雪', tag: '甩开雪怪', yetiSuccess: true, text: '呼——完美甩开！冰湖极光送你 2 颗极光星尘作为奖励！', file: './assets/audio/ep03/ep03_05_yeti_safe.mp3' },
        { p: 0.64, role: '林岚', tag: '暖光护航', yetiFallback: true, text: '别紧张，暖光灯塔的光束把雪怪吸引去玩雪球了，我们悠闲走完最后一段。', file: './assets/audio/ep03/ep03_05_yeti_flare.mp3' },
        { p: 0.88, role: '林岚', tag: '极光归途', text: '极光正在主灯塔顶上盘旋，辛苦啦 07 号信使，欢迎回到温暖的白松湾。', file: './assets/audio/ep03/ep03_06_climax_end.mp3' },
      ],
    },
  ];

  // ---------------- 2. 状态持久化（含每日步数历史归档） ----------------
  function formatDateKey(d) {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function todayKey() {
    return formatDateKey(new Date());
  }

  function ensureDailyLog(stateObj, key) {
    if (!stateObj.dailyLogs) stateObj.dailyLogs = {};
    if (!stateObj.dailyLogs[key]) {
      stateObj.dailyLogs[key] = { steps: 0, km: 0, runs: 0, indoorSteps: 0, outdoorSteps: 0 };
    }
    return stateObj.dailyLogs[key];
  }

  function createDefaultState() {
    const now = Date.now();
    const buildings = {};
    BUILDING_DEFS.forEach((b) => {
      buildings[b.id] = {
        level: 1,
        gx: b.gx,
        gy: b.gy,
        upgradeEndAt: 0,
        upgradeTotalMs: 0,
        boosted2x: false,
        lastCollectAt: b.kind === 'brazier' ? now - 3600 * 1000 : now,
      };
    });
    const tk = todayKey();
    return {
      dayKey: tk,
      todaySteps: 1200, // 初始 1200 步方便测试兑换，可在统计面板一键归零从0实测
      stepBank: 1200,
      totalKm: 1.28,
      ember: 260,
      stardust: 8,
      collectCount: 0,
      runsDone: 0,
      upgradesStarted: 0,
      boostsUsed: 0,
      claimedQuests: {},
      removedProps: {},
      placedTrees: [],
      dailyLogs: {
        [tk]: { steps: 1200, km: 0.86, runs: 0, indoorSteps: 0, outdoorSteps: 0 },
      },
      buildings,
    };
  }

  function loadState() {
    try {
      let raw = localStorage.getItem(STORAGE_KEY);
      let migrated = false;
      if (!raw) {
        const legacy = localStorage.getItem(LEGACY_STORAGE_KEY);
        if (legacy) { raw = legacy; migrated = true; }
      }
      if (!raw) return createDefaultState();
      const parsed = JSON.parse(raw);
      const def = createDefaultState();
      const merged = Object.assign(def, parsed);
      merged.buildings = Object.assign({}, def.buildings);
      BUILDING_DEFS.forEach((b) => {
        const oldB = (parsed.buildings && parsed.buildings[b.id]) || {};
        merged.buildings[b.id] = Object.assign({}, def.buildings[b.id], oldB);
        if (migrated && typeof oldB.gx === 'number') {
          merged.buildings[b.id].gx = oldB.gx + 6;
          merged.buildings[b.id].gy = oldB.gy + 6;
        }
      });
      merged.removedProps = migrated ? {} : (parsed.removedProps || {});
      merged.placedTrees = Array.isArray(parsed.placedTrees)
        ? parsed.placedTrees.map((t) => (migrated ? Object.assign({}, t, { gx: t.gx + 6, gy: t.gy + 6 }) : t))
        : [];
      merged.dailyLogs = parsed.dailyLogs && typeof parsed.dailyLogs === 'object' ? Object.assign({}, parsed.dailyLogs) : {};
      if (typeof merged.stepBank !== 'number') merged.stepBank = merged.todaySteps || 0;
      const tk = todayKey();
      if (merged.dayKey !== tk) {
        // 跨天时保留历史日记录，今日步数自动归零重新累计
        merged.dayKey = tk;
        merged.todaySteps = 0;
      }
      const todayLog = ensureDailyLog(merged, tk);
      if (todayLog.steps < merged.todaySteps) todayLog.steps = merged.todaySteps;
      return merged;
    } catch (_) {
      return createDefaultState();
    }
  }

  let state = loadState();
  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_) {}
  }

  // ---------------- 3. 原生 Android 外部音乐压低桥接 & 音效 ----------------
  function nativeDuck(enable) {
    try {
      const plugin = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.SnowAudioDuck;
      if (plugin) {
        if (enable && typeof plugin.requestDuck === 'function') plugin.requestDuck();
        if (!enable && typeof plugin.releaseDuck === 'function') plugin.releaseDuck();
      }
    } catch (_) {}
  }

  const SFX_MAP = {
    ui_tap: './assets/sfx/sfx_build_place.mp3',
    ui_collect: './assets/sfx/sfx_collect_ember.mp3',
    town_upgrade: './assets/sfx/sfx_upgrade_done.mp3',
  };
  const sfxCache = {};
  function playSfx(name) {
    try {
      const src = SFX_MAP[name] || `./assets/sfx/${name}.mp3`;
      if (!sfxCache[name]) {
        sfxCache[name] = new Audio(src);
      }
      const a = sfxCache[name];
      a.currentTime = 0;
      a.volume = 0.72;
      a.play().catch(() => {});
    } catch (_) {}
  }

  // ---------------- 4. DOM 与精灵图加载 ----------------
  const $ = (id) => document.getElementById(id);
  const canvas = $('town-canvas');
  const ctx = canvas.getContext('2d');

  const SPRITES = {};
  [
    'lighthouse_lv3.png',
    'lighthouse_lv4.png',
    'small_lighthouse.png',
    'small_lighthouse_lv2.png',
    'windmill_lv2.png',
    'windmill_lv3.png',
    'postoffice_lv2.png',
    'postoffice_lv3.png',
    'teahouse_lv2.png',
    'teahouse_lv3.png',
    'greenhouse_lv2.png',
    'greenhouse_lv3.png',
    'brazier_lv2.png',
    'brazier_lv3.png',
    'courier_npc.png',
    'snowy_pine.png',
    'tree_birch.png',
    'tree_berry_pine.png',
    'tree_frost_sakura.png',
    'tree_aurora_ancient.png',
  ].forEach((f) => {
    const img = new Image();
    img.src = `./assets/sprites/${f}`;
    SPRITES[f] = img;
  });

  // ---------------- 5. 2.5D 等距暖冬小镇画布 & 相机（40×40 超大雪原大地图） ----------------
  const GRID = 40;
  const TILE_W = 86;
  const TILE_H = 44;

  const cam = { x: 0, y: 0, zoom: 0.78, minZoom: 0.26, maxZoom: 1.9 };

  function isoToWorld(gx, gy) {
    return {
      x: (gx - gy) * (TILE_W / 2),
      y: (gx + gy) * (TILE_H / 2),
    };
  }

  function worldToScreen(wx, wy) {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    return {
      x: (wx - cam.x) * cam.zoom + w / 2,
      y: (wy - cam.y) * cam.zoom + h / 2,
    };
  }

  function screenToWorld(sx, sy) {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    return {
      x: (sx - w / 2) / cam.zoom + cam.x,
      y: (sy - h / 2) / cam.zoom + cam.y,
    };
  }

  function screenToGrid(sx, sy) {
    const wPos = screenToWorld(sx, sy);
    const gx = (wPos.x / (TILE_W / 2) + wPos.y / (TILE_H / 2)) / 2;
    const gy = (wPos.y / (TILE_H / 2) - wPos.x / (TILE_W / 2)) / 2;
    return { gx: Math.floor(gx), gy: Math.floor(gy) };
  }

  function centerCameraOnMain() {
    const mainPos = state.buildings.lh_1;
    const center = isoToWorld(mainPos.gx + 1.5, mainPos.gy + 1.5);
    cam.x = center.x;
    cam.y = center.y - 12;
  }

  // 随机生成野生雪松、灌木与圆石（占整格 1x1，不可移动，仅可消耗暖光火种清除）
  function isInitialTileBlocked(tx, ty) {
    for (const b of BUILDING_DEFS) {
      if (tx >= b.gx && tx < b.gx + b.size && ty >= b.gy && ty < b.gy + b.size) return true;
    }
    if (tx === 20 || ty === 20) return true;
    return false;
  }

  const WILD_PROPS = [];
  (function generateWildProps() {
    let seed = 20261213;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      return seed / 4294967296;
    };
    const used = new Set();
    const tryAdd = (type, count, prefix) => {
      let idx = 0;
      for (let tries = 0; tries < 1600 && idx < count; tries++) {
        const gx = Math.floor(rand() * GRID);
        const gy = Math.floor(rand() * GRID);
        const key = `${gx},${gy}`;
        if (used.has(key) || isInitialTileBlocked(gx, gy)) continue;
        used.add(key);
        WILD_PROPS.push({
          id: `${prefix}_${idx}`,
          type,
          gx,
          gy,
          scale: 0.82 + rand() * 0.3,
          swayPhase: rand() * Math.PI * 2,
        });
        idx += 1;
      }
    };
    tryAdd('pine', 66, 'wild_pine');
    tryAdd('bush', 54, 'wild_bush');
    tryAdd('rock', 20, 'wild_rock');
  })();

  // 碰撞检测：检查 [gx..gx+size-1, gy..gy+size-1] 是否可放置
  function canPlaceRect(gx, gy, size, ignoreBuildingId, ignoreTreeUid) {
    if (gx < 0 || gy < 0 || gx + size > GRID || gy + size > GRID) return false;

    // 1. 其他建筑
    for (const b of BUILDING_DEFS) {
      if (b.id === ignoreBuildingId) continue;
      const st = state.buildings[b.id];
      const overlap =
        gx < st.gx + b.size &&
        gx + size > st.gx &&
        gy < st.gy + b.size &&
        gy + size > st.gy;
      if (overlap) return false;
    }
    // 2. 未清除的野生树木/灌木/石头
    for (const p of WILD_PROPS) {
      if (state.removedProps[p.id]) continue;
      if (p.gx >= gx && p.gx < gx + size && p.gy >= gy && p.gy < gy + size) return false;
    }
    // 3. 已种植的商城树木
    for (const t of state.placedTrees) {
      if (t.uid === ignoreTreeUid) continue;
      if (t.gx >= gx && t.gx < gx + size && t.gy >= gy && t.gy < gy + size) return false;
    }
    return true;
  }

  function findNearestFreeTile(startGx, startGy, size) {
    for (let r = 0; r < GRID; r++) {
      for (let dx = -r; dx <= r; dx++) {
        for (let dy = -r; dy <= r; dy++) {
          const x = startGx + dx;
          const y = startGy + dy;
          if (canPlaceRect(x, y, size, null, null)) return { gx: x, gy: y };
        }
      }
    }
    return { gx: 1, gy: 1 };
  }

  // 雪花、冷风与漫步信使
  const SNOWFLAKES = Array.from({ length: 78 }, () => ({
    x: Math.random(),
    y: Math.random(),
    r: 1.4 + Math.random() * 2.8,
    vx: -0.055 - Math.random() * 0.07,
    vy: 0.045 + Math.random() * 0.075,
    alpha: 0.45 + Math.random() * 0.5,
  }));

  const WIND_STREAKS = Array.from({ length: 10 }, () => ({
    x: Math.random(),
    y: Math.random(),
    len: 70 + Math.random() * 110,
    speed: 0.24 + Math.random() * 0.22,
    alpha: 0.14 + Math.random() * 0.18,
  }));

  const COURIER_WAYPOINTS = [
    { gx: 18.4, gy: 20.5 },
    { gx: 21.6, gy: 20.8 },
    { gx: 22.4, gy: 22.6 },
    { gx: 19.6, gy: 22.4 },
    { gx: 17.8, gy: 22.5 },
    { gx: 17.8, gy: 18.5 },
    { gx: 21.5, gy: 18.2 },
    { gx: 20.3, gy: 17.4 },
  ];
  const courier = {
    gx: 18.6, gy: 21.6, wpIdx: 1, facing: 1, bobPhase: 0,
    pauseUntil: 0,
    speech: COURIER_LINES[0],
    speechUntil: Date.now() + 5200,
    nextSpeechAt: Date.now() + 7000,
    lineIdx: 0,
    screenRect: null,
  };

  function triggerCourierSpeech(forceNext) {
    courier.lineIdx = forceNext
      ? (courier.lineIdx + 1) % COURIER_LINES.length
      : Math.floor(Math.random() * COURIER_LINES.length);
    courier.speech = COURIER_LINES[courier.lineIdx];
    const now = Date.now();
    courier.speechUntil = now + 4800;
    courier.nextSpeechAt = now + 6200 + Math.random() * 2600;
  }

  // ---------------- 6. 移动建筑 / 清除障碍 / 步数商城种植逻辑 ----------------
  let selectedTarget = null; // { kind: 'building'|'wild'|'shop_tree', id }
  let placementMode = null;  // { kind: 'move_building'|'buy_tree'|'move_tree', id, shopId, size, gx, gy, sprite, scale, name, priceSteps }

  function enterMoveBuilding(id) {
    const def = BUILDING_DEFS.find((b) => b.id === id);
    const st = state.buildings[id];
    if (!def || !st) return;
    const vis = getBuildingVisual(def, st.level);
    closeSheet();
    placementMode = {
      kind: 'move_building',
      id,
      size: def.size,
      gx: st.gx,
      gy: st.gy,
      sprite: vis.sprite,
      scale: vis.scale,
      name: def.shortName,
    };
    showPlacementBar(`✋ 移动「${def.shortName}」：直接拖动建筑到绿色空地，点模型上方 ✓ 确定`);
  }

  function enterMoveShopTree(uid) {
    const t = state.placedTrees.find((x) => x.uid === uid);
    if (!t) return;
    const def = SHOP_TREES.find((s) => s.id === t.shopId);
    closeSheet();
    placementMode = {
      kind: 'move_tree',
      id: uid,
      shopId: t.shopId,
      size: 1,
      gx: t.gx,
      gy: t.gy,
      sprite: def.sprite,
      scale: def.scale,
      name: def.name,
    };
    showPlacementBar(`✋ 移动「${def.name}」：直接拖动树木到绿色空地，点模型上方 ✓ 确定`);
  }

  function enterBuyShopTree(shopId) {
    const def = SHOP_TREES.find((s) => s.id === shopId);
    if (!def) return;
    if (state.stepBank < def.priceSteps) {
      showToast(`步数不足！需要 ${def.priceSteps.toLocaleString()} 步（当前可用 ${state.stepBank.toLocaleString()} 步）`);
      return;
    }
    $('modal-shop').classList.add('hidden');
    closeSheet();
    const centerGrid = screenToGrid(canvas.clientWidth / 2, canvas.clientHeight / 2);
    const start = findNearestFreeTile(
      Math.max(1, Math.min(GRID - 2, centerGrid.gx)),
      Math.max(1, Math.min(GRID - 2, centerGrid.gy)),
      1
    );
    placementMode = {
      kind: 'buy_tree',
      shopId: def.id,
      size: 1,
      gx: start.gx,
      gy: start.gy,
      sprite: def.sprite,
      scale: def.scale,
      name: def.name,
      priceSteps: def.priceSteps,
    };
    showPlacementBar(`🌲 种植「${def.name}」(${def.priceSteps}步)：直接拖动树木，点模型上方 ✓ 确定`);
  }

  function showPlacementBar(text) {
    $('placement-hint').textContent = text;
    $('placement-bar').classList.remove('hidden');
    $('floating-place-ctrl').classList.remove('hidden');
  }

  function cancelPlacement() {
    placementMode = null;
    ghostScreenRect = null;
    $('placement-bar').classList.add('hidden');
    $('floating-place-ctrl').classList.add('hidden');
  }

  function confirmPlacement() {
    if (!placementMode) return;
    const pm = placementMode;
    const ignoreB = pm.kind === 'move_building' ? pm.id : null;
    const ignoreT = pm.kind === 'move_tree' ? pm.id : null;
    if (!canPlaceRect(pm.gx, pm.gy, pm.size, ignoreB, ignoreT)) {
      showToast('此处有障碍或与其他建筑重叠，请点击空地（绿色格子）！');
      return;
    }

    if (pm.kind === 'move_building') {
      state.buildings[pm.id].gx = pm.gx;
      state.buildings[pm.id].gy = pm.gy;
      saveState();
      playSfx('town_upgrade');
      showToast(`✓ 已将「${pm.name}」移动到新位置！`);
    } else if (pm.kind === 'move_tree') {
      const t = state.placedTrees.find((x) => x.uid === pm.id);
      if (t) { t.gx = pm.gx; t.gy = pm.gy; }
      saveState();
      playSfx('ui_collect');
      showToast(`✓ 已移动「${pm.name}」！`);
    } else if (pm.kind === 'buy_tree') {
      if (state.stepBank < pm.priceSteps) {
        showToast('可用步数不足，无法兑换！');
        cancelPlacement();
        return;
      }
      state.stepBank -= pm.priceSteps;
      state.placedTrees.push({
        uid: `st_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
        shopId: pm.shopId,
        gx: pm.gx,
        gy: pm.gy,
      });
      saveState();
      playSfx('town_upgrade');
      showToast(`🎉 已消耗 ${pm.priceSteps.toLocaleString()} 步种下「${pm.name}」！`);
      updateHud();
    }
    cancelPlacement();
  }

  function clearWildObstacle(propId) {
    const p = WILD_PROPS.find((x) => x.id === propId);
    if (!p || state.removedProps[propId]) return;
    const cost = WILD_CLEAR_COST[p.type] || 5;
    if (state.ember < cost) {
      showToast(`暖光火种不足！清除需要 ${cost} 个暖光火种。`);
      return;
    }
    state.ember -= cost;
    state.removedProps[propId] = true;
    saveState();
    playSfx('ui_collect');
    const label = p.type === 'pine' ? '野生覆雪松树' : p.type === 'bush' ? '野生覆雪灌木' : '积雪圆石';
    showToast(`🔥 已消耗 ${cost} 暖光火种清除「${label}」，腾出空地！`);
    closeSheet();
    updateHud();
  }

  // ---------------- 7. 建筑产出、升级与2倍速加速逻辑 ----------------
  function getBrazierReadyEmber() {
    const def = BUILDING_DEFS.find((b) => b.id === 'brazier_1');
    const st = state.buildings.brazier_1;
    const elapsedHrs = Math.max(0, (Date.now() - (st.lastCollectAt || Date.now())) / 3600000);
    const rate = def.ratePerHour + (st.level - 1);
    return Math.min(def.maxStore, Math.floor(elapsedHrs * rate));
  }

  function formatDuration(sec) {
    sec = Math.max(0, Math.ceil(sec));
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const s = sec % 60;
    if (h > 0) return `${h}时${String(m).padStart(2, '0')}分${String(s).padStart(2, '0')}秒`;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  function checkUpgradesCompletion() {
    const now = Date.now();
    let changed = false;
    for (const def of BUILDING_DEFS) {
      const st = state.buildings[def.id];
      if (st.upgradeEndAt > 0 && now >= st.upgradeEndAt) {
        st.upgradeEndAt = 0;
        st.upgradeTotalMs = 0;
        st.boosted2x = false;
        st.level += 1;
        changed = true;
        playSfx('town_upgrade');
        showToast(`🎉 ${def.name} 升级至 Lv.${st.level}！`);
      }
    }
    if (changed) {
      saveState();
      updateHud();
      if (selectedTarget && selectedTarget.kind === 'building') renderSheet();
    }
  }

  function collectBrazier() {
    const ready = getBrazierReadyEmber();
    if (ready <= 0) {
      showToast('火盆正在积攒暖光火种（每小时生成 5 个）');
      return;
    }
    state.ember += ready;
    state.collectCount += 1;
    state.buildings.brazier_1.lastCollectAt = Date.now();
    saveState();
    playSfx('ui_collect');
    showToast(`🔥 已收取 +${ready} 暖光火种！`);
    updateHud();
    if (selectedTarget && selectedTarget.id === 'brazier_1') renderSheet();
  }

  function startUpgrade(id) {
    const def = BUILDING_DEFS.find((b) => b.id === id);
    const st = state.buildings[id];
    if (!def || !st) return;
    if (st.upgradeEndAt > Date.now()) {
      showToast('该建筑正在升级中，可使用极光星尘 2 倍速加速！');
      return;
    }
    if (state.ember < def.costEmber) {
      showToast(`暖光火种不足！需要 ${def.costEmber} 个。`);
      return;
    }
    state.ember -= def.costEmber;
    st.upgradeTotalMs = def.upgradeSec * 1000;
    st.upgradeEndAt = Date.now() + st.upgradeTotalMs;
    st.boosted2x = false;
    state.upgradesStarted += 1;
    saveState();
    playSfx('town_upgrade');
    showToast(`⚒ ${def.shortName} 开始升级（耗时 ${Math.round(def.upgradeSec / 3600)} 小时）`);
    updateHud();
    renderSheet();
  }

  function boostUpgrade2x(id) {
    const def = BUILDING_DEFS.find((b) => b.id === id);
    const st = state.buildings[id];
    if (!def || !st || st.upgradeEndAt <= Date.now()) return;
    if (state.stardust < 1) {
      showToast('极光星尘不足！完成送信或邮局任务即可获得。');
      return;
    }
    const now = Date.now();
    const remain = st.upgradeEndAt - now;
    state.stardust -= 1;
    st.upgradeEndAt = now + Math.max(1000, Math.floor(remain / 2));
    st.boosted2x = true;
    state.boostsUsed += 1;
    saveState();
    playSfx('ui_collect');
    showToast(`✦ 极光星尘生效！${def.shortName} 升级速度 2 倍加速（剩余时间减半）`);
    updateHud();
    renderSheet();
  }

  // ---------------- 8. 绘制暖冬小镇 ----------------
  let hitBoxes = [];
  let brazierBubbleRect = null;
  let ghostScreenRect = null;

  function drawRoundedRect(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function drawIsoDiamond(gx, gy, span, fill, stroke) {
    const p1 = isoToWorld(gx, gy);
    const p2 = isoToWorld(gx + span, gy);
    const p3 = isoToWorld(gx + span, gy + span);
    const p4 = isoToWorld(gx, gy + span);
    const s1 = worldToScreen(p1.x, p1.y);
    const s2 = worldToScreen(p2.x, p2.y);
    const s3 = worldToScreen(p3.x, p3.y);
    const s4 = worldToScreen(p4.x, p4.y);
    ctx.beginPath();
    ctx.moveTo(s1.x, s1.y);
    ctx.lineTo(s2.x, s2.y);
    ctx.lineTo(s3.x, s3.y);
    ctx.lineTo(s4.x, s4.y);
    ctx.closePath();
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = Math.max(1, cam.zoom); ctx.stroke(); }
  }

  function drawSnowBush(sx, sy, sc) {
    const z = cam.zoom * sc;
    ctx.fillStyle = 'rgba(30, 62, 96, 0.22)';
    ctx.beginPath();
    ctx.ellipse(sx, sy + 5 * z, 22 * z, 11 * z, 0, 0, Math.PI * 2);
    ctx.fill();
    [
      { dx: -10, dy: -2, r: 12, c: '#2f7257' },
      { dx: 10, dy: -1, r: 11, c: '#2a664e' },
      { dx: 0, dy: -8, r: 14, c: '#398667' },
    ].forEach((pf) => {
      ctx.fillStyle = pf.c;
      ctx.beginPath();
      ctx.arc(sx + pf.dx * z, sy + pf.dy * z, pf.r * z, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.fillStyle = '#f2f9ff';
    ctx.beginPath();
    ctx.ellipse(sx, sy - 14 * z, 13 * z, 6.5 * z, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(sx - 9 * z, sy - 8 * z, 7 * z, 4 * z, -0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f05454';
    [[-6, -3], [5, -6], [10, 0]].forEach(([bx, by]) => {
      ctx.beginPath();
      ctx.arc(sx + bx * z, sy + by * z, 2.2 * z, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  function drawSnowRock(sx, sy, sc) {
    const z = cam.zoom * sc;
    ctx.fillStyle = 'rgba(30, 62, 96, 0.22)';
    ctx.beginPath();
    ctx.ellipse(sx, sy + 5 * z, 20 * z, 9 * z, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#7e93a8';
    ctx.beginPath();
    ctx.moveTo(sx - 16 * z, sy + 3 * z);
    ctx.quadraticCurveTo(sx - 14 * z, sy - 14 * z, sx, sy - 16 * z);
    ctx.quadraticCurveTo(sx + 16 * z, sy - 13 * z, sx + 17 * z, sy + 3 * z);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#edf7ff';
    ctx.beginPath();
    ctx.ellipse(sx, sy - 11 * z, 11 * z, 5 * z, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  function renderTown(now, dt) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // 1. 暖冬冰雪天幕渐变
    const bgGrad = ctx.createLinearGradient(0, 0, 0, h);
    bgGrad.addColorStop(0, '#5f90b8');
    bgGrad.addColorStop(0.55, '#8cb8d9');
    bgGrad.addColorStop(1, '#6f9ec2');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    // 2. 18×18 等距冰雪岛屿
    const pTop = worldToScreen(isoToWorld(0, 0).x, isoToWorld(0, 0).y);
    const pRight = worldToScreen(isoToWorld(GRID, 0).x, isoToWorld(GRID, 0).y);
    const pBot = worldToScreen(isoToWorld(GRID, GRID).x, isoToWorld(GRID, GRID).y);
    const pLeft = worldToScreen(isoToWorld(0, GRID).x, isoToWorld(0, GRID).y);
    const cliffH = 26 * cam.zoom;

    ctx.fillStyle = '#4c6c8c';
    ctx.beginPath();
    ctx.moveTo(pLeft.x, pLeft.y);
    ctx.lineTo(pBot.x, pBot.y);
    ctx.lineTo(pBot.x, pBot.y + cliffH);
    ctx.lineTo(pLeft.x, pLeft.y + cliffH);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#3b5875';
    ctx.beginPath();
    ctx.moveTo(pBot.x, pBot.y);
    ctx.lineTo(pRight.x, pRight.y);
    ctx.lineTo(pRight.x, pRight.y + cliffH);
    ctx.lineTo(pBot.x, pBot.y + cliffH);
    ctx.closePath();
    ctx.fill();

    for (let gx = 0; gx < GRID; gx++) {
      for (let gy = 0; gy < GRID; gy++) {
        const isEdge = gx < 4 || gy < 4 || gx >= GRID - 4 || gy >= GRID - 4;
        const isRoad = gx === 20 || gy === 20;
        let fill;
        if (isRoad && !isEdge) fill = (gx + gy) % 2 === 0 ? '#dbe7f2' : '#d0dfee';
        else if (isEdge) fill = (gx + gy) % 2 === 0 ? '#c3dcf0' : '#b7d4eb';
        else fill = (gx + gy) % 2 === 0 ? '#e8f4fc' : '#dff0fa';
        drawIsoDiamond(gx, gy, 1, fill, placementMode ? 'rgba(95, 145, 190, 0.42)' : 'rgba(135, 175, 208, 0.25)');
      }
    }

    // 3. 更新漫步信使（悠闲缓步，到达路点短暂驻足看看雪景）
    if (now >= courier.pauseUntil) {
      const targetWp = COURIER_WAYPOINTS[courier.wpIdx];
      const dx = targetWp.gx - courier.gx;
      const dy = targetWp.gy - courier.gy;
      const dist = Math.hypot(dx, dy);
      if (dist < 0.14) {
        courier.wpIdx = (courier.wpIdx + 1) % COURIER_WAYPOINTS.length;
        courier.pauseUntil = now + 1800 + Math.random() * 1600;
      } else {
        const speed = 0.38 * dt;
        courier.gx += (dx / dist) * speed;
        courier.gy += (dy / dist) * speed;
        const wStep = isoToWorld(dx, dy);
        if (Math.abs(wStep.x) > 0.01) courier.facing = wStep.x >= 0 ? 1 : -1;
        courier.bobPhase += dt * 4.6;
      }
    }
    if (now >= courier.nextSpeechAt) triggerCourierSpeech(false);

    // 4. 按等距深度排序渲染所有对象
    const renderables = [];
    WILD_PROPS.forEach((p) => {
      if (!state.removedProps[p.id]) {
        renderables.push({ depth: p.gx + p.gy + 1, kind: 'wild', data: p });
      }
    });
    state.placedTrees.forEach((t) => {
      if (placementMode && placementMode.kind === 'move_tree' && placementMode.id === t.uid) return;
      renderables.push({ depth: t.gx + t.gy + 1, kind: 'shop_tree', data: t });
    });
    BUILDING_DEFS.forEach((b) => {
      if (placementMode && placementMode.kind === 'move_building' && placementMode.id === b.id) return;
      const st = state.buildings[b.id];
      renderables.push({ depth: st.gx + st.gy + b.size, kind: 'building', data: b, st });
    });
    renderables.push({ depth: courier.gx + courier.gy + 0.5, kind: 'courier', data: courier });
    renderables.sort((a, b) => a.depth - b.depth);

    hitBoxes = [];
    brazierBubbleRect = null;

    for (const item of renderables) {
      if (item.kind === 'wild') {
        const p = item.data;
        const isSel = selectedTarget && selectedTarget.kind === 'wild' && selectedTarget.id === p.id;
        if (isSel) {
          drawIsoDiamond(p.gx, p.gy, 1, 'rgba(255, 120, 90, 0.42)', '#ff6b4a');
        }
        const pos = worldToScreen(isoToWorld(p.gx + 0.5, p.gy + 0.5).x, isoToWorld(p.gx + 0.5, p.gy + 0.5).y);
        if (p.type === 'pine') {
          const img = SPRITES['snowy_pine.png'];
          const sw = 72 * cam.zoom * p.scale;
          const sh = 92 * cam.zoom * p.scale;
          const sway = Math.sin(now * 0.0018 + p.swayPhase) * 2 * cam.zoom;
          ctx.fillStyle = 'rgba(26, 56, 86, 0.2)';
          ctx.beginPath();
          ctx.ellipse(pos.x, pos.y + 4 * cam.zoom, sw * 0.34, sw * 0.15, 0, 0, Math.PI * 2);
          ctx.fill();
          if (img && img.complete && img.naturalWidth > 0) {
            ctx.drawImage(img, pos.x - sw / 2 + sway, pos.y - sh + 12 * cam.zoom, sw, sh);
          }
          hitBoxes.push({ kind: 'wild', id: p.id, x: pos.x - sw / 2, y: pos.y - sh + 12 * cam.zoom, w: sw, h: sh });
        } else if (p.type === 'bush') {
          drawSnowBush(pos.x, pos.y, p.scale);
          const r = 24 * cam.zoom * p.scale;
          hitBoxes.push({ kind: 'wild', id: p.id, x: pos.x - r, y: pos.y - r * 1.1, w: r * 2, h: r * 1.7 });
        } else {
          drawSnowRock(pos.x, pos.y, p.scale);
          const r = 20 * cam.zoom * p.scale;
          hitBoxes.push({ kind: 'wild', id: p.id, x: pos.x - r, y: pos.y - r, w: r * 2, h: r * 1.5 });
        }
      } else if (item.kind === 'shop_tree') {
        const t = item.data;
        const def = SHOP_TREES.find((s) => s.id === t.shopId);
        if (!def) continue;
        const isSel = selectedTarget && selectedTarget.kind === 'shop_tree' && selectedTarget.id === t.uid;
        if (isSel) {
          drawIsoDiamond(t.gx, t.gy, 1, 'rgba(110, 235, 175, 0.45)', '#38d39f');
        }
        const pos = worldToScreen(isoToWorld(t.gx + 0.5, t.gy + 0.5).x, isoToWorld(t.gx + 0.5, t.gy + 0.5).y);
        // 极光古树 / 冰晶樱花柔和光晕
        if (def.id === 'tree_aurora_ancient' || def.id === 'tree_frost_sakura') {
          const glowR = (def.id === 'tree_aurora_ancient' ? 58 : 42) * cam.zoom;
          const rad = ctx.createRadialGradient(pos.x, pos.y - 26 * cam.zoom, 4, pos.x, pos.y - 26 * cam.zoom, glowR);
          rad.addColorStop(0, def.id === 'tree_aurora_ancient' ? 'rgba(115, 255, 216, 0.36)' : 'rgba(255, 192, 224, 0.32)');
          rad.addColorStop(1, 'rgba(255, 255, 255, 0)');
          ctx.fillStyle = rad;
          ctx.beginPath();
          ctx.arc(pos.x, pos.y - 26 * cam.zoom, glowR, 0, Math.PI * 2);
          ctx.fill();
        }
        const img = SPRITES[def.sprite];
        const sw = 80 * cam.zoom * def.scale;
        const aspect = img && img.naturalWidth > 0 ? img.naturalHeight / img.naturalWidth : 1.15;
        const sh = sw * aspect;
        ctx.fillStyle = 'rgba(26, 56, 86, 0.22)';
        ctx.beginPath();
        ctx.ellipse(pos.x, pos.y + 4 * cam.zoom, sw * 0.34, sw * 0.15, 0, 0, Math.PI * 2);
        ctx.fill();
        if (img && img.complete && img.naturalWidth > 0) {
          ctx.drawImage(img, pos.x - sw / 2, pos.y - sh + 12 * cam.zoom, sw, sh);
        }
        hitBoxes.push({ kind: 'shop_tree', id: t.uid, x: pos.x - sw / 2, y: pos.y - sh + 12 * cam.zoom, w: sw, h: sh });
      } else if (item.kind === 'building') {
        const b = item.data;
        const st = item.st;
        const isSel = selectedTarget && selectedTarget.kind === 'building' && selectedTarget.id === b.id;
        const isUpgrading = st.upgradeEndAt > now;

        drawIsoDiamond(
          st.gx, st.gy, b.size,
          isSel ? 'rgba(255, 224, 118, 0.48)' : 'rgba(182, 222, 245, 0.42)',
          isSel ? '#ffd24c' : 'rgba(120, 165, 200, 0.55)'
        );

        const centerW = isoToWorld(st.gx + b.size / 2, st.gy + b.size / 2);
        const pos = worldToScreen(centerW.x, centerW.y);

        if (b.id.startsWith('lh_') || b.kind === 'brazier') {
          const glowR = (b.id === 'lh_1' ? 88 : 54) * cam.zoom;
          const pulse = 0.85 + Math.sin(now * 0.003 + st.gx) * 0.15;
          const rad = ctx.createRadialGradient(pos.x, pos.y - 24 * cam.zoom, 4, pos.x, pos.y - 24 * cam.zoom, glowR);
          rad.addColorStop(0, `rgba(255, 210, 110, ${0.34 * pulse})`);
          rad.addColorStop(1, 'rgba(255, 210, 110, 0)');
          ctx.fillStyle = rad;
          ctx.beginPath();
          ctx.arc(pos.x, pos.y - 24 * cam.zoom, glowR, 0, Math.PI * 2);
          ctx.fill();
        }

        if (isUpgrading && st.boosted2x) {
          const aurR = 62 * cam.zoom;
          const aur = ctx.createRadialGradient(pos.x, pos.y - 20 * cam.zoom, 6, pos.x, pos.y - 20 * cam.zoom, aurR);
          aur.addColorStop(0, 'rgba(195, 128, 255, 0.42)');
          aur.addColorStop(1, 'rgba(126, 224, 255, 0)');
          ctx.fillStyle = aur;
          ctx.beginPath();
          ctx.arc(pos.x, pos.y - 20 * cam.zoom, aurR, 0, Math.PI * 2);
          ctx.fill();
        }

        const vis = getBuildingVisual(b, st.level);
        const img = SPRITES[vis.sprite];
        const baseW = (b.size === 3 ? 176 : 120) * cam.zoom * vis.scale;
        const aspect = img && img.naturalWidth > 0 ? img.naturalHeight / img.naturalWidth : 1.05;
        const drawH = baseW * aspect;
        const drawX = pos.x - baseW / 2;
        const drawY = pos.y - drawH + (b.size === 3 ? 34 : 24) * cam.zoom;

        // Lv.2+ 升级进化后的暖金星光环绕特效
        if (st.level >= 2) {
          const evoR = (b.size === 3 ? 82 : 56) * cam.zoom;
          const evoGrad = ctx.createRadialGradient(pos.x, pos.y - 26 * cam.zoom, 6, pos.x, pos.y - 26 * cam.zoom, evoR);
          evoGrad.addColorStop(0, st.level >= 3 ? 'rgba(130, 255, 224, 0.36)' : 'rgba(255, 222, 128, 0.32)');
          evoGrad.addColorStop(1, 'rgba(255, 222, 128, 0)');
          ctx.fillStyle = evoGrad;
          ctx.beginPath();
          ctx.arc(pos.x, pos.y - 26 * cam.zoom, evoR, 0, Math.PI * 2);
          ctx.fill();
        }

        if (img && img.complete && img.naturalWidth > 0) {
          ctx.drawImage(img, drawX, drawY, baseW, drawH);
        }

        // Lv.2+ 飘浮金色小星光粒子
        if (st.level >= 2) {
          for (let sp = 0; sp < (st.level >= 3 ? 4 : 2); sp++) {
            const ang = now * 0.0018 + sp * 1.9 + st.gx;
            const sxp = pos.x + Math.cos(ang) * (baseW * 0.38);
            const syp = drawY + drawH * 0.36 + Math.sin(ang * 1.3) * 14 * cam.zoom;
            ctx.fillStyle = st.level >= 3 ? 'rgba(160, 255, 232, 0.92)' : 'rgba(255, 236, 150, 0.92)';
            ctx.beginPath();
            ctx.arc(sxp, syp, 2.4 * cam.zoom, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        hitBoxes.push({ kind: 'building', id: b.id, x: drawX, y: drawY, w: baseW, h: drawH });

        if (cam.zoom >= 0.65) {
          const label = `${b.shortName} Lv.${st.level}`;
          ctx.font = `800 ${Math.round(11 * Math.min(cam.zoom, 1.2))}px "PingFang SC","Microsoft YaHei",sans-serif`;
          const tw = ctx.measureText(label).width + 14;
          const th = 19;
          const lx = pos.x - tw / 2;
          const ly = pos.y + 8 * cam.zoom;
          drawRoundedRect(lx, ly, tw, th, 9);
          ctx.fillStyle = isSel ? 'rgba(255, 200, 62, 0.95)' : 'rgba(20, 36, 56, 0.78)';
          ctx.fill();
          ctx.strokeStyle = 'rgba(255,255,255,0.45)';
          ctx.lineWidth = 1;
          ctx.stroke();
          ctx.fillStyle = isSel ? '#3a2204' : '#ffffff';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(label, pos.x, ly + th / 2 + 0.5);
        }

        if (b.kind === 'windmill') {
          const kmText = `🌀 已走 ${state.totalKm.toFixed(2)} km`;
          ctx.font = '900 12px "PingFang SC","Microsoft YaHei",sans-serif';
          const bw = ctx.measureText(kmText).width + 20;
          const bh = 26;
          const bx = pos.x - bw / 2;
          const by = drawY - 22;
          drawRoundedRect(bx, by, bw, bh, 12);
          ctx.fillStyle = '#fff5d6';
          ctx.fill();
          ctx.strokeStyle = '#c97b28';
          ctx.lineWidth = 2.4;
          ctx.stroke();
          ctx.fillStyle = '#6c3807';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(kmText, pos.x, by + bh / 2 + 0.5);
        }

        if (b.kind === 'brazier') {
          const ready = getBrazierReadyEmber();
          if (ready > 0) {
            const floatY = Math.sin(now * 0.005) * 4;
            const bubbleText = `🔥 +${ready}`;
            ctx.font = '900 13px "PingFang SC","Microsoft YaHei",sans-serif';
            const bw = ctx.measureText(bubbleText).width + 22;
            const bh = 30;
            const bx = pos.x - bw / 2;
            const by = drawY - 30 + floatY;
            drawRoundedRect(bx, by, bw, bh, 15);
            ctx.fillStyle = '#ffcf48';
            ctx.fill();
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 2.4;
            ctx.stroke();
            ctx.fillStyle = '#5a2600';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(bubbleText, pos.x, by + bh / 2 + 0.5);
            brazierBubbleRect = { x: bx - 6, y: by - 6, w: bw + 12, h: bh + 12 };
          }
        }

        if (isUpgrading) {
          const remainSec = (st.upgradeEndAt - now) / 1000;
          const ratio = Math.max(0.05, Math.min(1, 1 - (st.upgradeEndAt - now) / Math.max(1, st.upgradeTotalMs)));
          const barW = 92;
          const barH = 12;
          const bx = pos.x - barW / 2;
          const by = drawY - 12;
          drawRoundedRect(bx, by, barW, barH, 6);
          ctx.fillStyle = 'rgba(18, 28, 44, 0.85)';
          ctx.fill();
          drawRoundedRect(bx + 1.5, by + 1.5, (barW - 3) * ratio, barH - 3, 5);
          ctx.fillStyle = st.boosted2x ? '#c678ff' : '#ffd24c';
          ctx.fill();
          const tText = `${st.boosted2x ? '✦2x ' : '⚒ '}${formatDuration(remainSec)}`;
          ctx.font = '900 11px "PingFang SC","Microsoft YaHei",sans-serif';
          ctx.fillStyle = '#ffffff';
          ctx.strokeStyle = 'rgba(14, 24, 40, 0.9)';
          ctx.lineWidth = 3;
          ctx.textAlign = 'center';
          ctx.strokeText(tText, pos.x, by - 5);
          ctx.fillText(tText, pos.x, by - 5);
        }
      } else if (item.kind === 'courier') {
        const pos = worldToScreen(isoToWorld(courier.gx, courier.gy).x, isoToWorld(courier.gx, courier.gy).y);
        const bob = Math.abs(Math.sin(courier.bobPhase)) * 5.5 * cam.zoom;
        const cW = 54 * cam.zoom;
        const cH = 82 * cam.zoom;
        ctx.fillStyle = 'rgba(20, 48, 76, 0.28)';
        ctx.beginPath();
        ctx.ellipse(pos.x, pos.y + 3 * cam.zoom, 16 * cam.zoom, 8 * cam.zoom, 0, 0, Math.PI * 2);
        ctx.fill();
        const img = SPRITES['courier_npc.png'];
        if (img && img.complete && img.naturalWidth > 0) {
          ctx.save();
          ctx.translate(pos.x, pos.y - bob);
          ctx.scale(courier.facing, 1);
          ctx.drawImage(img, -cW / 2, -cH + 8 * cam.zoom, cW, cH);
          ctx.restore();
        }
        courier.screenRect = { x: pos.x - cW / 2, y: pos.y - cH, w: cW, h: cH };

        if (now < courier.speechUntil && courier.speech) {
          ctx.font = '800 12px "PingFang SC","Microsoft YaHei",sans-serif';
          const tw = ctx.measureText(courier.speech).width + 20;
          const th = 28;
          const bx = pos.x - tw / 2;
          const by = pos.y - cH - bob - 28;
          drawRoundedRect(bx, by, tw, th, 13);
          ctx.fillStyle = 'rgba(255, 255, 255, 0.96)';
          ctx.fill();
          ctx.strokeStyle = '#5a82a6';
          ctx.lineWidth = 2;
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(pos.x - 5, by + th - 1);
          ctx.lineTo(pos.x + 5, by + th - 1);
          ctx.lineTo(pos.x, by + th + 6);
          ctx.closePath();
          ctx.fillStyle = 'rgba(255, 255, 255, 0.96)';
          ctx.fill();
          ctx.fillStyle = '#1b3552';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(courier.speech, pos.x, by + th / 2 + 0.5);
        }
      }
    }

    // 5. 移动建筑 / 种植商城树木 实时半透明幽灵预览 + 紧贴模型上方的确定/取消按钮
    if (placementMode) {
      const pm = placementMode;
      const ignoreB = pm.kind === 'move_building' ? pm.id : null;
      const ignoreT = pm.kind === 'move_tree' ? pm.id : null;
      const valid = canPlaceRect(pm.gx, pm.gy, pm.size, ignoreB, ignoreT);

      drawIsoDiamond(
        pm.gx, pm.gy, pm.size,
        valid ? 'rgba(68, 224, 146, 0.52)' : 'rgba(240, 82, 82, 0.55)',
        valid ? '#24c778' : '#ff4d4d'
      );

      const centerW = isoToWorld(pm.gx + pm.size / 2, pm.gy + pm.size / 2);
      const pos = worldToScreen(centerW.x, centerW.y);
      const img = SPRITES[pm.sprite];
      const baseW = (pm.size === 3 ? 176 : pm.size === 2 ? 120 : 80) * cam.zoom * (pm.scale || 1);
      const aspect = img && img.naturalWidth > 0 ? img.naturalHeight / img.naturalWidth : 1.15;
      const drawH = baseW * aspect;
      const drawX = pos.x - baseW / 2;
      const drawY = pos.y - drawH + (pm.size === 3 ? 34 : pm.size === 2 ? 24 : 12) * cam.zoom;

      if (img && img.complete && img.naturalWidth > 0) {
        ctx.save();
        ctx.globalAlpha = 0.88;
        ctx.drawImage(img, drawX, drawY, baseW, drawH);
        ctx.restore();
      }
      ghostScreenRect = { x: drawX - 18, y: drawY - 12, w: baseW + 36, h: drawH + 28 };

      // 悬浮确定/取消按钮紧贴在模型正上方
      const ctrl = $('floating-place-ctrl');
      const ctrlX = Math.max(90, Math.min(w - 90, pos.x));
      const ctrlY = Math.max(66, Math.min(h - 36, drawY - 8));
      ctrl.style.left = `${ctrlX}px`;
      ctrl.style.top = `${ctrlY}px`;
      $('btn-place-confirm').classList.toggle('invalid', !valid);
    } else {
      ghostScreenRect = null;
    }

    // 6. 飘雪与冷风
    ctx.save();
    for (const s of SNOWFLAKES) {
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      if (s.x < -0.05) s.x = 1.05;
      if (s.y > 1.05) { s.y = -0.03; s.x = Math.random(); }
      ctx.fillStyle = `rgba(255, 255, 255, ${s.alpha})`;
      ctx.beginPath();
      ctx.arc(s.x * w, s.y * h, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
    for (const ws of WIND_STREAKS) {
      ws.x -= ws.speed * dt;
      ws.y += ws.speed * 0.25 * dt;
      if (ws.x < -0.25) { ws.x = 1.2; ws.y = Math.random() * 0.85; }
      const x1 = ws.x * w;
      const y1 = ws.y * h;
      ctx.strokeStyle = `rgba(232, 247, 255, ${ws.alpha})`;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x1 + ws.len, y1 - ws.len * 0.22);
      ctx.stroke();
    }
    ctx.restore();
  }

  // ---------------- 9. 交互：拖拽平移、缩放、移动放置、点击建筑/野生树木/商城树 ----------------
  let dragState = null;
  let pinchStartDist = 0;
  let pinchStartZoom = 1;

  function handleCanvasTap(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const sx = clientX - rect.left;
    const sy = clientY - rect.top;

    // 处于移动/种植模式：点地图任意格子即移动幽灵预览到该处
    if (placementMode) {
      const g = screenToGrid(sx, sy);
      const offset = Math.floor(placementMode.size / 2);
      placementMode.gx = Math.max(0, Math.min(GRID - placementMode.size, g.gx - offset));
      placementMode.gy = Math.max(0, Math.min(GRID - placementMode.size, g.gy - offset));
      playSfx('ui_tap');
      return;
    }

    // 1) 火盆塔收取气泡
    if (brazierBubbleRect) {
      const r = brazierBubbleRect;
      if (sx >= r.x && sx <= r.x + r.w && sy >= r.y && sy <= r.y + r.h) {
        collectBrazier();
        return;
      }
    }

    // 2) 漫步信使
    if (courier.screenRect) {
      const r = courier.screenRect;
      if (sx >= r.x - 10 && sx <= r.x + r.w + 10 && sy >= r.y - 10 && sy <= r.y + r.h + 10) {
        triggerCourierSpeech(true);
        playSfx('ui_tap');
        return;
      }
    }

    // 3) 从前到后命中建筑 / 商城树木 / 野生障碍
    for (let i = hitBoxes.length - 1; i >= 0; i--) {
      const hb = hitBoxes[i];
      if (sx >= hb.x && sx <= hb.x + hb.w && sy >= hb.y && sy <= hb.y + hb.h) {
        selectedTarget = { kind: hb.kind, id: hb.id };
        renderSheet();
        $('building-sheet').classList.remove('hidden');
        playSfx('ui_tap');
        return;
      }
    }

    closeSheet();
  }

  canvas.addEventListener('pointerdown', (e) => {
    canvas.setPointerCapture(e.pointerId);
    const rect = canvas.getBoundingClientRect();
    const sx = e.clientX - rect.left;
    const sy = e.clientY - rect.top;
    // 在移动/种植模式下，按住模型本身即可直接拖动建筑或树木！
    let mode = 'pan';
    if (placementMode && ghostScreenRect) {
      const r = ghostScreenRect;
      if (sx >= r.x && sx <= r.x + r.w && sy >= r.y && sy <= r.y + r.h) {
        mode = 'drag_ghost';
      }
    }
    dragState = { id: e.pointerId, mode, startX: e.clientX, startY: e.clientY, lastX: e.clientX, lastY: e.clientY, moved: false };
  });

  canvas.addEventListener('pointermove', (e) => {
    if (!dragState || dragState.id !== e.pointerId) return;
    const dx = e.clientX - dragState.lastX;
    const dy = e.clientY - dragState.lastY;
    if (Math.hypot(e.clientX - dragState.startX, e.clientY - dragState.startY) > 6) dragState.moved = true;

    if (dragState.mode === 'drag_ghost' && placementMode) {
      const rect = canvas.getBoundingClientRect();
      const g = screenToGrid(e.clientX - rect.left, e.clientY - rect.top);
      const offset = Math.floor(placementMode.size / 2);
      placementMode.gx = Math.max(0, Math.min(GRID - placementMode.size, g.gx - offset));
      placementMode.gy = Math.max(0, Math.min(GRID - placementMode.size, g.gy - offset));
    } else if (dragState.moved) {
      cam.x -= dx / cam.zoom;
      cam.y -= dy / cam.zoom;
    }
    dragState.lastX = e.clientX;
    dragState.lastY = e.clientY;
  });

  canvas.addEventListener('pointerup', (e) => {
    if (!dragState || dragState.id !== e.pointerId) return;
    if (!dragState.moved) handleCanvasTap(e.clientX, e.clientY);
    dragState = null;
  });

  canvas.addEventListener('wheel', (e) => {
    e.preventDefault();
    const factor = e.deltaY < 0 ? 1.12 : 0.89;
    cam.zoom = Math.max(cam.minZoom, Math.min(cam.maxZoom, cam.zoom * factor));
  }, { passive: false });

  canvas.addEventListener('touchstart', (e) => {
    if (e.touches.length === 2) {
      pinchStartDist = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
      pinchStartZoom = cam.zoom;
      dragState = null;
    }
  }, { passive: true });

  canvas.addEventListener('touchmove', (e) => {
    if (e.touches.length === 2 && pinchStartDist > 0) {
      const dist = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
      cam.zoom = Math.max(cam.minZoom, Math.min(cam.maxZoom, pinchStartZoom * (dist / pinchStartDist)));
    }
  }, { passive: true });

  // ---------------- 10. HUD 与底部详情卡片 ----------------
  function updateHud() {
    const mainLv = state.buildings.lh_1.level;
    let warmth = 0;
    let buildingCount = 0;
    const now = Date.now();
    BUILDING_DEFS.forEach((b) => {
      const st = state.buildings[b.id];
      warmth += b.warmthBase * st.level;
      if (st.upgradeEndAt > now) buildingCount += 1;
    });
    state.placedTrees.forEach((t) => {
      const def = SHOP_TREES.find((s) => s.id === t.shopId);
      if (def) warmth += def.warmth;
    });

    $('hud-lh-lv').textContent = String(mainLv);
    $('hud-warmth').textContent = `主灯塔 Lv.${mainLv} · 小镇暖度 ${warmth}`;
    $('hud-builder-text').textContent = `施工中 ${buildingCount} / 12`;

    $('val-steps').textContent = `${state.todaySteps.toLocaleString()} 步`;
    $('bar-steps').style.width = `${Math.min(100, Math.max(6, (state.todaySteps / 6000) * 100))}%`;

    $('val-ember').textContent = String(state.ember);
    $('bar-ember').style.width = `${Math.min(100, Math.max(8, (state.ember / 500) * 100))}%`;

    $('val-stardust').textContent = String(state.stardust);
    $('bar-stardust').style.width = `${Math.min(100, Math.max(8, (state.stardust / 20) * 100))}%`;
  }

  function closeSheet() {
    selectedTarget = null;
    $('building-sheet').classList.add('hidden');
  }

  function renderSheet() {
    if (!selectedTarget) return;
    const btnUp = $('btn-bs-upgrade');
    const btnBoost = $('btn-bs-boost');
    const btnFinishTest = $('btn-bs-finish-test');
    const btnCollect = $('btn-bs-collect');
    const btnPost = $('btn-bs-post');
    const btnMove = $('btn-bs-move');
    const btnClear = $('btn-bs-clear');

    // 先全部隐藏，按类型精准显示
    [btnUp, btnBoost, btnFinishTest, btnCollect, btnPost, btnMove, btnClear].forEach((b) => b.classList.add('hidden'));

    if (selectedTarget.kind === 'building') {
      const def = BUILDING_DEFS.find((b) => b.id === selectedTarget.id);
      const st = state.buildings[selectedTarget.id];
      if (!def || !st) return;
      const now = Date.now();
      const isUpgrading = st.upgradeEndAt > now;
      const hrs = Math.round(def.upgradeSec / 3600);

      $('bs-title').textContent = `${def.name}  Lv.${st.level}${st.level >= 2 ? ' ★进阶外形' : ''}`;
      $('bs-desc').textContent = def.desc;

      let statsHtml = `
        <span class="stat-pill">升级耗时：${hrs} 小时</span>
        <span class="stat-pill">升级消耗：${def.costEmber} 暖光火种</span>
      `;
      if (def.kind === 'windmill') statsHtml += `<span class="stat-pill">风车累计里程：${state.totalKm.toFixed(2)} km</span>`;
      if (def.kind === 'brazier') {
        const rate = def.ratePerHour + (st.level - 1);
        statsHtml += `<span class="stat-pill">产速：${rate} 火种/小时 · 待收取 ${getBrazierReadyEmber()}</span>`;
      }
      if (isUpgrading) {
        statsHtml += `<span class="stat-pill">剩余：${formatDuration((st.upgradeEndAt - now) / 1000)}${st.boosted2x ? '（2倍速中）' : ''}</span>`;
      }
      $('bs-stats').innerHTML = statsHtml;

      if (isUpgrading) {
        btnBoost.classList.remove('hidden');
        btnBoost.textContent = '✦ 消耗 1 星尘 · 2倍速加速（剩余减半）';
        btnFinishTest.classList.remove('hidden');
      } else {
        btnUp.classList.remove('hidden');
        btnUp.textContent = `消耗 ${def.costEmber} 火种升级（${hrs}小时）`;
      }
      if (def.kind === 'brazier') {
        btnCollect.classList.remove('hidden');
        btnCollect.textContent = `🔥 收取火种（+${getBrazierReadyEmber()}）`;
      }
      if (def.kind === 'post') btnPost.classList.remove('hidden');
      btnMove.classList.remove('hidden');
      btnMove.textContent = '✋ 移动位置';
    } else if (selectedTarget.kind === 'wild') {
      const p = WILD_PROPS.find((x) => x.id === selectedTarget.id);
      if (!p) return;
      const cost = WILD_CLEAR_COST[p.type] || 5;
      const titleMap = { pine: '野生覆雪松树', bush: '野生覆雪灌木', rock: '雪原积雪圆石' };
      const descMap = {
        pine: '随机生长在小镇中的野生松树，无法移动，只能消耗 10 个暖光火种清除。',
        bush: '随机生长在小镇中的覆雪灌木，无法移动，只能消耗 5 个暖光火种清除。',
        rock: '雪原上的积雪圆石，无法移动，消耗 5 个暖光火种即可清除。',
      };
      $('bs-title').textContent = titleMap[p.type];
      $('bs-desc').textContent = descMap[p.type];
      $('bs-stats').innerHTML = `
        <span class="stat-pill">状态：不可移动</span>
        <span class="stat-pill">清除消耗：🔥 ${cost} 暖光火种</span>
      `;
      btnClear.classList.remove('hidden');
      btnClear.textContent = `🔥 消耗 ${cost} 暖光火种清除`;
    } else if (selectedTarget.kind === 'shop_tree') {
      const t = state.placedTrees.find((x) => x.uid === selectedTarget.id);
      const def = t && SHOP_TREES.find((s) => s.id === t.shopId);
      if (!t || !def) return;
      $('bs-title').textContent = `🌲 ${def.name}（步数商城限定）`;
      $('bs-desc').textContent = `${def.desc} 商城兑换树木可随时自由移动位置！`;
      $('bs-stats').innerHTML = `
        <span class="stat-pill">兑换价值：${def.priceSteps.toLocaleString()} 步</span>
        <span class="stat-pill">小镇暖度 +${def.warmth}</span>
      `;
      btnMove.classList.remove('hidden');
      btnMove.textContent = '✋ 移动树木位置';
    }
  }

  // ---------------- 11. 每日步数统计、步数商城 & 雪松邮局 ----------------
  function openStatsModal() {
    const tk = todayKey();
    const todayLog = ensureDailyLog(state, tk);
    todayLog.steps = state.todaySteps;

    // 构造近 7 天日期数组（含今天）
    const days7 = [];
    const now = new Date();
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
      const key = formatDateKey(d);
      const rec = state.dailyLogs[key] || { steps: 0, km: 0, runs: 0, indoorSteps: 0, outdoorSteps: 0 };
      const label = i === 0 ? '今日' : `${d.getMonth() + 1}/${d.getDate()}`;
      days7.push({ key, label, isToday: i === 0, steps: rec.steps || 0, rec });
    }

    const sum7 = days7.reduce((acc, x) => acc + x.steps, 0);
    const active7 = Math.max(1, days7.filter((x) => x.steps > 0).length);
    const avg7 = Math.round(sum7 / active7);

    $('st-today').textContent = `${state.todaySteps.toLocaleString()} 步`;
    $('st-7d-sum').textContent = `${sum7.toLocaleString()} 步`;
    $('st-7d-avg').textContent = `${avg7.toLocaleString()} 步`;
    $('st-total-km').textContent = `${state.totalKm.toFixed(2)} km`;

    // 绘制近 7 天柱状图
    const maxSteps = Math.max(1000, ...days7.map((x) => x.steps));
    const chartEl = $('chart-7d');
    chartEl.innerHTML = '';
    days7.forEach((d) => {
      const pct = d.steps > 0 ? Math.max(8, Math.round((d.steps / maxSteps) * 100)) : 2;
      const col = document.createElement('div');
      col.className = `c7-col ${d.isToday ? 'today' : ''}`;
      col.innerHTML = `
        <div class="c7-val">${d.steps > 0 ? (d.steps >= 1000 ? (d.steps / 1000).toFixed(1) + 'k' : d.steps) : '0'}</div>
        <div class="c7-bar-wrap"><div class="c7-bar" style="height:${pct}%"></div></div>
        <div class="c7-lbl">${d.label}</div>
      `;
      chartEl.appendChild(col);
    });

    // 每日详细记录列表（按日期倒序）
    const listEl = $('daily-log-list');
    listEl.innerHTML = '';
    const keys = Object.keys(state.dailyLogs).sort((a, b) => (a < b ? 1 : -1));
    if (keys.length === 0) {
      listEl.innerHTML = '<div class="dlog-row"><div class="dlog-sub">暂无记录，点击左下角「出发送信!」开始今天的第一步吧。</div></div>';
    } else {
      keys.forEach((k) => {
        const rec = state.dailyLogs[k];
        const row = document.createElement('div');
        row.className = 'dlog-row';
        const indoor = rec.indoorSteps || 0;
        const outdoor = rec.outdoorSteps || 0;
        row.innerHTML = `
          <div>
            <div class="dlog-date">${k === tk ? `${k}（今日）` : k}</div>
            <div class="dlog-sub">里程 ${(rec.km || 0).toFixed(2)} km · 行程 ${rec.runs || 0} 次 · 室内 ${indoor} / 室外 ${outdoor}</div>
          </div>
          <div class="dlog-steps">${(rec.steps || 0).toLocaleString()} 步</div>
        `;
        listEl.appendChild(row);
      });
    }

    $('modal-stats').classList.remove('hidden');
  }

  function openShopModal() {
    $('shop-step-balance').textContent = `当前可用步数：${state.stepBank.toLocaleString()} 步（兑换后可自由种植并移动位置）`;
    const grid = $('shop-grid');
    grid.innerHTML = '';
    SHOP_TREES.forEach((item) => {
      const canAfford = state.stepBank >= item.priceSteps;
      const card = document.createElement('div');
      card.className = 'shop-card';
      card.innerHTML = `
        <img src="./assets/sprites/${item.sprite}" alt="${item.name}" />
        <div class="shop-name">${item.name}</div>
        <div class="shop-desc">${item.desc}</div>
        <div class="shop-price">👣 ${item.priceSteps.toLocaleString()} 步</div>
        <button class="fairy-btn ${canAfford ? 'mint' : 'sky'}" ${canAfford ? '' : 'disabled'}>
          ${canAfford ? '兑换并种植' : '步数不足'}
        </button>
      `;
      card.querySelector('button').addEventListener('click', () => enterBuyShopTree(item.id));
      grid.appendChild(card);
    });
    $('modal-shop').classList.remove('hidden');
  }

  function openPostModal() {
    renderQuestList();
    $('modal-post').classList.remove('hidden');
  }

  function renderQuestList() {
    const list = $('quest-list');
    list.innerHTML = '';
    QUEST_DEFS.forEach((q) => {
      const val = state[q.metric] || 0;
      const claimed = !!state.claimedQuests[q.id];
      const done = val >= q.target;
      const el = document.createElement('div');
      el.className = 'quest-item';
      el.innerHTML = `
        <div>
          <div class="qi-title">${q.title}</div>
          <div class="qi-sub">进度 ${Math.min(val, q.target)} / ${q.target} · 奖励 🔥+${q.rewardEmber} &nbsp;✦+${q.rewardStar}</div>
        </div>
        <button class="fairy-btn ${claimed ? 'sky' : done ? 'amber' : 'sky'}" ${claimed || !done ? 'disabled' : ''}>
          ${claimed ? '已领取' : done ? '领取奖励' : '进行中'}
        </button>
      `;
      const btn = el.querySelector('button');
      if (done && !claimed) {
        btn.addEventListener('click', () => {
          state.claimedQuests[q.id] = true;
          state.ember += q.rewardEmber;
          state.stardust += q.rewardStar;
          saveState();
          playSfx('ui_collect');
          showToast(`✉ 邮局奖励已到账：🔥+${q.rewardEmber}，✦+${q.rewardStar}`);
          updateHud();
          renderQuestList();
        });
      }
      list.appendChild(el);
    });
  }

  // ---------------- 12. 室内/室外双模式独立运动计数器 ----------------
  let selectedEpIdx = 0;
  let selectedDurationSec = 1200;
  let selectedEnv = 'indoor'; // 'indoor' | 'outdoor'

  function openDepartModal() {
    const epWrap = $('depart-ep-list');
    epWrap.innerHTML = '';
    EPISODES.forEach((ep, idx) => {
      const btn = document.createElement('button');
      btn.className = `ep-pill ${idx === selectedEpIdx ? 'active' : ''}`;
      btn.textContent = ep.title;
      btn.addEventListener('click', () => {
        selectedEpIdx = idx;
        openDepartModal();
      });
      epWrap.appendChild(btn);
    });
    $('modal-depart').classList.remove('hidden');
  }

  document.querySelectorAll('#depart-dur-grid .dur-card').forEach((card) => {
    card.addEventListener('click', () => {
      document.querySelectorAll('#depart-dur-grid .dur-card').forEach((c) => c.classList.remove('active'));
      card.classList.add('active');
      selectedDurationSec = Number(card.dataset.sec || 1200);
    });
  });

  document.querySelectorAll('#depart-env-grid .env-card').forEach((card) => {
    card.addEventListener('click', () => {
      document.querySelectorAll('#depart-env-grid .env-card').forEach((c) => c.classList.remove('active'));
      card.classList.add('active');
      selectedEnv = card.dataset.env === 'outdoor' ? 'outdoor' : 'indoor';
    });
  });

  // 室内加速度计步器 + 室外 GPS 融合计步器
  class DualMotionTracker {
    constructor(onUpdate) {
      this.onUpdate = onUpdate;
      this.mode = 'indoor';
      this.accelSteps = 0;
      this.gpsKm = 0;
      this.gpsAccuracy = null;
      this.gpsStatus = '未开启';
      this.stepTimes = [];
      this.lastPeak = 0;
      this.gravityMag = 9.81;
      this.watchId = null;
      this.lastPos = null;
      this._onMotion = this._onMotion.bind(this);
    }

    async start(mode) {
      this.mode = mode;
      this.accelSteps = 0;
      this.gpsKm = 0;
      this.gpsAccuracy = null;
      this.stepTimes = [];
      this.lastPos = null;
      this.gravityMag = 9.81;

      try {
        if (typeof DeviceMotionEvent !== 'undefined' && typeof DeviceMotionEvent.requestPermission === 'function') {
          await DeviceMotionEvent.requestPermission().catch(() => {});
        }
        window.addEventListener('devicemotion', this._onMotion);
      } catch (_) {}

      if (mode === 'outdoor') {
        if (navigator.geolocation) {
          this.gpsStatus = 'GPS 定位中...';
          this.watchId = navigator.geolocation.watchPosition(
            (pos) => {
              this.gpsAccuracy = Math.round(pos.coords.accuracy || 0);
              this.gpsStatus = `GPS 已锁定 (±${this.gpsAccuracy}m)`;
              if (pos.coords.accuracy > 50) {
                this.onUpdate(this.snapshot());
                return;
              }
              if (this.lastPos) {
                const d = haversineKm(this.lastPos.lat, this.lastPos.lng, pos.coords.latitude, pos.coords.longitude);
                if (d > 0.0025 && d < 0.15) {
                  this.gpsKm += d;
                  // 室外 GPS 移动时同步记录时间窗，避免手持平稳时步频显示为 0
                  const now = Date.now();
                  const derived = Math.max(1, Math.round((d * 1000) / 0.75));
                  for (let i = 0; i < Math.min(derived, 12); i++) this.stepTimes.push(now);
                }
              }
              this.lastPos = { lat: pos.coords.latitude, lng: pos.coords.longitude };
              this.onUpdate(this.snapshot());
            },
            () => {
              this.gpsStatus = 'GPS 无信号（自动切换融合计步）';
              this.onUpdate(this.snapshot());
            },
            { enableHighAccuracy: true, maximumAge: 2000, timeout: 10000 }
          );
        } else {
          this.gpsStatus = '设备不支持 GPS（已启用加速度计步）';
        }
      } else {
        this.gpsStatus = '室内加速度传感器计步中';
      }
      this.onUpdate(this.snapshot());
    }

    stop() {
      window.removeEventListener('devicemotion', this._onMotion);
      if (this.watchId !== null && navigator.geolocation) {
        navigator.geolocation.clearWatch(this.watchId);
        this.watchId = null;
      }
    }

    addSimulatedSteps(n) {
      const now = Date.now();
      for (let i = 0; i < n; i++) {
        this.accelSteps += 1;
        this.stepTimes.push(now - (n - i) * 380);
      }
      if (this.mode === 'outdoor') {
        this.gpsKm += n * 0.00075;
        this.gpsStatus = '室外模拟 GPS 里程中';
      }
      this._prune(now);
      this.onUpdate(this.snapshot());
    }

    _onMotion(e) {
      const acc = e.accelerationIncludingGravity || e.acceleration;
      if (!acc) return;
      const mag = Math.sqrt((acc.x || 0) ** 2 + (acc.y || 0) ** 2 + (acc.z || 0) ** 2);
      // 低通滤波估计重力基线，适应室内轻步与室外跑步
      this.gravityMag = this.gravityMag * 0.85 + mag * 0.15;
      const delta = Math.abs(mag - this.gravityMag);
      const threshold = this.mode === 'indoor' ? 1.85 : 2.15;
      const now = Date.now();
      if (delta > threshold && now - this.lastPeak > 280) {
        this.lastPeak = now;
        this.accelSteps += 1;
        this.stepTimes.push(now);
        this._prune(now);
        this.onUpdate(this.snapshot());
      }
    }

    _prune(now) {
      while (this.stepTimes.length && now - this.stepTimes[0] > 15000) this.stepTimes.shift();
    }

    snapshot() {
      const now = Date.now();
      this._prune(now);
      const spm = Math.round(this.stepTimes.length * 4);
      if (this.mode === 'outdoor') {
        const gpsSteps = Math.round((this.gpsKm * 1000) / 0.75);
        const steps = Math.max(this.accelSteps, gpsSteps);
        const km = this.gpsKm > 0.005 ? this.gpsKm : steps * 0.00075;
        return { steps, spm, km, status: `🌲 室外运动 · ${this.gpsStatus}` };
      }
      const steps = this.accelSteps;
      const km = steps * 0.0007;
      return { steps, spm, km, status: `🏠 室内运动 · ${this.gpsStatus}` };
    }
  }

  function haversineKm(lat1, lon1, lat2, lon2) {
    const R = 6371;
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLon / 2) ** 2;
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }

  // ---------------- 13. 运动游戏主流程 ----------------
  let runSession = null;
  let wakeLockObj = null;

  async function requestWakeLock() {
    try { if ('wakeLock' in navigator) wakeLockObj = await navigator.wakeLock.request('screen'); } catch (_) {}
  }
  function releaseWakeLock() {
    try { if (wakeLockObj) { wakeLockObj.release(); wakeLockObj = null; } } catch (_) {}
  }

  function startRunSession() {
    const ep = EPISODES[selectedEpIdx];
    const useYeti = $('chk-yeti').checked;
    const useAmb = $('chk-amb').checked;
    const envMode = selectedEnv;

    $('modal-depart').classList.add('hidden');
    $('run-layer').classList.remove('hidden');
    $('run-fairy').classList.remove('hidden');
    $('run-pocket').classList.add('hidden');
    $('btn-yeti-sprint').classList.add('hidden');
    $('run-title').textContent = ep.title;
    $('run-target').textContent = `目标 ${formatDuration(selectedDurationSec)}`;

    let ambAudio = null;
    if (useAmb) {
      ambAudio = new Audio(ep.ambient);
      ambAudio.loop = true;
      ambAudio.volume = 0.32;
      ambAudio.play().catch(() => {});
    }

    const tracker = new DualMotionTracker((snap) => {
      if (!runSession) return;
      $('run-audio-chip').textContent = snap.status;
      $('rm-steps').textContent = String(snap.steps);
      $('rm-spm').textContent = String(snap.spm);
      $('rm-km').textContent = snap.km.toFixed(2);
      if (runSession.yetiActive && snap.spm >= 112) resolveYeti(true);
    });

    runSession = {
      ep,
      envMode,
      targetSec: selectedDurationSec,
      elapsedSec: 0,
      paused: false,
      useYeti,
      ambAudio,
      voiceAudio: null,
      tracker,
      playedIdx: new Set(),
      yetiActive: false,
      yetiResolved: false,
      yetiEndAtSec: 0,
      bonusStar: 0,
      timerId: null,
      speechTick: 0,
    };

    tracker.start(envMode);
    requestWakeLock();
    $('btn-run-pause').textContent = '暂停';
    updateRunUi();

    runSession.timerId = setInterval(() => {
      if (!runSession || runSession.paused) return;
      runSession.elapsedSec += 1;
      runSession.speechTick += 1;
      if (runSession.speechTick % 9 === 0) {
        $('run-speech').textContent = COURIER_LINES[Math.floor(Math.random() * COURIER_LINES.length)];
      }
      tickRunStory();
      updateRunUi();
      if (runSession.elapsedSec >= runSession.targetSec) finishRunSession();
    }, 1000);
  }

  function playVoiceClip(clip) {
    if (!runSession) return;
    $('sub-role').textContent = clip.role;
    $('sub-label').textContent = clip.tag;
    $('sub-text').textContent = clip.text;
    $('p-sub').textContent = `${clip.role}：${clip.tag}`;

    if (runSession.voiceAudio) { try { runSession.voiceAudio.pause(); } catch (_) {} }
    const audio = new Audio(clip.file);
    runSession.voiceAudio = audio;

    const duckOn = () => {
      nativeDuck(true);
      if (runSession && runSession.ambAudio) runSession.ambAudio.volume = 0.08;
    };
    const duckOff = () => {
      nativeDuck(false);
      if (runSession && runSession.ambAudio) runSession.ambAudio.volume = 0.32;
    };
    audio.addEventListener('play', duckOn);
    audio.addEventListener('ended', duckOff);
    audio.addEventListener('error', duckOff);
    audio.play().catch(() => duckOff());
  }

  function resolveYeti(won) {
    if (!runSession || runSession.yetiResolved) return;
    runSession.yetiActive = false;
    runSession.yetiResolved = true;
    $('btn-yeti-sprint').classList.add('hidden');
    if (won) { runSession.bonusStar += 2; playSfx('ui_collect'); }
    const clip = runSession.ep.clips.find((c) => (won ? c.yetiSuccess : c.yetiFallback));
    if (clip) playVoiceClip(clip);
  }

  function tickRunStory() {
    if (!runSession) return;
    const progress = runSession.elapsedSec / Math.max(1, runSession.targetSec);
    if (runSession.yetiActive && runSession.elapsedSec >= runSession.yetiEndAtSec) resolveYeti(false);

    runSession.ep.clips.forEach((clip, idx) => {
      if (runSession.playedIdx.has(idx)) return;
      if (clip.yetiSuccess || clip.yetiFallback) return;
      if (clip.yeti && !runSession.useYeti) return;
      if (progress >= clip.p) {
        runSession.playedIdx.add(idx);
        playVoiceClip(clip);
        if (clip.yeti) {
          runSession.yetiActive = true;
          runSession.yetiEndAtSec = runSession.elapsedSec + (runSession.targetSec <= 90 ? 8 : 15);
          $('btn-yeti-sprint').classList.remove('hidden');
        }
      }
    });
  }

  function updateRunUi() {
    if (!runSession) return;
    const elapsedStr = formatDuration(runSession.elapsedSec);
    const pct = Math.min(100, (runSession.elapsedSec / Math.max(1, runSession.targetSec)) * 100);
    const snap = runSession.tracker.snapshot();
    const estEmber = Math.max(20, Math.round((runSession.elapsedSec / 60) * 6 + snap.steps * 0.05));
    const estStar = Math.max(1, Math.floor(runSession.elapsedSec / 600) + 1) + runSession.bonusStar;

    $('run-elapsed').textContent = elapsedStr;
    $('run-prog-fill').style.width = `${pct}%`;
    $('rm-loot').textContent = `+${estEmber} / +${estStar}`;
    $('p-time').textContent = elapsedStr;
    $('p-bar-fill').style.width = `${pct}%`;
  }

  function finishRunSession() {
    if (!runSession) return;
    clearInterval(runSession.timerId);
    runSession.tracker.stop();
    if (runSession.ambAudio) { try { runSession.ambAudio.pause(); } catch (_) {} }
    if (runSession.voiceAudio) { try { runSession.voiceAudio.pause(); } catch (_) {} }
    nativeDuck(false);
    releaseWakeLock();

    const snap = runSession.tracker.snapshot();
    const earnedEmber = Math.max(45, Math.round((runSession.elapsedSec / 60) * 8 + snap.steps * 0.06));
    const earnedStar = Math.max(2, Math.floor(runSession.elapsedSec / 600) + 2) + runSession.bonusStar;
    const addedKm = Number(snap.km.toFixed(2));

    state.ember += earnedEmber;
    state.stardust += earnedStar;
    state.todaySteps += snap.steps;
    state.stepBank += snap.steps;
    state.totalKm = Number((state.totalKm + addedKm).toFixed(2));
    state.runsDone += 1;

    // 同步归档到每日步数统计日志
    const tk = todayKey();
    state.dayKey = tk;
    const log = ensureDailyLog(state, tk);
    log.steps += snap.steps;
    log.km = Number(((log.km || 0) + addedKm).toFixed(2));
    log.runs = (log.runs || 0) + 1;
    if (runSession.envMode === 'outdoor') log.outdoorSteps = (log.outdoorSteps || 0) + snap.steps;
    else log.indoorSteps = (log.indoorSteps || 0) + snap.steps;

    saveState();
    updateHud();

    $('sum-ep').textContent = `${runSession.ep.title}（${runSession.envMode === 'outdoor' ? '室外GPS融合' : '室内加速度计步'}）`;
    $('sum-ember').textContent = `+${earnedEmber}`;
    $('sum-stardust').textContent = `+${earnedStar}`;
    $('sum-steps').textContent = `${snap.steps} 步`;
    $('sum-km').textContent = `${addedKm.toFixed(2)} km`;

    $('run-layer').classList.add('hidden');
    $('modal-summary').classList.remove('hidden');
    playSfx('town_upgrade');
    runSession = null;
  }

  // ---------------- 14. Toast 与事件绑定 ----------------
  let toastTimer = null;
  function showToast(msg) {
    const el = $('toast');
    el.textContent = msg;
    el.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.add('hidden'), 2800);
  }

  $('btn-zoom-in').addEventListener('click', () => { cam.zoom = Math.min(cam.maxZoom, cam.zoom * 1.18); });
  $('btn-zoom-out').addEventListener('click', () => { cam.zoom = Math.max(cam.minZoom, cam.zoom * 0.84); });
  $('btn-reset-cam').addEventListener('click', () => { centerCameraOnMain(); cam.zoom = 0.92; });

  $('btn-open-stats').addEventListener('click', openStatsModal);
  const statsPill = $('btn-open-stats-pill');
  if (statsPill) statsPill.addEventListener('click', openStatsModal);
  $('btn-close-stats').addEventListener('click', () => $('modal-stats').classList.add('hidden'));
  $('btn-reset-today').addEventListener('click', () => {
    const tk = todayKey();
    state.todaySteps = 0;
    state.stepBank = 0;
    state.totalKm = 0;
    state.dailyLogs[tk] = { steps: 0, km: 0, runs: 0, indoorSteps: 0, outdoorSteps: 0 };
    saveState();
    updateHud();
    openStatsModal();
    showToast('✓ 今日步数、步数余额与风车里程已归零，可以开始真实零起点测试！');
  });

  $('btn-open-shop').addEventListener('click', openShopModal);
  $('btn-close-shop').addEventListener('click', () => $('modal-shop').classList.add('hidden'));

  $('btn-open-post').addEventListener('click', openPostModal);
  $('btn-close-post').addEventListener('click', () => $('modal-post').classList.add('hidden'));

  $('btn-open-depart').addEventListener('click', openDepartModal);
  $('btn-close-depart').addEventListener('click', () => $('modal-depart').classList.add('hidden'));
  $('btn-go-run').addEventListener('click', startRunSession);

  $('btn-place-confirm').addEventListener('click', confirmPlacement);
  $('btn-place-cancel').addEventListener('click', cancelPlacement);

  $('btn-close-bs').addEventListener('click', closeSheet);
  $('btn-bs-upgrade').addEventListener('click', () => {
    if (selectedTarget && selectedTarget.kind === 'building') startUpgrade(selectedTarget.id);
  });
  $('btn-bs-boost').addEventListener('click', () => {
    if (selectedTarget && selectedTarget.kind === 'building') boostUpgrade2x(selectedTarget.id);
  });
  $('btn-bs-finish-test').addEventListener('click', () => {
    if (selectedTarget && selectedTarget.kind === 'building') {
      const st = state.buildings[selectedTarget.id];
      if (st && st.upgradeEndAt > Date.now()) {
        st.upgradeEndAt = Date.now() - 10;
        checkUpgradesCompletion();
      }
    }
  });
  $('btn-bs-collect').addEventListener('click', collectBrazier);
  $('btn-bs-post').addEventListener('click', () => { closeSheet(); openPostModal(); });
  $('btn-bs-move').addEventListener('click', () => {
    if (!selectedTarget) return;
    if (selectedTarget.kind === 'building') enterMoveBuilding(selectedTarget.id);
    else if (selectedTarget.kind === 'shop_tree') enterMoveShopTree(selectedTarget.id);
  });
  $('btn-bs-clear').addEventListener('click', () => {
    if (selectedTarget && selectedTarget.kind === 'wild') clearWildObstacle(selectedTarget.id);
  });

  $('btn-pocket-on').addEventListener('click', () => {
    $('run-fairy').classList.add('hidden');
    $('run-pocket').classList.remove('hidden');
    $('p-slider').value = '0';
  });
  $('p-slider').addEventListener('input', (e) => {
    if (Number(e.target.value) >= 94) {
      $('run-pocket').classList.add('hidden');
      $('run-fairy').classList.remove('hidden');
      e.target.value = '0';
    }
  });
  $('btn-run-pause').addEventListener('click', () => {
    if (!runSession) return;
    runSession.paused = !runSession.paused;
    $('btn-run-pause').textContent = runSession.paused ? '继续' : '暂停';
    if (runSession.ambAudio) {
      if (runSession.paused) runSession.ambAudio.pause();
      else runSession.ambAudio.play().catch(() => {});
    }
  });
  $('btn-sim-step').addEventListener('click', () => {
    if (!runSession) return;
    runSession.tracker.addSimulatedSteps(30);
    updateRunUi();
  });
  $('btn-yeti-sprint').addEventListener('click', () => resolveYeti(true));
  $('btn-run-finish').addEventListener('click', finishRunSession);
  $('btn-sum-ok').addEventListener('click', () => $('modal-summary').classList.add('hidden'));

  // ---------------- 15. 主循环启动 ----------------
  centerCameraOnMain();
  updateHud();

  let lastFrame = performance.now();
  let lastSecTick = 0;

  function loop(ts) {
    const dt = Math.min(0.05, (ts - lastFrame) / 1000);
    lastFrame = ts;
    const now = Date.now();
    if (now - lastSecTick >= 1000) {
      lastSecTick = now;
      checkUpgradesCompletion();
      updateHud();
      if (selectedTarget && selectedTarget.kind === 'building') renderSheet();
    }
    renderTown(now, dt);
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
})();
