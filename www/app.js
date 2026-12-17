/* =========================================================
 * 霜原信使 · SnowRunner Android / Web 核心引擎 v3（全案定稿版）
 * - 四层暖冬峡湾小镇：山外无垠雪原 → 北/西/东三面雪山 → 40×40蓬松覆雪盆地 → 南岸冬海/木码头/摇曳小船
 * - 平时纯净雪地无生硬棋盘格，拖动建筑时浮现网格；默认雪路绝不阻挡建筑自由搬家
 * - 信使真立体四向（前后左右）拟人步行动画 + 实时建筑/树木前后遮挡 + 雪地左右交替脚印
 * - 12座建筑（Lv.2+进化外观）、野生灌木5火种/松树10火种清除、步数商城4树、每日步数7天统计
 * - 第一季 EP01-EP12 顺序解锁 + 20/30/45/60/1分单集百分比穿插引擎 + 雪怪反派(-15火种解围回报)
 * - 安卓原生 MediaPlayer 导航级压低/恢复（根治 QQ音乐不自动恢复）+ 硬件 TYPE_STEP_COUNTER 精准计步
 * ========================================================= */

(function () {
  'use strict';

  const STORAGE_KEY = 'snowrunner_coc_android_v4';
  const LEGACY_STORAGE_KEY = 'snowrunner_coc_android_v3';

  // ---------------- 1. 建筑（全系 1→2→3 级进化）、商城树木与剧集配置（40×40 暖冬盆地居中布局） ----------------
  const MAX_BUILDING_LEVEL = 3;

  const BUILDING_DEFS = [
    {
      id: 'lh_1',
      name: '白松湾主灯塔（1号灯塔）',
      shortName: '1号主灯塔',
      gx: 19, gy: 19, size: 3,
      sprite: 'lighthouse_lv3.png',
      spriteUpgraded: 'lighthouse_lv4.png',
      spriteLv3: 'lighthouse_lv5.png',
      scale: 1.32,
      scaleUpgraded: 1.44,
      scaleLv3: 1.54,
      upgradeSec: 24 * 3600,
      costEmber: 100,
      upgradeSecLv3: 48 * 3600,
      costEmberLv3: 220,
      desc: '白松湾核心主灯塔，照亮整片霜原小镇。2级进化为双层极光水晶主灯塔，3级满级进化为星冠极光圣灯塔！',
      warmthBase: 50,
      warmthByLevel: [50, 100, 180],
    },
    { id: 'lh_2', name: '白松湾小灯塔（2号灯塔）', shortName: '2号灯塔', gx: 16, gy: 16, size: 2, sprite: 'small_lighthouse.png', spriteUpgraded: 'small_lighthouse_lv2.png', spriteLv3: 'small_lighthouse_lv3.png', scale: 0.96, scaleUpgraded: 1.06, scaleLv3: 1.16, upgradeSec: 12 * 3600, costEmber: 70, upgradeSecLv3: 24 * 3600, costEmberLv3: 150, desc: '北岸指引小灯塔，2级进化为铜顶金光灯塔，3级满级进化为翡翠晶顶星标灯塔。', warmthBase: 18, warmthByLevel: [18, 36, 65] },
    { id: 'lh_3', name: '白松湾小灯塔（3号灯塔）', shortName: '3号灯塔', gx: 23, gy: 15, size: 2, sprite: 'small_lighthouse.png', spriteUpgraded: 'small_lighthouse_lv2.png', spriteLv3: 'small_lighthouse_lv3.png', scale: 0.96, scaleUpgraded: 1.06, scaleLv3: 1.16, upgradeSec: 12 * 3600, costEmber: 70, upgradeSecLv3: 24 * 3600, costEmberLv3: 150, desc: '东北冰湾小灯塔，2级进化为铜顶金光灯塔，3级满级进化为翡翠晶顶星标灯塔。', warmthBase: 18, warmthByLevel: [18, 36, 65] },
    { id: 'lh_4', name: '白松湾小灯塔（4号灯塔）', shortName: '4号灯塔', gx: 25, gy: 20, size: 2, sprite: 'small_lighthouse.png', spriteUpgraded: 'small_lighthouse_lv2.png', spriteLv3: 'small_lighthouse_lv3.png', scale: 0.96, scaleUpgraded: 1.06, scaleLv3: 1.16, upgradeSec: 12 * 3600, costEmber: 70, upgradeSecLv3: 24 * 3600, costEmberLv3: 150, desc: '东侧雪坡小灯塔，2级进化为铜顶金光灯塔，3级满级进化为翡翠晶顶星标灯塔。', warmthBase: 18, warmthByLevel: [18, 36, 65] },
    { id: 'lh_5', name: '白松湾小灯塔（5号灯塔）', shortName: '5号灯塔', gx: 22, gy: 24, size: 2, sprite: 'small_lighthouse.png', spriteUpgraded: 'small_lighthouse_lv2.png', spriteLv3: 'small_lighthouse_lv3.png', scale: 0.96, scaleUpgraded: 1.06, scaleLv3: 1.16, upgradeSec: 12 * 3600, costEmber: 70, upgradeSecLv3: 24 * 3600, costEmberLv3: 150, desc: '南岸码头小灯塔，2级进化为铜顶金光灯塔，3级满级进化为翡翠晶顶星标灯塔。', warmthBase: 18, warmthByLevel: [18, 36, 65] },
    { id: 'lh_6', name: '白松湾小灯塔（6号灯塔）', shortName: '6号灯塔', gx: 16, gy: 24, size: 2, sprite: 'small_lighthouse.png', spriteUpgraded: 'small_lighthouse_lv2.png', spriteLv3: 'small_lighthouse_lv3.png', scale: 0.96, scaleUpgraded: 1.06, scaleLv3: 1.16, upgradeSec: 12 * 3600, costEmber: 70, upgradeSecLv3: 24 * 3600, costEmberLv3: 150, desc: '西南松林小灯塔，2级进化为铜顶金光灯塔，3级满级进化为翡翠晶顶星标灯塔。', warmthBase: 18, warmthByLevel: [18, 36, 65] },
    { id: 'lh_7', name: '白松湾小灯塔（7号灯塔）', shortName: '7号灯塔', gx: 13, gy: 20, size: 2, sprite: 'small_lighthouse.png', spriteUpgraded: 'small_lighthouse_lv2.png', spriteLv3: 'small_lighthouse_lv3.png', scale: 0.96, scaleUpgraded: 1.06, scaleLv3: 1.16, upgradeSec: 12 * 3600, costEmber: 70, upgradeSecLv3: 24 * 3600, costEmberLv3: 150, desc: '西境霜原小灯塔，2级进化为铜顶金光灯塔，3级满级进化为翡翠晶顶星标灯塔。', warmthBase: 18, warmthByLevel: [18, 36, 65] },
    {
      id: 'windmill_1',
      name: '步数风车',
      shortName: '步数风车',
      gx: 16, gy: 20, size: 2,
      sprite: 'windmill_lv2.png',
      spriteUpgraded: 'windmill_lv3.png',
      spriteLv3: 'windmill_lv4.png',
      scale: 1.08,
      scaleUpgraded: 1.18,
      scaleLv3: 1.28,
      upgradeSec: 12 * 3600,
      costEmber: 50,
      upgradeSecLv3: 24 * 3600,
      costEmberLv3: 120,
      kind: 'windmill',
      desc: '顶部卡通里程牌实时展示累计路程，2级进化为金翼钟楼大风车，3级满级进化为极光鎏金星轮大风车！',
      warmthBase: 22,
      warmthByLevel: [22, 44, 80],
    },
    {
      id: 'post_1',
      name: '雪松邮局',
      shortName: '雪松邮局',
      gx: 23, gy: 18, size: 2,
      sprite: 'postoffice_lv2.png',
      spriteUpgraded: 'postoffice_lv3.png',
      spriteLv3: 'postoffice_lv4.png',
      scale: 1.06,
      scaleUpgraded: 1.16,
      scaleLv3: 1.26,
      upgradeSec: 12 * 3600,
      costEmber: 50,
      upgradeSecLv3: 24 * 3600,
      costEmberLv3: 120,
      kind: 'post',
      desc: '发布每日送信与步行任务，2级进化为皇家钟塔大邮局，3级满级进化为北境星徽总邮局！',
      warmthBase: 24,
      warmthByLevel: [24, 48, 85],
    },
    {
      id: 'tea_1',
      name: '暖炉茶屋',
      shortName: '暖炉茶屋',
      gx: 19, gy: 23, size: 2,
      sprite: 'teahouse_lv2.png',
      spriteUpgraded: 'teahouse_lv3.png',
      spriteLv3: 'teahouse_lv4.png',
      scale: 1.05,
      scaleUpgraded: 1.16,
      scaleLv3: 1.26,
      upgradeSec: 12 * 3600,
      costEmber: 50,
      upgradeSecLv3: 24 * 3600,
      costEmberLv3: 120,
      kind: 'teahouse',
      desc: '冬日热可可茶屋，2级进化为双层彩窗壁炉雪屋，3级满级进化为极光琉璃暖冬茶阁！',
      warmthBase: 24,
      warmthByLevel: [24, 48, 85],
    },
    {
      id: 'greenhouse_1',
      name: '极光星尘温室',
      shortName: '极光星尘温室',
      gx: 19, gy: 15, size: 2,
      sprite: 'greenhouse_lv2.png',
      spriteUpgraded: 'greenhouse_lv3.png',
      spriteLv3: 'greenhouse_lv4.png',
      scale: 1.06,
      scaleUpgraded: 1.16,
      scaleLv3: 1.26,
      upgradeSec: 12 * 3600,
      costEmber: 50,
      upgradeSecLv3: 24 * 3600,
      costEmberLv3: 120,
      kind: 'greenhouse',
      desc: '汇聚北境极光微粒，2级进化为皇冠水晶极光穹顶温室，3级满级进化为翡翠星穹秘境花殿！',
      warmthBase: 26,
      warmthByLevel: [26, 52, 95],
    },
    {
      id: 'brazier_1',
      name: '驱雾火盆塔',
      shortName: '驱雾火盆塔',
      gx: 21, gy: 22, size: 2,
      sprite: 'brazier_lv2.png',
      spriteUpgraded: 'brazier_lv3.png',
      spriteLv3: 'brazier_lv4.png',
      scale: 0.98,
      scaleUpgraded: 1.1,
      scaleLv3: 1.22,
      upgradeSec: 12 * 3600,
      costEmber: 50,
      upgradeSecLv3: 24 * 3600,
      costEmberLv3: 120,
      kind: 'brazier',
      ratePerHour: 5,
      maxStore: 60,
      rateByLevel: [5, 6, 8],
      maxStoreByLevel: [60, 60, 90],
      desc: '挂机自动生成暖光火种（Lv.1 5/h → Lv.2 6/h → Lv.3 满级北境圣火极光神坛 8/h、上限 90）！',
      warmthBase: 25,
      warmthByLevel: [25, 50, 90],
    },
    // 6 座暖冬童话居民楼（可自由拖动、1→2→3 级进化：双层雕花阳台暖冬楼 → 三层童话尖塔暖冬洋楼）
    { id: 'house_1', name: '白松湾居民楼 · 1号松果小屋', shortName: '1号松果小屋', gx: 12, gy: 16, size: 2, sprite: 'cottage_lv1.png', spriteUpgraded: 'cottage_lv2.png', spriteLv3: 'cottage_lv3.png', scale: 1.0, scaleUpgraded: 1.12, scaleLv3: 1.22, upgradeSec: 8 * 3600, costEmber: 40, upgradeSecLv3: 16 * 3600, costEmberLv3: 90, kind: 'house', desc: '西北松林旁的温馨原木居民楼，2级双层雕花阳台暖冬楼，3级满级三层童话尖塔暖冬洋楼！', warmthBase: 15, warmthByLevel: [15, 30, 55] },
    { id: 'house_2', name: '白松湾居民楼 · 2号雪铃民居', shortName: '2号雪铃民居', gx: 27, gy: 16, size: 2, sprite: 'cottage_lv1.png', spriteUpgraded: 'cottage_lv2.png', spriteLv3: 'cottage_lv3.png', scale: 1.0, scaleUpgraded: 1.12, scaleLv3: 1.22, upgradeSec: 8 * 3600, costEmber: 40, upgradeSecLv3: 16 * 3600, costEmberLv3: 90, kind: 'house', desc: '东北冰湾旁的居民楼，屋檐挂着清脆小雪铃，2级双层暖冬楼，3级满级三层童话尖塔洋楼！', warmthBase: 15, warmthByLevel: [15, 30, 55] },
    { id: 'house_3', name: '白松湾居民楼 · 3号热茶小筑', shortName: '3号热茶小筑', gx: 12, gy: 23, size: 2, sprite: 'cottage_lv1.png', spriteUpgraded: 'cottage_lv2.png', spriteLv3: 'cottage_lv3.png', scale: 1.0, scaleUpgraded: 1.12, scaleLv3: 1.22, upgradeSec: 8 * 3600, costEmber: 40, upgradeSecLv3: 16 * 3600, costEmberLv3: 90, kind: 'house', desc: '风车坡下的温暖民居，常飘出烤栗子香气，2级双层暖冬楼，3级满级三层童话尖塔洋楼！', warmthBase: 15, warmthByLevel: [15, 30, 55] },
    { id: 'house_4', name: '白松湾居民楼 · 4号极光木屋', shortName: '4号极光木屋', gx: 26, gy: 23, size: 2, sprite: 'cottage_lv1.png', spriteUpgraded: 'cottage_lv2.png', spriteLv3: 'cottage_lv3.png', scale: 1.0, scaleUpgraded: 1.12, scaleLv3: 1.22, upgradeSec: 8 * 3600, costEmber: 40, upgradeSecLv3: 16 * 3600, costEmberLv3: 90, kind: 'house', desc: '东坡雪道旁的居民楼，夜晚推窗就能看见翡翠极光，2级双层暖冬楼，3级满级三层童话尖塔洋楼！', warmthBase: 15, warmthByLevel: [15, 30, 55] },
    { id: 'house_5', name: '白松湾居民楼 · 5号海风小舍', shortName: '5号海风小舍', gx: 16, gy: 27, size: 2, sprite: 'cottage_lv1.png', spriteUpgraded: 'cottage_lv2.png', spriteLv3: 'cottage_lv3.png', scale: 1.0, scaleUpgraded: 1.12, scaleLv3: 1.22, upgradeSec: 8 * 3600, costEmber: 40, upgradeSecLv3: 16 * 3600, costEmberLv3: 90, kind: 'house', desc: '南岸海边听浪的暖冬民居，出门就是雪滩与码头，2级双层暖冬楼，3级满级三层童话尖塔洋楼！', warmthBase: 15, warmthByLevel: [15, 30, 55] },
    { id: 'house_6', name: '白松湾居民楼 · 6号渔灯民居', shortName: '6号渔灯民居', gx: 23, gy: 27, size: 2, sprite: 'cottage_lv1.png', spriteUpgraded: 'cottage_lv2.png', spriteLv3: 'cottage_lv3.png', scale: 1.0, scaleUpgraded: 1.12, scaleLv3: 1.22, upgradeSec: 8 * 3600, costEmber: 40, upgradeSecLv3: 16 * 3600, costEmberLv3: 90, kind: 'house', desc: '守望白松湾小码头与邮船的居民楼，烟囱常年飘着暖烟，2级双层暖冬楼，3级满级三层童话尖塔洋楼！', warmthBase: 15, warmthByLevel: [15, 30, 55] },
  ];

  function getBuildingVisual(def, level) {
    if (level >= 3 && def.spriteLv3) {
      return { sprite: def.spriteLv3, scale: def.scaleLv3 || def.scaleUpgraded || def.scale || 1 };
    }
    if (level >= 2 && def.spriteUpgraded) {
      return { sprite: def.spriteUpgraded, scale: def.scaleUpgraded || def.scale || 1 };
    }
    return { sprite: def.sprite, scale: def.scale || 1 };
  }

  function getBuildingUpgradeSpec(def, currentLevel) {
    if (currentLevel >= MAX_BUILDING_LEVEL) return null;
    if (currentLevel === 2) {
      return {
        nextLevel: 3,
        sec: def.upgradeSecLv3 || def.upgradeSec * 2,
        cost: def.costEmberLv3 || Math.round(def.costEmber * 2.2),
      };
    }
    return { nextLevel: 2, sec: def.upgradeSec, cost: def.costEmber };
  }

  function getBuildingWarmth(def, level) {
    if (Array.isArray(def.warmthByLevel) && def.warmthByLevel.length) {
      const idx = Math.max(0, Math.min(def.warmthByLevel.length - 1, level - 1));
      return def.warmthByLevel[idx];
    }
    return def.warmthBase * level;
  }

  function getBrazierSpec(def, level) {
    const idx = Math.max(0, Math.min(2, level - 1));
    const rate = Array.isArray(def.rateByLevel) ? def.rateByLevel[idx] : (def.ratePerHour + (level - 1));
    const maxStore = Array.isArray(def.maxStoreByLevel) ? def.maxStoreByLevel[idx] : def.maxStore;
    return { rate, maxStore };
  }

  const SHOP_TREES = [
    { id: 'tree_birch', name: '糖霜白桦树', priceSteps: 1000, sprite: 'tree_birch.png', scale: 1.08, warmth: 10, desc: '白桦枝头挂着暖冬小星灯，轻盈点缀雪原小道。' },
    { id: 'tree_berry_pine', name: '暖冬浆果圣诞松', priceSteps: 3000, sprite: 'tree_berry_pine.png', scale: 1.15, warmth: 25, desc: '缀满红冬青浆果与金色星星的节日童话松树。' },
    { id: 'tree_frost_sakura', name: '冰晶樱花雪树', priceSteps: 5000, sprite: 'tree_frost_sakura.png', scale: 1.22, warmth: 45, desc: '冰晶与粉樱交织的冬日花树，散发柔和微光。' },
    { id: 'tree_aurora_ancient', name: '极光星愿古树', priceSteps: 10000, sprite: 'tree_aurora_ancient.png', scale: 1.38, warmth: 90, desc: '流淌翡翠与紫罗兰极光的传奇古树，照耀白松湾。' },
  ];

  const WILD_CLEAR_COST = { bush: 5, pine: 10, rock: 5 };

  const COURIER_LINES = [
    '这雪真大呀！踩上去软绵绵的~',
    '还有几封信就送完了！',
    '去南边小码头看看邮船晃得怎么样~',
    '棉袄裹紧点，雪山那边吹来冷风啦！',
    '白松湾的灯塔亮着真暖和。',
    '驱雾火盆塔又有火种啦，记得点泡泡收哦！',
    '步数风车转得越来越欢快啦~',
    '点建筑就能直接拖动搬家，雪路随便压！',
    '野生灌木 5 火种、野生松树 10 火种就能清掉~',
    '暖炉茶屋飘来阿暖煮的热可可香味啦~',
    '海边码头的小船轻轻摇着好治愈呀！',
    '今天也要稳稳走出好心情呀！',
  ];

  const QUEST_DEFS = [
    { id: 'q_collect', title: '收取一次驱雾火盆塔的暖光火种', target: 1, metric: 'collectCount', rewardEmber: 35, rewardStar: 1 },
    { id: 'q_steps_500', title: '今日自主步行达到 500 步', target: 500, metric: 'todaySteps', rewardEmber: 60, rewardStar: 2 },
    { id: 'q_run_1', title: '完成 1 次霜原送信旅程（解锁下一集）', target: 1, metric: 'runsDone', rewardEmber: 90, rewardStar: 3 },
    { id: 'q_upgrade_1', title: '启动 1 座小镇建筑的升级工程', target: 1, metric: 'upgradesStarted', rewardEmber: 70, rewardStar: 2 },
    { id: 'q_boost_1', title: '使用极光星尘进行 1 次 2 倍速加速', target: 1, metric: 'boostsUsed', rewardEmber: 50, rewardStar: 2 },
  ];

  const EPISODES = Array.isArray(window.SNOW_SEASON1_EPISODES) && window.SNOW_SEASON1_EPISODES.length
    ? window.SNOW_SEASON1_EPISODES
    : [{ id: 'ep01', num: 1, title: '第 1 集 · 熄灭的 3 号灯塔', act: '第一幕', building: '3号小灯塔', ambient: './assets/audio/ambience/amb_snow_wind.mp3', clips: [] }];
  const EASTER_EGGS = Array.isArray(window.SNOW_EASTER_EGGS) ? window.SNOW_EASTER_EGGS : [];

  // ---------------- 2. 状态持久化（含逐集解锁与每日步数归档） ----------------
  function formatDateKey(d) {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }
  function todayKey() { return formatDateKey(new Date()); }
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
      todaySteps: 1200,
      stepBank: 1200,
      totalKm: 1.28,
      ember: 260,
      stardust: 8,
      collectCount: 0,
      runsDone: 0,
      upgradesStarted: 0,
      boostsUsed: 0,
      unlockedEp: 1, // 逐集顺序解锁：初始仅解锁第 1 集
      completedEps: {},
      claimedQuests: {},
      removedProps: {},
      placedTrees: [],
      dailyLogs: { [tk]: { steps: 1200, km: 0.86, runs: 0, indoorSteps: 0, outdoorSteps: 0 } },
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
      const numOr = (v, fb) => (typeof v === 'number' && Number.isFinite(v) ? v : fb);
      merged.todaySteps = numOr(merged.todaySteps, 0);
      merged.stepBank = numOr(merged.stepBank, merged.todaySteps);
      merged.totalKm = numOr(merged.totalKm, 0);
      merged.ember = numOr(merged.ember, 260);
      merged.stardust = numOr(merged.stardust, 8);
      merged.collectCount = numOr(merged.collectCount, 0);
      merged.runsDone = numOr(merged.runsDone, 0);
      merged.upgradesStarted = numOr(merged.upgradesStarted, 0);
      merged.boostsUsed = numOr(merged.boostsUsed, 0);
      merged.buildings = Object.assign({}, def.buildings);
      BUILDING_DEFS.forEach((b) => {
        const oldB = (parsed.buildings && parsed.buildings[b.id] && typeof parsed.buildings[b.id] === 'object')
          ? parsed.buildings[b.id]
          : {};
        const nb = Object.assign({}, def.buildings[b.id], oldB);
        nb.level = Math.max(1, Math.min(MAX_BUILDING_LEVEL, Math.floor(numOr(nb.level, 1))));
        nb.gx = numOr(nb.gx, b.gx);
        nb.gy = numOr(nb.gy, b.gy);
        nb.upgradeEndAt = numOr(nb.upgradeEndAt, 0);
        nb.upgradeTotalMs = numOr(nb.upgradeTotalMs, 0);
        nb.lastCollectAt = numOr(nb.lastCollectAt, Date.now());
        if (migrated && typeof oldB.gx === 'number' && Number.isFinite(oldB.gx)) {
          nb.gx = oldB.gx + 6;
          nb.gy = oldB.gy + 6;
        }
        merged.buildings[b.id] = nb;
      });
      // 自动修复旧存档中驱雾火盆塔(20,21)与主灯塔(19,19,3x3)的重叠坐标
      if (merged.buildings.lh_1 && merged.buildings.brazier_1) {
        const l1 = merged.buildings.lh_1;
        const br = merged.buildings.brazier_1;
        if (br.gx < l1.gx + 3 && br.gx + 2 > l1.gx && br.gy < l1.gy + 3 && br.gy + 2 > l1.gy) {
          br.gx = 21;
          br.gy = 22;
        }
      }
      merged.removedProps = migrated ? {} : (parsed.removedProps && typeof parsed.removedProps === 'object' ? parsed.removedProps : {});
      merged.placedTrees = Array.isArray(parsed.placedTrees)
        ? parsed.placedTrees
          .filter((t) => t && typeof t.gx === 'number' && typeof t.gy === 'number' && t.shopId)
          .map((t) => (migrated ? Object.assign({}, t, { gx: t.gx + 6, gy: t.gy + 6 }) : t))
        : [];
      merged.dailyLogs = parsed.dailyLogs && typeof parsed.dailyLogs === 'object' ? Object.assign({}, parsed.dailyLogs) : {};
      merged.completedEps = parsed.completedEps && typeof parsed.completedEps === 'object' ? Object.assign({}, parsed.completedEps) : {};
      merged.claimedQuests = parsed.claimedQuests && typeof parsed.claimedQuests === 'object' ? Object.assign({}, parsed.claimedQuests) : {};
      if (typeof merged.unlockedEp !== 'number' || !Number.isFinite(merged.unlockedEp) || merged.unlockedEp < 1) merged.unlockedEp = 1;
      const tk = todayKey();
      if (merged.dayKey !== tk) {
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
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (_) {}
  }

  // ---------------- 3. 原生 Android 导航级混音 & 轻音效 ----------------
  function getAudioPlugin() {
    return window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.SnowAudioDuck;
  }

  const SFX_MAP = {
    ui_tap: './assets/sfx/sfx_build_place.mp3',
    ui_collect: './assets/sfx/sfx_collect_ember.mp3',
    town_upgrade: './assets/sfx/sfx_upgrade_done.mp3',
  };
  const sfxCache = {};
  function playSfx(name) {
    // 运动期间绝不用 WebView <audio> 播轻音效，彻底防止抢占 QQ 音乐焦点！
    if (runSession) return;
    try {
      const src = SFX_MAP[name] || `./assets/sfx/${name}.mp3`;
      if (!sfxCache[name]) sfxCache[name] = new Audio(src);
      const a = sfxCache[name];
      a.currentTime = 0;
      a.volume = 0.65;
      a.play().catch(() => {});
    } catch (_) {}
  }

  // ---------------- 4. DOM 与精灵图加载 ----------------
  const $ = (id) => document.getElementById(id);
  const canvas = $('town-canvas');
  const ctx = canvas.getContext('2d');

  const SPRITES = {};
  [
    'lighthouse_lv3.png', 'lighthouse_lv4.png', 'lighthouse_lv5.png',
    'small_lighthouse.png', 'small_lighthouse_lv2.png', 'small_lighthouse_lv3.png',
    'windmill_lv2.png', 'windmill_lv3.png', 'windmill_lv4.png',
    'postoffice_lv2.png', 'postoffice_lv3.png', 'postoffice_lv4.png',
    'teahouse_lv2.png', 'teahouse_lv3.png', 'teahouse_lv4.png',
    'greenhouse_lv2.png', 'greenhouse_lv3.png', 'greenhouse_lv4.png',
    'brazier_lv2.png', 'brazier_lv3.png', 'brazier_lv4.png',
    'cottage_lv1.png', 'cottage_lv2.png', 'cottage_lv3.png',
    'courier_npc.png', 'courier_body.png', 'courier_leg_l.png', 'courier_leg_r.png',
    'snowy_pine.png',
    'tree_birch.png', 'tree_berry_pine.png', 'tree_frost_sakura.png', 'tree_aurora_ancient.png',
    'snow_mountain_peak.png', 'snow_mountain_clean.png', 'wooden_pier.png', 'mail_boat.png',
  ].forEach((f) => {
    const img = new Image();
    img.src = `./assets/sprites/${f}`;
    SPRITES[f] = img;
  });

  // ---------------- 5. 四层峡湾暖冬小镇画布 & 相机视野限制 ----------------
  const GRID = 40;
  const PLAY_MIN_X = 6;
  const PLAY_MAX_X = 34;
  const PLAY_MIN_Y = 7;
  const SEA_START_GY = 31.2; // 扩大村庄内部空间，同时南岸海湾视野开阔
  const TILE_W = 86;
  const TILE_H = 44;

  const cam = { x: 0, y: 0, zoom: 0.84, minZoom: 0.64, maxZoom: 1.75 };

  function getDynamicMinZoom() {
    const w = canvas ? (canvas.clientWidth || 1280) : 1280;
    const h = canvas ? (canvas.clientHeight || 720) : 720;
    // 保证无论宽屏电脑还是手机，缩放到最大视野时四周都完全被群山与大海填满，绝不露山外空白！
    return Math.max(0.64, w / 2100, h / 1280);
  }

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

  // 严格限制镜头观看范围在「连绵群山 + 广阔村庄 + 南岸大海」构图区内，绝不露出山外空白！
  function clampCamera() {
    const minZ = getDynamicMinZoom();
    if (cam.zoom < minZ) cam.zoom = minZ;
    const centerRef = isoToWorld(20, 21.5);
    const zoomSlack = Math.max(0, (cam.zoom - minZ) / 0.8);
    const maxSpanX = 360 + zoomSlack * 420;
    const maxSpanY = 230 + zoomSlack * 290;
    cam.x = Math.max(centerRef.x - maxSpanX, Math.min(centerRef.x + maxSpanX, cam.x));
    cam.y = Math.max(centerRef.y - maxSpanY, Math.min(centerRef.y + maxSpanY, cam.y));
  }

  function centerCameraOnMain() {
    const mainPos = state.buildings.lh_1;
    const center = isoToWorld(mainPos.gx + 1.5, mainPos.gy + 2.2);
    cam.x = center.x;
    cam.y = center.y;
    clampCamera();
  }

  // 厚实纵深 5 排群山环抱（彻底盖满西北/北/东北/西/东全视野角落！）+ 山麓融雪松林 + 广阔海湾浮冰
  const MOUNTAIN_RING = [];
  const FOOTHILL_PINES = [];
  const SNOW_DRIFTS = [];
  const SNOW_CRYSTALS = [];
  const ICE_FLOES = [];
  (function buildFjordBackdrop() {
    let s = 9088128;
    const rand = () => { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296; };

    // 1) 北侧 + 西北/东北大纵深连绵雪山海（精简重叠山体数量但放大单峰覆盖，满屏无缝且渲染快 2 倍！）
    const northRows = [
      { gy: -14.2, step: 6.8, sMin: 2.05, sMax: 2.48, back: true },
      { gy: -9.5,  step: 6.0, sMin: 1.80, sMax: 2.22, back: true },
      { gy: -4.8,  step: 5.2, sMin: 1.50, sMax: 1.88, back: true },
      { gy: 0.6,   step: 4.5, sMin: 1.02, sMax: 1.28, back: false },
    ];
    for (const row of northRows) {
      for (let gx = -16; gx <= 54; gx += row.step) {
        MOUNTAIN_RING.push({
          gx: gx + (rand() - 0.5) * 1.2,
          gy: row.gy + (rand() - 0.5) * 0.9,
          scale: row.sMin + rand() * (row.sMax - row.sMin),
          back: row.back,
        });
      }
    }

    // 2) 西侧多层雪山壁（最前排退到 gx=1.6，确保不侵入村庄平地）
    const westCols = [
      { gx: -12.5, step: 6.4, sMin: 1.90, sMax: 2.35, back: true },
      { gx: -6.8,  step: 5.5, sMin: 1.55, sMax: 1.92, back: true },
      { gx: -1.4,  step: 4.8, sMin: 1.22, sMax: 1.50, back: true },
      { gx: 1.6,   step: 4.4, sMin: 0.95, sMax: 1.20, back: false },
    ];
    for (const col of westCols) {
      for (let gy = 4; gy <= 30; gy += col.step) {
        MOUNTAIN_RING.push({
          gx: col.gx + (rand() - 0.5) * 1.0,
          gy: gy + (rand() - 0.5) * 1.2,
          scale: col.sMin + rand() * (col.sMax - col.sMin),
          back: col.back,
        });
      }
    }

    // 3) 东侧多层雪山壁（最前排退到 gx=37.8，确保不侵入村庄平地）
    const eastCols = [
      { gx: 51.0, step: 6.4, sMin: 1.90, sMax: 2.35, back: true },
      { gx: 45.2, step: 5.5, sMin: 1.55, sMax: 1.92, back: true },
      { gx: 40.2, step: 4.8, sMin: 1.22, sMax: 1.50, back: true },
      { gx: 37.8, step: 4.4, sMin: 0.95, sMax: 1.20, back: false },
    ];
    for (const col of eastCols) {
      for (let gy = 4; gy <= 33; gy += col.step) {
        MOUNTAIN_RING.push({
          gx: col.gx + (rand() - 0.5) * 1.0,
          gy: gy + (rand() - 0.5) * 1.2,
          scale: col.sMin + rand() * (col.sMax - col.sMin),
          back: col.back,
        });
      }
    }
    MOUNTAIN_RING.sort((a, b) => (a.gx + a.gy) - (b.gx + b.gy));

    // 严格校验点位是否落在任何山体贴图覆盖范围内（零容忍：一棵树都不允许长到山上！）
    const isOnMountain = (gx, gy) => {
      if (gx < 6.4 || gx > 33.4 || gy < 6.6) return true;
      for (const m of MOUNTAIN_RING) {
        const dx = gx - m.gx;
        const dy = gy - m.gy;
        // 山体在等距视图中横向占 ~3.8*scale，向山谷下延 ~4.2*scale
        if (Math.hypot(dx, dy) < 3.9 * m.scale) return true;
      }
      return false;
    };

    // 山脚平地边缘覆雪松林：只长在彻底离开山体的平坦雪地上，绝不贴到山坡上！（后续统一并入 WILD_PROPS，支持点击选中 + 10火种清除）
    const foothillSeen = new Set();
    const pushFoothill = (gxRaw, gyRaw) => {
      const gx = Math.round(gxRaw);
      const gy = Math.round(gyRaw);
      const key = `${gx},${gy}`;
      if (foothillSeen.has(key)) return;
      if (isOnMountain(gx + 0.5, gy + 0.5)) return;
      for (const b of BUILDING_DEFS) {
        if (gx >= b.gx && gx < b.gx + b.size && gy >= b.gy && gy < b.gy + b.size) return;
      }
      foothillSeen.add(key);
      FOOTHILL_PINES.push({ gx, gy, scale: 0.78 + rand() * 0.26, swayPhase: rand() * Math.PI * 2 });
    };
    for (let gx = 7; gx <= 32; gx += 2) {
      pushFoothill(gx, 7 + Math.floor(rand() * 2));
    }
    for (let gy = 8; gy <= 28; gy += 2) {
      pushFoothill(7 + Math.floor(rand() * 2), gy);
      pushFoothill(31 + Math.floor(rand() * 2), gy);
    }
    FOOTHILL_PINES.sort((a, b) => (a.gx + a.gy) - (b.gx + b.gy));

    // 盆地内柔和立体雪丘起伏阴影
    for (let i = 0; i < 28; i++) {
      SNOW_DRIFTS.push({
        gx: 6 + rand() * 28,
        gy: 7 + rand() * 22,
        rx: 65 + rand() * 95,
        ry: 28 + rand() * 44,
        warm: rand() > 0.45,
      });
    }

    // 蓬松积雪微光雪晶
    for (let i = 0; i < 95; i++) {
      SNOW_CRYSTALS.push({ gx: 5 + rand() * 30, gy: 6 + rand() * 24, phase: rand() * Math.PI * 2, r: 1.4 + rand() * 1.6 });
    }

    // 南岸宽阔冬海上的漂浮多边形浮冰块（告别生硬椭圆）
    for (let i = 0; i < 20; i++) {
      const verts = [];
      const sides = 6 + Math.floor(rand() * 3);
      for (let k = 0; k < sides; k++) {
        const ang = (k / sides) * Math.PI * 2;
        const radMul = 0.72 + rand() * 0.42;
        verts.push({ c: Math.cos(ang) * radMul, s: Math.sin(ang) * radMul });
      }
      ICE_FLOES.push({
        gx: -4 + rand() * 46,
        gy: SEA_START_GY + 2.6 + rand() * 14,
        rx: 24 + rand() * 34,
        ry: 11 + rand() * 15,
        phase: rand() * Math.PI * 2,
        verts,
      });
    }
  })();

  // 南岸海边：岸边木桥 → 往海里伸出的码头 → 缆绳系在码头旁边的暖冬小船
  const PIER_ANCHOR = { gx: 20.4, gy: SEA_START_GY + 2.8 };
  const BOAT_ANCHOR = { gx: 23.6, gy: SEA_START_GY + 4.3 };
  let boatRockBoost = 0;
  let boatScreenRect = null;

  // 野生覆雪松树、灌木与圆石（严格限制在平坦雪谷内，绝不落到任何山坡上！）
  function isInitialTileBlocked(tx, ty) {
    if (tx < PLAY_MIN_X + 2 || tx >= PLAY_MAX_X - 2 || ty < PLAY_MIN_Y + 2 || ty >= Math.floor(SEA_START_GY) - 1) return true;
    for (const m of MOUNTAIN_RING) {
      if (Math.hypot(tx + 0.5 - m.gx, ty + 0.5 - m.gy) < 4.2 * m.scale) return true;
    }
    for (const b of BUILDING_DEFS) {
      if (tx >= b.gx && tx < b.gx + b.size && ty >= b.gy && ty < b.gy + b.size) return true;
    }
    if (tx === 20 || ty === 20) return true;
    if (ty >= Math.floor(SEA_START_GY) - 3 && Math.abs(tx - 20) <= 3) return true;
    return false;
  }

  const WILD_PROPS = [];
  (function generateWildProps() {
    let seed = 20261215;
    const rand = () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };
    const used = new Set();
    const tryAdd = (type, count, prefix) => {
      let idx = 0;
      for (let tries = 0; tries < 1800 && idx < count; tries++) {
        const gx = PLAY_MIN_X + 1 + Math.floor(rand() * (PLAY_MAX_X - PLAY_MIN_X - 2));
        const gy = PLAY_MIN_Y + 1 + Math.floor(rand() * (Math.floor(SEA_START_GY) - PLAY_MIN_Y - 2));
        const key = `${gx},${gy}`;
        if (used.has(key) || isInitialTileBlocked(gx, gy)) continue;
        used.add(key);
        WILD_PROPS.push({ id: `${prefix}_${idx}`, type, gx, gy, scale: 0.82 + rand() * 0.28, swayPhase: rand() * Math.PI * 2 });
        idx += 1;
      }
    };
    tryAdd('pine', 38, 'wild_pine');
    tryAdd('bush', 32, 'wild_bush');
    tryAdd('rock', 12, 'wild_rock');
    // 将最外圈山脚松树也统一接入可点击/可消耗 10 火种清除的野生障碍（清除后可向外扩展建房/种树！）
    FOOTHILL_PINES.forEach((fp, idx) => {
      const key = `${fp.gx},${fp.gy}`;
      if (used.has(key)) return;
      used.add(key);
      WILD_PROPS.push({ id: `foothill_pine_${idx}`, type: 'pine', gx: fp.gx, gy: fp.gy, scale: fp.scale, swayPhase: fp.swayPhase, isFoothill: true });
    });
  })();

  // 碰撞检测（可建区已适度外扩至山脚平地，清除最外圈松树后即可向外建房种树；仍严禁落入大海或山坡！）
  function canPlaceRect(gx, gy, size, ignoreBuildingId, ignoreTreeUid) {
    if (gx < PLAY_MIN_X + 1 || gy < PLAY_MIN_Y || gx + size > PLAY_MAX_X - 1 || gy + size > Math.floor(SEA_START_GY)) return false;
    const cx = gx + size / 2;
    const cy = gy + size / 2;
    for (const m of MOUNTAIN_RING) {
      if (Math.hypot(cx - m.gx, cy - m.gy) < 3.9 * m.scale) return false;
    }
    for (const b of BUILDING_DEFS) {
      if (b.id === ignoreBuildingId) continue;
      const st = state.buildings[b.id];
      if (gx < st.gx + b.size && gx + size > st.gx && gy < st.gy + b.size && gy + size > st.gy) return false;
    }
    for (const p of WILD_PROPS) {
      if (state.removedProps[p.id]) continue;
      if (p.gx >= gx && p.gx < gx + size && p.gy >= gy && p.gy < gy + size) return false;
    }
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
    return { gx: 2, gy: 2 };
  }

  // 飘雪、冷风与山岚粒子
  const SNOWFLAKES = Array.from({ length: 84 }, () => ({
    x: Math.random(), y: Math.random(),
    r: 1.4 + Math.random() * 2.8,
    vx: -0.052 - Math.random() * 0.065,
    vy: 0.042 + Math.random() * 0.072,
    alpha: 0.45 + Math.random() * 0.5,
  }));
  const WIND_STREAKS = Array.from({ length: 10 }, () => ({
    x: Math.random(), y: Math.random(),
    len: 75 + Math.random() * 115,
    speed: 0.22 + Math.random() * 0.2,
    alpha: 0.13 + Math.random() * 0.16,
  }));

  // ---------------- 6. 手绘童话风骨骼驱动信使 NPC + 雪地双脚脚印 ----------------
  const COURIER_WAYPOINTS = [
    { gx: 18.4, gy: 20.5 }, // 步数风车与主灯塔之间通道
    { gx: 18.5, gy: 18.2 }, // 主灯塔北侧广场（真实建筑前后遮挡）
    { gx: 22.2, gy: 18.2 }, // 极光温室与雪松邮局路口
    { gx: 22.4, gy: 20.8 }, // 主灯塔东侧大道
    { gx: 24.4, gy: 23.2 }, // 东侧居民楼小径
    { gx: 21.4, gy: 26.2 }, // 暖炉茶屋南大道
    { gx: 20.5, gy: 28.8 }, // 南岸海边木桥码头看海看小船！
    { gx: 18.6, gy: 26.6 }, // 5号海风小舍旁雪滩路
    { gx: 15.2, gy: 23.2 }, // 西侧居民楼与6号灯塔路口
    { gx: 18.4, gy: 22.4 }, // 回到镇中心广场
  ];

  const SNOW_FOOTPRINTS = []; // [{ gx, gy, angle, side, bornAt }]

  const courier = {
    gx: 18.4, gy: 22.4,
    wpIdx: 1,
    dirX: 1,       // +1 朝右 / -1 朝左
    isBack: false, // false 正面朝前(走近镜头) / true 真实背面朝后(走远)
    stridePhase: 0,
    lastStepSign: 1,
    action: 'walk', // 'walk' | 'idle_look' | 'check_mail' | 'wave'
    actionUntil: 0,
    speech: COURIER_LINES[0],
    speechUntil: Date.now() + 5500,
    nextSpeechAt: Date.now() + 7200,
    lineIdx: 0,
    screenRect: null,
  };

  function triggerCourierSpeech(forceNext, customLine) {
    if (customLine) {
      courier.speech = customLine;
    } else {
      courier.lineIdx = forceNext
        ? (courier.lineIdx + 1) % COURIER_LINES.length
        : Math.floor(Math.random() * COURIER_LINES.length);
      courier.speech = COURIER_LINES[courier.lineIdx];
    }
    const now = Date.now();
    courier.speechUntil = now + 5000;
    courier.nextSpeechAt = now + 6800 + Math.random() * 2600;
  }

  function updateCourier(now, dt) {
    if (now < courier.actionUntil) {
      // 驻足/翻信/挥手时轻轻呼吸
      return;
    }
    courier.action = 'walk';
    const targetWp = COURIER_WAYPOINTS[courier.wpIdx];
    const dx = targetWp.gx - courier.gx;
    const dy = targetWp.gy - courier.gy;
    const dist = Math.hypot(dx, dy);

    if (dist < 0.15) {
      const atPier = targetWp.gy >= 27.6;
      courier.wpIdx = (courier.wpIdx + 1) % COURIER_WAYPOINTS.length;
      courier.action = atPier ? 'idle_look' : (Math.random() < 0.45 ? 'check_mail' : 'idle_look');
      courier.actionUntil = now + (atPier ? 3600 : 2000 + Math.random() * 1600);
      if (atPier) triggerCourierSpeech(false, '海风吹着真舒服，小船轻轻晃呢~');
      return;
    }

    const speed = 0.42 * dt; // 悠闲自然的真实人类漫步速度
    const vx = (dx / dist) * speed;
    const vy = (dy / dist) * speed;
    courier.gx += vx;
    courier.gy += vy;

    // 计算等距屏幕方向：wx 正为右、负为左；wy 正为朝前走近镜头(正面)、负为朝后走远(背面)！
    const wStep = isoToWorld(dx, dy);
    if (Math.abs(wStep.x) > 0.01) courier.dirX = wStep.x >= 0 ? 1 : -1;
    if (Math.abs(wStep.y) > 0.01) courier.isBack = wStep.y < 0;

    courier.stridePhase += dt * 5.6;
    const stepSign = Math.sin(courier.stridePhase) >= 0 ? 1 : -1;
    if (stepSign !== courier.lastStepSign) {
      courier.lastStepSign = stepSign;
      // 在雪地上压出一枚左右交替的真实浅蓝凹陷脚印！
      const perpX = -(dy / dist) * 0.14 * stepSign;
      const perpY = (dx / dist) * 0.14 * stepSign;
      SNOW_FOOTPRINTS.push({
        gx: courier.gx + perpX,
        gy: courier.gy + perpY,
        angle: Math.atan2(wStep.y, wStep.x),
        bornAt: now,
      });
      if (SNOW_FOOTPRINTS.length > 42) SNOW_FOOTPRINTS.shift();
    }

    if (now >= courier.nextSpeechAt) triggerCourierSpeech(false);
  }

  // 绘制皮克斯手绘质感 + 真实迈腿步态的立体信使（基于精细手绘分层模型驱动）
  function drawArticulatedCourier(pos, now) {
    const z = cam.zoom * 0.96;
    const walking = courier.action === 'walk';
    const waving = courier.action === 'wave';
    const checking = courier.action === 'check_mail';
    const stride = walking ? Math.sin(courier.stridePhase) : 0;
    const stepLiftL = walking ? Math.max(0, stride) : 0;
    const stepLiftR = walking ? Math.max(0, -stride) : 0;
    const bob = walking
      ? Math.abs(Math.sin(courier.stridePhase)) * 3.8 * z
      : (waving ? Math.abs(Math.sin(now * 0.012)) * 5.5 * z : Math.sin(now * 0.0028) * 1.0 * z);

    const bodyImg = SPRITES['courier_body.png'];
    const legLImg = SPRITES['courier_leg_l.png'];
    const legRImg = SPRITES['courier_leg_r.png'];
    const fallbackImg = SPRITES['courier_npc.png'];

    // 脚底柔和雪地接触阴影（随脚步轻呼吸）
    ctx.fillStyle = 'rgba(22, 52, 82, 0.28)';
    ctx.beginPath();
    ctx.ellipse(pos.x, pos.y + 3 * z, (18 + Math.abs(stride) * 3.5) * z, 7.6 * z, 0, 0, Math.PI * 2);
    ctx.fill();

    const totalH = 92 * z;
    const totalW = totalH * (146 / 256);

    ctx.save();
    ctx.translate(pos.x, pos.y);
    ctx.scale(courier.dirX, 1);

    if (bodyImg && bodyImg.complete && bodyImg.naturalWidth > 0 && legLImg && legLImg.complete && legRImg && legRImg.complete) {
      const scaleRatio = totalW / 146;
      const bodyW = bodyImg.naturalWidth * scaleRatio;
      const bodyH = bodyImg.naturalHeight * scaleRatio;
      const legLW = legLImg.naturalWidth * scaleRatio;
      const legLH = legLImg.naturalHeight * scaleRatio;
      const legRW = legRImg.naturalWidth * scaleRatio;
      const legRH = legRImg.naturalHeight * scaleRatio;

      // 1. 远侧右腿（手绘雪地靴，反向相位迈步 + 抬靴倾斜）
      ctx.save();
      ctx.translate(5 * z - stride * 7.5 * z, -legRH * 0.92 - stepLiftR * 5.2 * z);
      ctx.rotate(-stride * 0.28);
      ctx.drawImage(legRImg, -legRW * 0.45, 0, legRW, legRH);
      ctx.restore();

      // 2. 近侧左腿（手绘雪地靴，正向相位迈步 + 抬靴倾斜）
      ctx.save();
      ctx.translate(-5 * z + stride * 7.5 * z, -legLH * 0.92 - stepLiftL * 5.2 * z);
      ctx.rotate(stride * 0.28);
      ctx.drawImage(legLImg, -legLW * 0.55, 0, legLW, legLH);
      ctx.restore();

      // 3. 手绘上身（棉袄毛领兜帽 + 围巾 + 棕色皮邮包，自带前倾、轻摇与弹性呼吸）
      ctx.save();
      const bodyTilt = walking
        ? (0.045 + stride * 0.05)
        : (waving ? Math.sin(now * 0.015) * 0.08 : (checking ? 0.06 : 0));
      const stretchY = walking ? 1 + Math.abs(stride) * 0.028 : 1 + Math.sin(now * 0.003) * 0.012;
      const squashX = 1 / Math.sqrt(stretchY);
      ctx.translate(0, -totalH * 0.24 - bob);
      ctx.rotate(bodyTilt);
      ctx.scale(squashX, stretchY);
      ctx.drawImage(bodyImg, -bodyW * 0.5, -bodyH * 0.96, bodyW, bodyH);

      // 朝后走远时，在手绘风帽基础上叠加柔和暖色背影光影层次，体现朝向变化
      if (courier.isBack && walking) {
        ctx.fillStyle = 'rgba(202, 92, 42, 0.22)';
        ctx.beginPath();
        ctx.ellipse(2 * z, -bodyH * 0.68, bodyW * 0.24, bodyH * 0.16, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    } else if (fallbackImg && fallbackImg.complete && fallbackImg.naturalWidth > 0) {
      ctx.translate(0, -bob);
      ctx.drawImage(fallbackImg, -totalW / 2, -totalH, totalW, totalH);
    }

    ctx.restore();

    courier.screenRect = { x: pos.x - totalW * 0.55, y: pos.y - totalH - 6 * z, w: totalW * 1.1, h: totalH + 10 * z };

    // 头顶暖心卡通气泡对白
    if (now < courier.speechUntil && courier.speech) {
      ctx.font = '800 12px "PingFang SC","Microsoft YaHei",sans-serif';
      const tw = ctx.measureText(courier.speech).width + 20;
      const th = 28;
      const bx = pos.x - tw / 2;
      const by = pos.y - totalH - bob - 26;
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

  // ---------------- 7. 移动建筑 / 清除障碍 / 步数商城逻辑 ----------------
  let selectedTarget = null;
  let placementMode = null;

  function enterMoveBuilding(id) {
    const def = BUILDING_DEFS.find((b) => b.id === id);
    const st = state.buildings[id];
    if (!def || !st) return;
    const vis = getBuildingVisual(def, st.level);
    closeSheet();
    placementMode = {
      kind: 'move_building', id, size: def.size, gx: st.gx, gy: st.gy,
      sprite: vis.sprite, scale: vis.scale, name: def.shortName,
    };
    showPlacementBar(`✋ 移动「${def.shortName}」：直接拖动建筑到绿色空地，点模型上方 ✓ 确定`);
  }

  function enterMoveShopTree(uid) {
    const t = state.placedTrees.find((x) => x.uid === uid);
    if (!t) return;
    const def = SHOP_TREES.find((s) => s.id === t.shopId);
    closeSheet();
    placementMode = {
      kind: 'move_tree', id: uid, shopId: t.shopId, size: 1, gx: t.gx, gy: t.gy,
      sprite: def.sprite, scale: def.scale, name: def.name,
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
      Math.max(1, Math.min(GRID - 3, centerGrid.gy)),
      1
    );
    placementMode = {
      kind: 'buy_tree', shopId: def.id, size: 1, gx: start.gx, gy: start.gy,
      sprite: def.sprite, scale: def.scale, name: def.name, priceSteps: def.priceSteps,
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
      showToast('此处有障碍或与其他建筑重叠，请拖动到绿色空地！');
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
      state.placedTrees.push({ uid: `st_${Date.now()}_${Math.floor(Math.random() * 1000)}`, shopId: pm.shopId, gx: pm.gx, gy: pm.gy });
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

  // ---------------- 8. 建筑产出、1→2→3 级升级与 2 倍速加速 ----------------
  function getBrazierReadyEmber() {
    const def = BUILDING_DEFS.find((b) => b.id === 'brazier_1');
    const st = state.buildings.brazier_1;
    const spec = getBrazierSpec(def, st.level);
    const elapsedHrs = Math.max(0, (Date.now() - (st.lastCollectAt || Date.now())) / 3600000);
    return Math.min(spec.maxStore, Math.floor(elapsedHrs * spec.rate));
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
        st.level = Math.min(MAX_BUILDING_LEVEL, st.level + 1);
        changed = true;
        playSfx('town_upgrade');
        showToast(st.level >= MAX_BUILDING_LEVEL
          ? `🎉 ${def.name} 已满级至 Lv.3，解锁顶级满级外观！`
          : `🎉 ${def.name} 升级至 Lv.${st.level}，已解锁全新进阶外观！`);
      }
    }
    if (changed) {
      saveState();
      updateHud();
      if (selectedTarget && selectedTarget.kind === 'building') renderSheet();
    }
  }

  function collectBrazier() {
    const def = BUILDING_DEFS.find((b) => b.id === 'brazier_1');
    const spec = getBrazierSpec(def, state.buildings.brazier_1.level);
    const ready = getBrazierReadyEmber();
    if (ready <= 0) { showToast(`火盆正在积攒暖光火种（每小时生成 ${spec.rate} 个）`); return; }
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
    if (st.level >= MAX_BUILDING_LEVEL) { showToast(`★ ${def.shortName} 已达满级 Lv.${MAX_BUILDING_LEVEL}！`); return; }
    if (st.upgradeEndAt > Date.now()) { showToast('该建筑正在升级中，可使用极光星尘 2 倍速加速！'); return; }
    const spec = getBuildingUpgradeSpec(def, st.level);
    if (!spec) return;
    if (state.ember < spec.cost) { showToast(`暖光火种不足！升至 Lv.${spec.nextLevel} 需要 ${spec.cost} 个。`); return; }
    state.ember -= spec.cost;
    st.upgradeTotalMs = spec.sec * 1000;
    st.upgradeEndAt = Date.now() + st.upgradeTotalMs;
    st.boosted2x = false;
    state.upgradesStarted += 1;
    saveState();
    playSfx('town_upgrade');
    showToast(`⚒ ${def.shortName} 开始升至 Lv.${spec.nextLevel}（耗时 ${Math.round(spec.sec / 3600)} 小时）`);
    updateHud();
    renderSheet();
  }

  function boostUpgrade2x(id) {
    const def = BUILDING_DEFS.find((b) => b.id === id);
    const st = state.buildings[id];
    if (!def || !st || st.upgradeEndAt <= Date.now()) return;
    if (state.stardust < 1) { showToast('极光星尘不足！完成送信或邮局任务即可获得。'); return; }
    const now = Date.now();
    state.stardust -= 1;
    st.upgradeEndAt = now + Math.max(1000, Math.floor((st.upgradeEndAt - now) / 2));
    st.boosted2x = true;
    state.boostsUsed += 1;
    saveState();
    playSfx('ui_collect');
    showToast(`✦ 极光星尘生效！${def.shortName} 升级速度 2 倍加速（剩余时间减半）`);
    updateHud();
    renderSheet();
  }

  // ---------------- 9. 离屏静态大背景 + 预烘培光晕贴图（0 实时渐变分配 + 视口裁切绘制，彻底杜绝卡死！） ----------------
  let hitBoxes = [];
  let brazierBubbleRect = null;
  let ghostScreenRect = null;

  // 预烘培 4 张 96x96 光晕小图，替代每帧 20+ 次 createRadialGradient 分配！
  function makeGlowSprite(r, g, b) {
    const c = document.createElement('canvas');
    c.width = 96; c.height = 96;
    const gctx = c.getContext('2d');
    const grad = gctx.createRadialGradient(48, 48, 2, 48, 48, 48);
    grad.addColorStop(0, `rgba(${r}, ${g}, ${b}, 1)`);
    grad.addColorStop(0.55, `rgba(${r}, ${g}, ${b}, 0.32)`);
    grad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);
    gctx.fillStyle = grad;
    gctx.fillRect(0, 0, 96, 96);
    return c;
  }
  const GLOW_SPRITES = {
    warm: makeGlowSprite(255, 210, 110),
    aurora: makeGlowSprite(165, 130, 255),
    emerald: makeGlowSprite(120, 255, 220),
    pink: makeGlowSprite(255, 192, 224),
  };
  function drawGlow(kind, cx, cy, rx, ry, alpha) {
    const img = GLOW_SPRITES[kind];
    if (!img || alpha <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.drawImage(img, cx - rx, cy - ry, rx * 2, ry * 2);
    ctx.restore();
  }
  const textWidthCache = new Map();
  function cachedTextWidth(font, text) {
    const key = `${font}|${text}`;
    let w = textWidthCache.get(key);
    if (w === undefined) {
      ctx.font = font;
      w = ctx.measureText(text).width;
      if (textWidthCache.size > 200) textWidthCache.clear();
      textWidthCache.set(key, w);
    }
    return w;
  }

  const CACHE_MIN_X = -2050;
  const CACHE_MAX_X = 1950;
  const CACHE_MIN_Y = -480;
  const CACHE_MAX_Y = 2280;
  const CACHE_SCALE = 0.50; // 2000×1380 GPU 友好尺寸，绝不触发 Edge 软件回退！
  let backdropCanvas = null;
  let backdropBakedWithMtn = false;

  function ensureBackdropCache() {
    const mtnImg = SPRITES['snow_mountain_clean.png'] || SPRITES['snow_mountain_peak.png'];
    const mtnReady = !!(mtnImg && mtnImg.complete && mtnImg.naturalWidth > 0);
    if (backdropCanvas && (backdropBakedWithMtn || !mtnReady)) return;

    const cw = Math.round((CACHE_MAX_X - CACHE_MIN_X) * CACHE_SCALE);
    const ch = Math.round((CACHE_MAX_Y - CACHE_MIN_Y) * CACHE_SCALE);
    if (!backdropCanvas) {
      backdropCanvas = document.createElement('canvas');
      backdropCanvas.width = cw;
      backdropCanvas.height = ch;
    }
    const bctx = backdropCanvas.getContext('2d');
    const toC = (wx, wy) => ({ x: (wx - CACHE_MIN_X) * CACHE_SCALE, y: (wy - CACHE_MIN_Y) * CACHE_SCALE });

    // 1. 柔和暖冬覆雪基底
    const bgG = bctx.createLinearGradient(0, 0, 0, ch);
    bgG.addColorStop(0, '#ddecf8');
    bgG.addColorStop(0.55, '#eaf5fc');
    bgG.addColorStop(1, '#dcecf7');
    bctx.fillStyle = bgG;
    bctx.fillRect(0, 0, cw, ch);

    // 2. 盆地立体雪丘起伏
    for (const dr of SNOW_DRIFTS) {
      const wpos = isoToWorld(dr.gx, dr.gy);
      const dp = toC(wpos.x, wpos.y);
      const rx = dr.rx * CACHE_SCALE;
      const ry = dr.ry * CACHE_SCALE;
      const dg = bctx.createRadialGradient(dp.x, dp.y, 2, dp.x, dp.y, rx);
      if (dr.warm) {
        dg.addColorStop(0, 'rgba(255, 253, 248, 0.72)');
        dg.addColorStop(1, 'rgba(255, 253, 248, 0)');
      } else {
        dg.addColorStop(0, 'rgba(182, 214, 238, 0.34)');
        dg.addColorStop(1, 'rgba(182, 214, 238, 0)');
      }
      bctx.fillStyle = dg;
      bctx.beginPath();
      bctx.ellipse(dp.x, dp.y, rx, ry, 0, 0, Math.PI * 2);
      bctx.fill();
    }

    // 3. 默认覆雪主干道（纯视觉不阻挡自由移动）
    const roadSegments = [
      { gx: 20, gy: 13, w: 1.35, h: SEA_START_GY - 13.4 },
      { gx: 13, gy: 20, w: 14, h: 1.35 },
    ];
    bctx.fillStyle = 'rgba(196, 214, 230, 0.65)';
    for (const seg of roadSegments) {
      const r1 = toC(isoToWorld(seg.gx, seg.gy).x, isoToWorld(seg.gx, seg.gy).y);
      const r2 = toC(isoToWorld(seg.gx + seg.w, seg.gy).x, isoToWorld(seg.gx + seg.w, seg.gy).y);
      const r3 = toC(isoToWorld(seg.gx + seg.w, seg.gy + seg.h).x, isoToWorld(seg.gx + seg.w, seg.gy + seg.h).y);
      const r4 = toC(isoToWorld(seg.gx, seg.gy + seg.h).x, isoToWorld(seg.gx, seg.gy + seg.h).y);
      bctx.beginPath();
      bctx.moveTo(r1.x, r1.y); bctx.lineTo(r2.x, r2.y); bctx.lineTo(r3.x, r3.y); bctx.lineTo(r4.x, r4.y);
      bctx.closePath();
      bctx.fill();
    }

    // 4. 南侧渐变冬日海面与弯曲雪滩海岸线
    const c1 = toC(isoToWorld(-28, SEA_START_GY - 0.6).x, isoToWorld(-28, SEA_START_GY - 0.6).y);
    const c2 = toC(isoToWorld(GRID + 28, SEA_START_GY - 0.6).x, isoToWorld(GRID + 28, SEA_START_GY - 0.6).y);
    const c3 = toC(isoToWorld(GRID + 28, SEA_START_GY + 46).x, isoToWorld(GRID + 28, SEA_START_GY + 46).y);
    const c4 = toC(isoToWorld(-28, SEA_START_GY + 46).x, isoToWorld(-28, SEA_START_GY + 46).y);
    const seaGrad = bctx.createLinearGradient(c1.x, c1.y, c4.x, c4.y);
    seaGrad.addColorStop(0, '#8ad2e3');
    seaGrad.addColorStop(0.12, '#4ba2c7');
    seaGrad.addColorStop(0.36, '#2773a3');
    seaGrad.addColorStop(0.75, '#194d78');
    seaGrad.addColorStop(1, '#103456');
    bctx.fillStyle = seaGrad;
    bctx.beginPath();
    bctx.moveTo(c1.x, c1.y); bctx.lineTo(c2.x, c2.y); bctx.lineTo(c3.x, c3.y); bctx.lineTo(c4.x, c4.y);
    bctx.closePath();
    bctx.fill();

    bctx.fillStyle = '#e7f4fb';
    bctx.beginPath();
    const shorePts = [];
    for (let gx = -12; gx <= GRID + 12; gx += 2) {
      const curve = Math.sin(gx * 0.24) * 0.65 + Math.cos(gx * 0.13) * 0.35;
      const wp = isoToWorld(gx, SEA_START_GY + curve);
      shorePts.push(toC(wp.x, wp.y));
    }
    const backL = toC(isoToWorld(-12, SEA_START_GY - 3.0).x, isoToWorld(-12, SEA_START_GY - 3.0).y);
    const backR = toC(isoToWorld(GRID + 12, SEA_START_GY - 3.0).x, isoToWorld(GRID + 12, SEA_START_GY - 3.0).y);
    bctx.moveTo(backL.x, backL.y); bctx.lineTo(backR.x, backR.y);
    for (let i = shorePts.length - 1; i >= 0; i--) bctx.lineTo(shorePts[i].x, shorePts[i].y);
    bctx.closePath();
    bctx.fill();

    bctx.strokeStyle = 'rgba(198, 232, 245, 0.85)';
    bctx.lineWidth = 8 * CACHE_SCALE;
    bctx.beginPath();
    shorePts.forEach((p, idx) => (idx === 0 ? bctx.moveTo(p.x, p.y) : bctx.lineTo(p.x, p.y)));
    bctx.stroke();

    // 5. 一次性预烘培全部三面环绕雪山（每帧 160 次大贴图 → 降至 0 次！）
    if (mtnReady) {
      for (const m of MOUNTAIN_RING) {
        const wp = isoToWorld(m.gx, m.gy);
        const mp = toC(wp.x, wp.y);
        const mw = 350 * CACHE_SCALE * m.scale;
        const mh = mw * (mtnImg.naturalHeight / mtnImg.naturalWidth);
        bctx.drawImage(mtnImg, mp.x - mw / 2, mp.y - mh * 0.72, mw, mh);
      }
      backdropBakedWithMtn = true;
    }
  }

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

  function drawWinterSeaAndCoast(now, viewW, viewH) {
    // 静态海面与弯曲雪滩已预烘培至 backdropCanvas，此处合并绘制动态海浪泡沫、浮冰与碎金倒影！
    ctx.lineCap = 'round';
    for (let layer = 0; layer < 4; layer++) {
      const waveShift = Math.sin(now * 0.0018 + layer * 1.7) * 0.28;
      ctx.strokeStyle = `rgba(242, 252, 255, ${0.55 - layer * 0.11})`;
      ctx.lineWidth = (3.0 - layer * 0.5) * cam.zoom;
      ctx.beginPath();
      for (let segStart = -6 + layer * 1.3; segStart <= GRID + 4; segStart += 5.4) {
        const midGx = segStart + 1.4;
        const midGy = SEA_START_GY + 0.55 + layer * 1.65;
        const midPt = worldToScreen(isoToWorld(midGx, midGy).x, isoToWorld(midGx, midGy).y);
        if (midPt.x < -220 || midPt.x > viewW + 220 || midPt.y < -120 || midPt.y > viewH + 120) continue;
        for (let step = 0; step <= 4; step++) {
          const gx = segStart + step * 0.72;
          const curve = Math.sin(gx * 0.24 + layer * 0.4) * 0.52 + Math.cos(gx * 0.14) * 0.28;
          const gyLine = SEA_START_GY + 0.55 + layer * 1.65 + waveShift + curve;
          const wp = worldToScreen(isoToWorld(gx, gyLine).x, isoToWorld(gx, gyLine).y);
          if (step === 0) ctx.moveTo(wp.x, wp.y);
          else ctx.lineTo(wp.x, wp.y);
        }
      }
      ctx.stroke();
    }

    // 立体多边形浮冰块（带视口裁剪，零屏幕外浪费）
    for (const fl of ICE_FLOES) {
      const drift = Math.sin(now * 0.0007 + fl.phase) * 0.45;
      const fp = worldToScreen(isoToWorld(fl.gx + drift, fl.gy).x, isoToWorld(fl.gx + drift, fl.gy).y);
      const rx = fl.rx * cam.zoom;
      const ry = fl.ry * cam.zoom;
      if (fp.x < -rx - 20 || fp.x > viewW + rx + 20 || fp.y < -ry - 20 || fp.y > viewH + ry + 20) continue;
      const drawPoly = (dyOff) => {
        ctx.beginPath();
        fl.verts.forEach((v, idx) => {
          const vx = fp.x + v.c * rx;
          const vy = fp.y + dyOff + v.s * ry;
          if (idx === 0) ctx.moveTo(vx, vy);
          else ctx.lineTo(vx, vy);
        });
        ctx.closePath();
      };
      drawPoly(4.5 * cam.zoom);
      ctx.fillStyle = 'rgba(130, 198, 224, 0.78)';
      ctx.fill();
      drawPoly(0);
      ctx.fillStyle = 'rgba(238, 250, 255, 0.88)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.92)';
      ctx.lineWidth = Math.max(1, 1.3 * cam.zoom);
      ctx.stroke();
    }

    // 暖光灯塔与码头海面碎金倒影（预烘培光晕贴图，0 实时渐变开销）
    const refPos = worldToScreen(isoToWorld(20.6, SEA_START_GY + 4.4).x, isoToWorld(20.6, SEA_START_GY + 4.4).y);
    const refR = 175 * cam.zoom;
    drawGlow('warm', refPos.x, refPos.y, refR, refR * 0.42, 0.28);
  }

  // 绘制连接雪岸与外伸码头的精致覆雪木桥（桥桩入水、逐块木板、两侧木护栏与麻绳）
  function drawShoreBridge(now) {
    const z = cam.zoom;
    const gxCenter = 20.55;
    const gyStart = SEA_START_GY - 0.85; // 稳稳搭在雪滩岸边
    const gyEnd = PIER_ANCHOR.gy + 0.15; // 顺畅衔接外伸码头平台
    const halfW = 0.72;

    const pt = (gx, gy, elevPx) => {
      const s = worldToScreen(isoToWorld(gx, gy).x, isoToWorld(gx, gy).y);
      return { x: s.x, y: s.y - (elevPx || 0) * z };
    };

    // 1. 木桥下方水面投影
    const sh1 = pt(gxCenter - halfW, gyStart + 0.6, -4);
    const sh2 = pt(gxCenter + halfW, gyStart + 0.6, -4);
    const sh3 = pt(gxCenter + halfW, gyEnd, -4);
    const sh4 = pt(gxCenter - halfW, gyEnd, -4);
    ctx.fillStyle = 'rgba(18, 56, 86, 0.34)';
    ctx.beginPath();
    ctx.moveTo(sh1.x, sh1.y); ctx.lineTo(sh2.x, sh2.y); ctx.lineTo(sh3.x, sh3.y); ctx.lineTo(sh4.x, sh4.y);
    ctx.closePath();
    ctx.fill();

    // 2. 入水支撑木桥桩 + 桩脚水波白圈
    const postGys = [gyStart + 0.5, (gyStart + gyEnd) * 0.5, gyEnd - 0.35];
    for (const py of postGys) {
      [-halfW, halfW].forEach((side) => {
        const base = pt(gxCenter + side, py, -14);
        const top = pt(gxCenter + side, py, 24);
        // 入水水花白圈
        if (py > SEA_START_GY) {
          ctx.strokeStyle = 'rgba(235, 250, 255, 0.52)';
          ctx.lineWidth = Math.max(1, 1.4 * z);
          ctx.beginPath();
          ctx.ellipse(base.x, base.y + 2 * z, 7.5 * z, 3.2 * z, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.strokeStyle = '#5c381c';
        ctx.lineWidth = 6.5 * z;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(base.x, base.y);
        ctx.lineTo(top.x, top.y);
        ctx.stroke();
      });
    }

    // 2.5 岸边桥头自然积雪斜坡底座（画在木板下方，不遮挡木桥面板！）
    const shoreHead = pt(gxCenter, gyStart - 0.15, 4);
    ctx.fillStyle = 'rgba(222, 239, 250, 0.9)';
    ctx.beginPath();
    ctx.ellipse(shoreHead.x, shoreHead.y + 4 * z, 28 * z, 11 * z, -0.35, 0, Math.PI * 2);
    ctx.fill();

    // 3. 逐块暖棕木桥面板（微拱形 + 木板缝 + 边缘薄雪）
    const planks = 12;
    for (let i = 0; i < planks; i++) {
      const t0 = i / planks;
      const t1 = (i + 0.88) / planks;
      const y0 = gyStart + (gyEnd - gyStart) * t0;
      const y1 = gyStart + (gyEnd - gyStart) * t1;
      const arch = Math.sin(t0 * Math.PI) * 6; // 微微优雅起拱
      const p1 = pt(gxCenter - halfW, y0, 12 + arch);
      const p2 = pt(gxCenter + halfW, y0, 12 + arch);
      const p3 = pt(gxCenter + halfW, y1, 12 + arch);
      const p4 = pt(gxCenter - halfW, y1, 12 + arch);

      ctx.fillStyle = i % 2 === 0 ? '#b9814c' : '#a8713e';
      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y); ctx.lineTo(p3.x, p3.y); ctx.lineTo(p4.x, p4.y);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#6c421f';
      ctx.lineWidth = Math.max(0.8, 1.1 * z);
      ctx.stroke();

      // 桥边点缀少许蓬松白雪
      if (i % 3 === 0 || i === 1) {
        ctx.fillStyle = 'rgba(246, 252, 255, 0.9)';
        ctx.beginPath();
        ctx.ellipse((p1.x + p4.x) * 0.5 + 3 * z, (p1.y + p4.y) * 0.5, 6 * z, 3 * z, 0.3, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 4. 桥两侧立柱与下垂粗麻绳护栏
    [-halfW, halfW].forEach((side) => {
      const railPts = postGys.map((py, idx) => pt(gxCenter + side, py, 24 + (idx === 1 ? 5 : 0)));
      // 麻绳扶手
      ctx.strokeStyle = '#d7b57c';
      ctx.lineWidth = 2.6 * z;
      ctx.beginPath();
      for (let i = 0; i < railPts.length - 1; i++) {
        const a = railPts[i]; const b = railPts[i + 1];
        ctx.moveTo(a.x, a.y);
        ctx.quadraticCurveTo((a.x + b.x) / 2, (a.y + b.y) / 2 + 5 * z, b.x, b.y);
      }
      ctx.stroke();
      // 立柱顶雪帽
      for (const rp of railPts) {
        ctx.fillStyle = '#7c4c26';
        ctx.beginPath(); ctx.arc(rp.x, rp.y, 4.0 * z, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#f5fbff';
        ctx.beginPath(); ctx.ellipse(rp.x, rp.y - 2.2 * z, 4.2 * z, 2.2 * z, 0, 0, Math.PI * 2); ctx.fill();
      }
    });
  }

  function drawPierAndBoat(now, dt) {
    if (boatRockBoost > 0) boatRockBoost = Math.max(0, boatRockBoost - dt * 2.2);
    const z = cam.zoom;

    // 1. 先绘制连接雪岸与外伸码头的精致木桥
    drawShoreBridge(now);

    // 2. 外伸在海面上的白松湾双灯木码头
    const pierPos = worldToScreen(isoToWorld(PIER_ANCHOR.gx, PIER_ANCHOR.gy + 1.2).x, isoToWorld(PIER_ANCHOR.gx, PIER_ANCHOR.gy + 1.2).y);
    // 码头下方水影
    ctx.fillStyle = 'rgba(16, 52, 82, 0.34)';
    ctx.beginPath();
    ctx.ellipse(pierPos.x, pierPos.y + 38 * z, 118 * z, 42 * z, 0.24, 0, Math.PI * 2);
    ctx.fill();

    const pierImg = SPRITES['wooden_pier.png'];
    const pW = 268 * z;
    if (pierImg && pierImg.complete && pierImg.naturalWidth > 0) {
      const pH = pW * (pierImg.naturalHeight / pierImg.naturalWidth);
      ctx.drawImage(pierImg, pierPos.x - pW * 0.5, pierPos.y - pH * 0.46, pW, pH);
    }
    // 码头暖橘色双灯笼光晕（预烘培光晕贴图）
    const lp = 0.85 + Math.sin(now * 0.004) * 0.15;
    [-46, 36].forEach((ox, idx) => {
      const lx = pierPos.x + ox * z;
      const ly = pierPos.y + (idx === 0 ? -16 : 26) * z;
      const lr = 56 * z;
      drawGlow('warm', lx, ly, lr, lr, 0.44 * lp);
    });

    // 3. 停靠在码头旁边的暖冬小邮船（独立清晰停靠、系船缆绳、水面倒影、灯笼倒影与烟囱袅袅白烟！）
    const bPos = worldToScreen(isoToWorld(BOAT_ANCHOR.gx, BOAT_ANCHOR.gy).x, isoToWorld(BOAT_ANCHOR.gx, BOAT_ANCHOR.gy).y);
    const bobY = Math.sin(now * 0.0024) * 3.8 * z;
    const rock = (Math.sin(now * 0.0019) * 0.045) + Math.sin(now * 0.015) * 0.1 * boatRockBoost;

    // 船底深海倒影
    ctx.fillStyle = 'rgba(14, 46, 74, 0.42)';
    ctx.beginPath();
    ctx.ellipse(bPos.x + 2 * z, bPos.y + 22 * z, 72 * z, 24 * z, -0.22, 0, Math.PI * 2);
    ctx.fill();

    // 船体周围 2 层荡漾扩散水波纹
    for (let rIdx = 0; rIdx < 2; rIdx++) {
      const ripple = ((now * 0.00048) + rIdx * 0.5) % 1;
      ctx.strokeStyle = `rgba(235, 250, 255, ${0.46 * (1 - ripple)})`;
      ctx.lineWidth = Math.max(1, 1.8 * z);
      ctx.beginPath();
      ctx.ellipse(bPos.x, bPos.y + 20 * z, (68 + ripple * 46) * z, (24 + ripple * 16) * z, -0.2, 0, Math.PI * 2);
      ctx.stroke();
    }

    // 船头系向码头缆桩的物理麻绳（随小船摇摆微微垂落！）
    const bollardX = pierPos.x + 26 * z;
    const bollardY = pierPos.y + 18 * z;
    const bowTieX = bPos.x - 42 * z;
    const bowTieY = bPos.y + bobY - 4 * z;
    ctx.strokeStyle = '#caa268';
    ctx.lineWidth = Math.max(1.2, 2.4 * z);
    ctx.beginPath();
    ctx.moveTo(bollardX, bollardY);
    ctx.quadraticCurveTo((bollardX + bowTieX) * 0.5, (bollardY + bowTieY) * 0.5 + 14 * z, bowTieX, bowTieY);
    ctx.stroke();

    // 船头提灯暖金色海面倒影
    const lanRefX = bPos.x - 56 * z;
    const lanRefY = bPos.y + 26 * z;
    drawGlow('warm', lanRefX, lanRefY, 34 * z, 15 * z, 0.55 * lp);

    // 船体精灵图
    const boatImg = SPRITES['mail_boat.png'];
    const bW = 192 * z;
    const bH = boatImg && boatImg.naturalWidth > 0 ? bW * (boatImg.naturalHeight / boatImg.naturalWidth) : 148 * z;
    ctx.save();
    ctx.translate(bPos.x, bPos.y + bobY);
    ctx.rotate(rock);
    if (boatImg && boatImg.complete && boatImg.naturalWidth > 0) {
      ctx.drawImage(boatImg, -bW / 2, -bH * 0.62, bW, bH);
    }
    ctx.restore();

    // 小船舱顶小烟囱袅袅升起的暖白色蒸汽小云团（细节拉满！）
    for (let p = 0; p < 3; p++) {
      const life = ((now * 0.00045) + p * 0.33) % 1;
      const sx = bPos.x + 34 * z - life * 18 * z + Math.sin(now * 0.003 + p) * 4 * z;
      const sy = bPos.y + bobY - 62 * z - life * 32 * z;
      const sr = (4.5 + life * 8.5) * z;
      ctx.fillStyle = `rgba(255, 253, 248, ${(1 - life) * 0.58})`;
      ctx.beginPath();
      ctx.arc(sx, sy, sr, 0, Math.PI * 2);
      ctx.fill();
    }

    boatScreenRect = { x: bPos.x - bW / 2, y: bPos.y - bH * 0.62, w: bW, h: bH };
  }

  // 绘制树干纹丝不动、仅上方树冠枝叶随寒风摇曳的真实树木（根部锚定水平切变算法）
  function drawSwayingTree(img, baseX, baseY, sw, sh, now, phase, strength) {
    if (!img || !img.complete || img.naturalWidth <= 0) return;
    const shear = Math.sin(now * 0.0022 + phase) * (strength || 0.055);
    ctx.save();
    // 原点精准锚定在树根扎进雪地的位置：y=0 处水平位移为 0（树干不动），顶部 y=-sh 处随风轻摆！
    ctx.translate(baseX, baseY);
    ctx.transform(1, 0, shear, 1, 0, 0);
    ctx.drawImage(img, -sw / 2, -sh, sw, sh);
    ctx.restore();
  }

  function renderTown(now, dt) {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w || !h) return;

    clampCamera();
    const maxDpr = w > 1200 ? 1.25 : 1.5;
    const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
    const targetW = Math.round(w * dpr);
    const targetH = Math.round(h * dpr);
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // 1. 严格按当前视口裁切绘制静态雪山 + 雪丘 + 海湾缓存（仅拷贝屏幕可见区域，彻底杜绝大纹理卡死！）
    ensureBackdropCache();
    ctx.fillStyle = '#ddecf8';
    ctx.fillRect(0, 0, w, h);
    if (backdropCanvas && backdropCanvas.width > 0 && backdropCanvas.height > 0) {
      const visMinX = cam.x - (w / 2) / cam.zoom;
      const visMaxX = cam.x + (w / 2) / cam.zoom;
      const visMinY = cam.y - (h / 2) / cam.zoom;
      const visMaxY = cam.y + (h / 2) / cam.zoom;
      const cMinX = Math.max(CACHE_MIN_X, visMinX);
      const cMaxX = Math.min(CACHE_MAX_X, visMaxX);
      const cMinY = Math.max(CACHE_MIN_Y, visMinY);
      const cMaxY = Math.min(CACHE_MAX_Y, visMaxY);
      if (cMaxX > cMinX && cMaxY > cMinY) {
        const sx = (cMinX - CACHE_MIN_X) * CACHE_SCALE;
        const sy = (cMinY - CACHE_MIN_Y) * CACHE_SCALE;
        const sw = (cMaxX - cMinX) * CACHE_SCALE;
        const sh = (cMaxY - cMinY) * CACHE_SCALE;
        const dx = (cMinX - cam.x) * cam.zoom + w / 2;
        const dy = (cMinY - cam.y) * cam.zoom + h / 2;
        const dw = (cMaxX - cMinX) * cam.zoom;
        const dh = (cMaxY - cMinY) * cam.zoom;
        ctx.drawImage(backdropCanvas, sx, sy, sw, sh, dx, dy, dw, dh);
      }
    }

    // 仅在【拖动建筑 / 种植商城树】时才柔和浮现可建区域网格线（已外扩至山脚可清除松林边缘）
    if (placementMode) {
      ctx.strokeStyle = 'rgba(102, 152, 196, 0.36)';
      ctx.lineWidth = Math.max(0.8, cam.zoom);
      const maxGY = Math.floor(SEA_START_GY);
      ctx.beginPath();
      for (let gx = PLAY_MIN_X + 1; gx <= PLAY_MAX_X - 1; gx++) {
        const a1 = worldToScreen(isoToWorld(gx, PLAY_MIN_Y).x, isoToWorld(gx, PLAY_MIN_Y).y);
        const a2 = worldToScreen(isoToWorld(gx, maxGY).x, isoToWorld(gx, maxGY).y);
        ctx.moveTo(a1.x, a1.y); ctx.lineTo(a2.x, a2.y);
      }
      for (let gy = PLAY_MIN_Y; gy <= maxGY; gy++) {
        const b1 = worldToScreen(isoToWorld(PLAY_MIN_X + 1, gy).x, isoToWorld(PLAY_MIN_X + 1, gy).y);
        const b2 = worldToScreen(isoToWorld(PLAY_MAX_X - 1, gy).x, isoToWorld(PLAY_MAX_X - 1, gy).y);
        ctx.moveTo(b1.x, b1.y); ctx.lineTo(b2.x, b2.y);
      }
      ctx.stroke();
    }

    // 2. 蓬松积雪上的微光雪晶（单批合并填充，从 95 次 fill 降为 1 次！）
    ctx.fillStyle = 'rgba(255, 255, 255, 0.68)';
    ctx.beginPath();
    for (const cr of SNOW_CRYSTALS) {
      const cp = worldToScreen(isoToWorld(cr.gx, cr.gy).x, isoToWorld(cr.gx, cr.gy).y);
      if (cp.x < 0 || cp.x > w || cp.y < 0 || cp.y > h) continue;
      if (Math.sin(now * 0.002 + cr.phase) < -0.25) continue;
      const rr = cr.r * cam.zoom;
      ctx.moveTo(cp.x + rr, cp.y);
      ctx.arc(cp.x, cp.y, rr, 0, Math.PI * 2);
    }
    ctx.fill();

    // 3. 信使走过的真实雪地双脚脚印（10 秒后被新雪缓缓盖平消散）
    for (let i = SNOW_FOOTPRINTS.length - 1; i >= 0; i--) {
      const fp = SNOW_FOOTPRINTS[i];
      const age = (now - fp.bornAt) / 10000;
      if (age >= 1) { SNOW_FOOTPRINTS.splice(i, 1); continue; }
      const sp = worldToScreen(isoToWorld(fp.gx, fp.gy).x, isoToWorld(fp.gx, fp.gy).y);
      if (sp.x < -20 || sp.x > w + 20 || sp.y < -20 || sp.y > h + 20) continue;
      ctx.save();
      ctx.translate(sp.x, sp.y);
      ctx.rotate(fp.angle);
      ctx.fillStyle = `rgba(116, 158, 194, ${(1 - age) * 0.56})`;
      ctx.beginPath();
      ctx.ellipse(0, 0, 4.4 * cam.zoom, 2.3 * cam.zoom, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 4. 南岸动态海浪泡沫、多边形浮冰与碎金倒影
    drawWinterSeaAndCoast(now, w, h);

    // 5. 更新立体信使并按等距深度排序统一渲染（含最外圈山脚松树、镇内野生松树灌木、建筑、商城树、信使、码头小船）
    const pineImg = SPRITES['snowy_pine.png'];
    updateCourier(now, dt);

    const renderables = [];
    WILD_PROPS.forEach((p) => {
      if (!state.removedProps[p.id]) renderables.push({ depth: p.gx + p.gy + 1, kind: 'wild', data: p });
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
    renderables.push({ depth: courier.gx + courier.gy + 0.45, kind: 'courier', data: courier });
    renderables.push({ depth: PIER_ANCHOR.gx + PIER_ANCHOR.gy + 2.5, kind: 'harbor' });
    renderables.sort((a, b) => a.depth - b.depth);

    hitBoxes = [];
    brazierBubbleRect = null;

    for (const item of renderables) {
      if (item.kind === 'harbor') {
        drawPierAndBoat(now, dt);
      } else if (item.kind === 'wild') {
        const p = item.data;
        const isSel = selectedTarget && selectedTarget.kind === 'wild' && selectedTarget.id === p.id;
        if (isSel) drawIsoDiamond(p.gx, p.gy, 1, 'rgba(255, 120, 90, 0.42)', '#ff6b4a');
        const pos = worldToScreen(isoToWorld(p.gx + 0.5, p.gy + 0.5).x, isoToWorld(p.gx + 0.5, p.gy + 0.5).y);
        if (pos.x < -120 || pos.x > w + 120 || pos.y < -140 || pos.y > h + 140) continue;
        if (p.type === 'pine') {
          const sw = 72 * cam.zoom * p.scale;
          const sh = 92 * cam.zoom * p.scale;
          ctx.fillStyle = 'rgba(26, 56, 86, 0.2)';
          ctx.beginPath(); ctx.ellipse(pos.x, pos.y + 4 * cam.zoom, sw * 0.34, sw * 0.15, 0, 0, Math.PI * 2); ctx.fill();
          drawSwayingTree(pineImg, pos.x, pos.y + 12 * cam.zoom, sw, sh, now, p.swayPhase, 0.062);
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
        if (isSel) drawIsoDiamond(t.gx, t.gy, 1, 'rgba(110, 235, 175, 0.45)', '#38d39f');
        const pos = worldToScreen(isoToWorld(t.gx + 0.5, t.gy + 0.5).x, isoToWorld(t.gx + 0.5, t.gy + 0.5).y);
        if (pos.x < -140 || pos.x > w + 140 || pos.y < -180 || pos.y > h + 140) continue;
        if (def.id === 'tree_aurora_ancient' || def.id === 'tree_frost_sakura') {
          const glowR = (def.id === 'tree_aurora_ancient' ? 58 : 42) * cam.zoom;
          drawGlow(def.id === 'tree_aurora_ancient' ? 'emerald' : 'pink', pos.x, pos.y - 26 * cam.zoom, glowR, glowR, 0.36);
        }
        const img = SPRITES[def.sprite];
        const sw = 80 * cam.zoom * def.scale;
        const sh = sw * (img && img.naturalWidth > 0 ? img.naturalHeight / img.naturalWidth : 1.15);
        ctx.fillStyle = 'rgba(26, 56, 86, 0.22)';
        ctx.beginPath(); ctx.ellipse(pos.x, pos.y + 4 * cam.zoom, sw * 0.34, sw * 0.15, 0, 0, Math.PI * 2); ctx.fill();
        drawSwayingTree(img, pos.x, pos.y + 12 * cam.zoom, sw, sh, now, t.gx + t.gy, 0.052);
        hitBoxes.push({ kind: 'shop_tree', id: t.uid, x: pos.x - sw / 2, y: pos.y - sh + 12 * cam.zoom, w: sw, h: sh });
      } else if (item.kind === 'building') {
        const b = item.data;
        const st = item.st;
        const isSel = selectedTarget && selectedTarget.kind === 'building' && selectedTarget.id === b.id;
        const isUpgrading = st.upgradeEndAt > now;

        // 建筑脚下柔和雪堆底座（选中或移动时才显示明黄高亮）
        if (isSel || placementMode) {
          drawIsoDiamond(st.gx, st.gy, b.size, isSel ? 'rgba(255, 224, 118, 0.48)' : 'rgba(182, 222, 245, 0.32)', isSel ? '#ffd24c' : 'rgba(120, 165, 200, 0.45)');
        }

        const centerW = isoToWorld(st.gx + b.size / 2, st.gy + b.size / 2);
        const pos = worldToScreen(centerW.x, centerW.y);
        if (pos.x < -220 || pos.x > w + 220 || pos.y < -260 || pos.y > h + 220) continue;

        // 建筑脚下柔和自然雪影
        ctx.fillStyle = 'rgba(28, 60, 92, 0.18)';
        ctx.beginPath();
        ctx.ellipse(pos.x, pos.y + 6 * cam.zoom, (b.size === 3 ? 78 : 54) * cam.zoom, (b.size === 3 ? 34 : 24) * cam.zoom, 0, 0, Math.PI * 2);
        ctx.fill();

        if (b.id.startsWith('lh_') || b.kind === 'brazier' || b.kind === 'house') {
          const glowR = (b.id === 'lh_1' ? 88 : b.kind === 'house' ? 46 : 54) * cam.zoom;
          const pulse = 0.85 + Math.sin(now * 0.003 + st.gx) * 0.15;
          drawGlow('warm', pos.x, pos.y - 24 * cam.zoom, glowR, glowR, (b.kind === 'house' ? 0.24 : 0.34) * pulse);
        }
        if (isUpgrading && st.boosted2x) {
          const aurR = 62 * cam.zoom;
          drawGlow('aurora', pos.x, pos.y - 20 * cam.zoom, aurR, aurR, 0.42);
        }

        const vis = getBuildingVisual(b, st.level);
        const img = SPRITES[vis.sprite];
        const baseW = (b.size === 3 ? 176 : 120) * cam.zoom * vis.scale;
        const drawH = baseW * (img && img.naturalWidth > 0 ? img.naturalHeight / img.naturalWidth : 1.05);
        const drawX = pos.x - baseW / 2;
        const drawY = pos.y - drawH + (b.size === 3 ? 34 : 24) * cam.zoom;

        if (st.level >= 2) {
          const evoR = (b.size === 3 ? 82 : 56) * cam.zoom;
          drawGlow(st.level >= 3 ? 'emerald' : 'warm', pos.x, pos.y - 26 * cam.zoom, evoR, evoR, st.level >= 3 ? 0.36 : 0.32);
        }
        if (img && img.complete && img.naturalWidth > 0) ctx.drawImage(img, drawX, drawY, baseW, drawH);

        // 居民楼与暖炉茶屋烟囱袅袅升起的暖冬炊烟
        if (b.kind === 'house' || b.kind === 'teahouse') {
          for (let sm = 0; sm < 2; sm++) {
            const life = ((now * 0.00038) + sm * 0.5 + st.gx * 0.13) % 1;
            const smX = pos.x + baseW * 0.14 - life * 16 * cam.zoom + Math.sin(now * 0.002 + sm) * 3 * cam.zoom;
            const smY = drawY + drawH * 0.14 - life * 28 * cam.zoom;
            const smR = (3.5 + life * 7.5) * cam.zoom;
            ctx.fillStyle = `rgba(255, 253, 248, ${(1 - life) * 0.52})`;
            ctx.beginPath();
            ctx.arc(smX, smY, smR, 0, Math.PI * 2);
            ctx.fill();
          }
        }

        if (st.level >= 2) {
          for (let sp = 0; sp < (st.level >= 3 ? 4 : 2); sp++) {
            const ang = now * 0.0018 + sp * 1.9 + st.gx;
            ctx.fillStyle = st.level >= 3 ? 'rgba(160, 255, 232, 0.92)' : 'rgba(255, 236, 150, 0.92)';
            ctx.beginPath();
            ctx.arc(pos.x + Math.cos(ang) * (baseW * 0.38), drawY + drawH * 0.36 + Math.sin(ang * 1.3) * 14 * cam.zoom, 2.4 * cam.zoom, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        hitBoxes.push({ kind: 'building', id: b.id, x: drawX, y: drawY, w: baseW, h: drawH });

        if (cam.zoom >= 0.62) {
          const label = `${b.shortName} Lv.${st.level}`;
          const lFont = `800 ${Math.round(11 * Math.min(cam.zoom, 1.2))}px "PingFang SC","Microsoft YaHei",sans-serif`;
          const tw = cachedTextWidth(lFont, label) + 14;
          const th = 19;
          drawRoundedRect(pos.x - tw / 2, pos.y + 8 * cam.zoom, tw, th, 9);
          ctx.fillStyle = isSel ? 'rgba(255, 200, 62, 0.95)' : 'rgba(20, 36, 56, 0.78)';
          ctx.fill();
          ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = 1; ctx.stroke();
          ctx.font = lFont;
          ctx.fillStyle = isSel ? '#3a2204' : '#ffffff';
          ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText(label, pos.x, pos.y + 8 * cam.zoom + th / 2 + 0.5);
        }

        if (b.kind === 'windmill') {
          const kmText = `🌀 已走 ${state.totalKm.toFixed(2)} km`;
          const wFont = '900 12px "PingFang SC","Microsoft YaHei",sans-serif';
          const bw = cachedTextWidth(wFont, kmText) + 20;
          const bh = 26;
          drawRoundedRect(pos.x - bw / 2, drawY - 22, bw, bh, 12);
          ctx.fillStyle = '#fff5d6'; ctx.fill();
          ctx.strokeStyle = '#c97b28'; ctx.lineWidth = 2.4; ctx.stroke();
          ctx.font = wFont;
          ctx.fillStyle = '#6c3807'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText(kmText, pos.x, drawY - 22 + bh / 2 + 0.5);
        }

        if (b.kind === 'brazier') {
          const ready = getBrazierReadyEmber();
          if (ready > 0) {
            const floatY = Math.sin(now * 0.005) * 4;
            const bubbleText = `🔥 +${ready}`;
            const bFont = '900 13px "PingFang SC","Microsoft YaHei",sans-serif';
            const bw = cachedTextWidth(bFont, bubbleText) + 22;
            const bh = 30;
            const bx = pos.x - bw / 2;
            const by = drawY - 30 + floatY;
            drawRoundedRect(bx, by, bw, bh, 15);
            ctx.fillStyle = '#ffcf48'; ctx.fill();
            ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.4; ctx.stroke();
            ctx.font = bFont;
            ctx.fillStyle = '#5a2600'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            ctx.fillText(bubbleText, pos.x, by + bh / 2 + 0.5);
            brazierBubbleRect = { x: bx - 6, y: by - 6, w: bw + 12, h: bh + 12 };
          }
        }

        if (isUpgrading) {
          const remainSec = (st.upgradeEndAt - now) / 1000;
          const ratio = Math.max(0.05, Math.min(1, 1 - (st.upgradeEndAt - now) / Math.max(1, st.upgradeTotalMs)));
          const barW = 92; const barH = 12;
          const bx = pos.x - barW / 2; const by = drawY - 12;
          drawRoundedRect(bx, by, barW, barH, 6);
          ctx.fillStyle = 'rgba(18, 28, 44, 0.85)'; ctx.fill();
          drawRoundedRect(bx + 1.5, by + 1.5, (barW - 3) * ratio, barH - 3, 5);
          ctx.fillStyle = st.boosted2x ? '#c678ff' : '#ffd24c'; ctx.fill();
          const tText = `${st.boosted2x ? '✦2x ' : '⚒ '}${formatDuration(remainSec)}`;
          ctx.font = '900 11px "PingFang SC","Microsoft YaHei",sans-serif';
          ctx.fillStyle = '#ffffff'; ctx.strokeStyle = 'rgba(14, 24, 40, 0.9)'; ctx.lineWidth = 3;
          ctx.textAlign = 'center'; ctx.strokeText(tText, pos.x, by - 5); ctx.fillText(tText, pos.x, by - 5);
        }
      } else if (item.kind === 'courier') {
        const pos = worldToScreen(isoToWorld(courier.gx, courier.gy).x, isoToWorld(courier.gx, courier.gy).y);
        drawArticulatedCourier(pos, now);
      }
    }

    // 7. 移动建筑 / 种植商城树木 幽灵预览 + 模型正上方悬浮 ✓/✕
    if (placementMode) {
      const pm = placementMode;
      const ignoreB = pm.kind === 'move_building' ? pm.id : null;
      const ignoreT = pm.kind === 'move_tree' ? pm.id : null;
      const valid = canPlaceRect(pm.gx, pm.gy, pm.size, ignoreB, ignoreT);

      drawIsoDiamond(pm.gx, pm.gy, pm.size, valid ? 'rgba(68, 224, 146, 0.52)' : 'rgba(240, 82, 82, 0.55)', valid ? '#24c778' : '#ff4d4d');

      const centerW = isoToWorld(pm.gx + pm.size / 2, pm.gy + pm.size / 2);
      const pos = worldToScreen(centerW.x, centerW.y);
      const img = SPRITES[pm.sprite];
      const baseW = (pm.size === 3 ? 176 : pm.size === 2 ? 120 : 80) * cam.zoom * (pm.scale || 1);
      const drawH = baseW * (img && img.naturalWidth > 0 ? img.naturalHeight / img.naturalWidth : 1.15);
      const drawX = pos.x - baseW / 2;
      const drawY = pos.y - drawH + (pm.size === 3 ? 34 : pm.size === 2 ? 24 : 12) * cam.zoom;
      if (img && img.complete && img.naturalWidth > 0) {
        ctx.save(); ctx.globalAlpha = 0.88; ctx.drawImage(img, drawX, drawY, baseW, drawH); ctx.restore();
      }
      ghostScreenRect = { x: drawX - 18, y: drawY - 12, w: baseW + 36, h: drawH + 28 };
      const ctrl = $('floating-place-ctrl');
      ctrl.style.left = `${Math.max(90, Math.min(w - 90, pos.x))}px`;
      ctrl.style.top = `${Math.max(66, Math.min(h - 36, drawY - 8))}px`;
      $('btn-place-confirm').classList.toggle('invalid', !valid);
    } else {
      ghostScreenRect = null;
    }

    // 8. 飘雪与冷风特效（合并路径批量渲染，84 次 fill → 1 次，10 次 stroke → 1 次！）
    ctx.fillStyle = 'rgba(255, 255, 255, 0.78)';
    ctx.beginPath();
    for (const s of SNOWFLAKES) {
      s.x += s.vx * dt; s.y += s.vy * dt;
      if (s.x < -0.05) s.x = 1.05;
      if (s.y > 1.05) { s.y = -0.03; s.x = Math.random(); }
      const sx = s.x * w; const sy = s.y * h;
      ctx.moveTo(sx + s.r, sy);
      ctx.arc(sx, sy, s.r, 0, Math.PI * 2);
    }
    ctx.fill();

    ctx.strokeStyle = 'rgba(232, 247, 255, 0.22)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    for (const ws of WIND_STREAKS) {
      ws.x -= ws.speed * dt; ws.y += ws.speed * 0.25 * dt;
      if (ws.x < -0.25) { ws.x = 1.2; ws.y = Math.random() * 0.85; }
      const x1 = ws.x * w; const y1 = ws.y * h;
      ctx.moveTo(x1, y1); ctx.lineTo(x1 + ws.len, y1 - ws.len * 0.22);
    }
    ctx.stroke();
  }

  // ---------------- 10. 交互：拖拽、缩放、直接拖动建筑、点小船/信使/建筑 ----------------
  let dragState = null;
  let pinchStartDist = 0;
  let pinchStartZoom = 1;

  function handleCanvasTap(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const sx = clientX - rect.left;
    const sy = clientY - rect.top;

    if (placementMode) {
      const g = screenToGrid(sx, sy);
      const offset = Math.floor(placementMode.size / 2);
      placementMode.gx = Math.max(0, Math.min(GRID - placementMode.size, g.gx - offset));
      placementMode.gy = Math.max(0, Math.min(GRID - 1 - placementMode.size, g.gy - offset));
      playSfx('ui_tap');
      return;
    }

    if (brazierBubbleRect) {
      const r = brazierBubbleRect;
      if (sx >= r.x && sx <= r.x + r.w && sy >= r.y && sy <= r.y + r.h) { collectBrazier(); return; }
    }

    // 点中立体信使：挥手打招呼并换一句暖心对白！
    if (courier.screenRect) {
      const r = courier.screenRect;
      if (sx >= r.x - 10 && sx <= r.x + r.w + 10 && sy >= r.y - 10 && sy <= r.y + r.h + 10) {
        courier.action = 'wave';
        courier.isBack = false;
        courier.actionUntil = Date.now() + 1800;
        triggerCourierSpeech(true);
        playSfx('ui_tap');
        return;
      }
    }

    // 点中南岸小船：触发欢快摇晃小彩蛋！
    if (boatScreenRect) {
      const r = boatScreenRect;
      if (sx >= r.x && sx <= r.x + r.w && sy >= r.y && sy <= r.y + r.h) {
        boatRockBoost = 1.0;
        playSfx('ui_tap');
        showToast('⛵ 白松湾暖冬小邮船在海浪里轻轻摇了摇！');
        return;
      }
    }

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
    try { canvas.setPointerCapture(e.pointerId); } catch (_) {}
    const rect = canvas.getBoundingClientRect();
    const sx = e.clientX - rect.left;
    const sy = e.clientY - rect.top;
    let mode = 'pan';
    if (placementMode && ghostScreenRect) {
      const r = ghostScreenRect;
      if (sx >= r.x && sx <= r.x + r.w && sy >= r.y && sy <= r.y + r.h) mode = 'drag_ghost';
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
      placementMode.gy = Math.max(0, Math.min(GRID - 1 - placementMode.size, g.gy - offset));
    } else if (dragState.moved) {
      cam.x -= dx / cam.zoom;
      cam.y -= dy / cam.zoom;
      clampCamera();
    }
    dragState.lastX = e.clientX;
    dragState.lastY = e.clientY;
  });

  canvas.addEventListener('pointerup', (e) => {
    if (!dragState || dragState.id !== e.pointerId) return;
    if (!dragState.moved) handleCanvasTap(e.clientX, e.clientY);
    dragState = null;
  });
  canvas.addEventListener('pointercancel', () => { dragState = null; });
  canvas.addEventListener('lostpointercapture', () => { dragState = null; });

  canvas.addEventListener('wheel', (e) => {
    e.preventDefault();
    cam.zoom = Math.max(getDynamicMinZoom(), Math.min(cam.maxZoom, cam.zoom * (e.deltaY < 0 ? 1.12 : 0.89)));
    clampCamera();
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
      cam.zoom = Math.max(getDynamicMinZoom(), Math.min(cam.maxZoom, pinchStartZoom * (dist / pinchStartDist)));
      clampCamera();
    }
  }, { passive: true });

  // ---------------- 11. HUD、底部卡片、统计、商城与邮局 ----------------
  function updateHud() {
    const mainLv = state.buildings.lh_1.level;
    let warmth = 0; let buildingCount = 0; const now = Date.now();
    BUILDING_DEFS.forEach((b) => {
      const st = state.buildings[b.id];
      warmth += getBuildingWarmth(b, st.level);
      if (st.upgradeEndAt > now) buildingCount += 1;
    });
    state.placedTrees.forEach((t) => {
      const def = SHOP_TREES.find((s) => s.id === t.shopId);
      if (def) warmth += def.warmth;
    });
    $('hud-lh-lv').textContent = String(mainLv);
    $('hud-warmth').textContent = `主灯塔 Lv.${mainLv} · 小镇暖度 ${warmth}`;
    $('hud-builder-text').textContent = `施工中 ${buildingCount} / ${BUILDING_DEFS.length}`;
    $('val-steps').textContent = `${state.todaySteps.toLocaleString()} 步`;
    $('bar-steps').style.width = `${Math.min(100, Math.max(6, (state.todaySteps / 6000) * 100))}%`;
    $('val-ember').textContent = String(state.ember);
    $('bar-ember').style.width = `${Math.min(100, Math.max(8, (state.ember / 500) * 100))}%`;
    $('val-stardust').textContent = String(state.stardust);
    $('bar-stardust').style.width = `${Math.min(100, Math.max(8, (state.stardust / 20) * 100))}%`;
  }

  function closeSheet() { selectedTarget = null; $('building-sheet').classList.add('hidden'); }

  function renderSheet() {
    if (!selectedTarget) return;
    const btnUp = $('btn-bs-upgrade');
    const btnBoost = $('btn-bs-boost');
    const btnFinishTest = $('btn-bs-finish-test');
    const btnCollect = $('btn-bs-collect');
    const btnPost = $('btn-bs-post');
    const btnMove = $('btn-bs-move');
    const btnClear = $('btn-bs-clear');
    [btnUp, btnBoost, btnFinishTest, btnCollect, btnPost, btnMove, btnClear].forEach((b) => b.classList.add('hidden'));

    if (selectedTarget.kind === 'building') {
      const def = BUILDING_DEFS.find((b) => b.id === selectedTarget.id);
      const st = state.buildings[selectedTarget.id];
      if (!def || !st) return;
      const now = Date.now();
      const isUpgrading = st.upgradeEndAt > now;
      const isMax = st.level >= MAX_BUILDING_LEVEL;
      const nextSpec = getBuildingUpgradeSpec(def, st.level);
      const hrs = nextSpec ? Math.round(nextSpec.sec / 3600) : 0;
      const badge = isMax ? ' ★满级外形' : (st.level >= 2 ? ' ★进阶外形' : '');
      $('bs-title').textContent = `${def.name}  Lv.${st.level}/${MAX_BUILDING_LEVEL}${badge}`;
      $('bs-desc').textContent = def.desc;
      let statsHtml = `<span class="stat-pill">当前暖度：${getBuildingWarmth(def, st.level)}</span>`;
      if (isMax) {
        statsHtml += `<span class="stat-pill">状态：已达最高 3 级满级</span>`;
      } else if (nextSpec) {
        statsHtml += `<span class="stat-pill">升至 Lv.${nextSpec.nextLevel}：${hrs} 小时 / ${nextSpec.cost} 火种</span>`;
      }
      if (def.kind === 'windmill') statsHtml += `<span class="stat-pill">风车累计里程：${state.totalKm.toFixed(2)} km</span>`;
      if (def.kind === 'brazier') {
        const bSpec = getBrazierSpec(def, st.level);
        statsHtml += `<span class="stat-pill">产速：${bSpec.rate} 火种/小时(上限${bSpec.maxStore}) · 待收取 ${getBrazierReadyEmber()}</span>`;
      }
      if (isUpgrading) statsHtml += `<span class="stat-pill">剩余：${formatDuration((st.upgradeEndAt - now) / 1000)}${st.boosted2x ? '（2倍速中）' : ''}</span>`;
      $('bs-stats').innerHTML = statsHtml;
      if (isUpgrading) {
        btnBoost.classList.remove('hidden');
        btnBoost.textContent = '✦ 消耗 1 星尘 · 2倍速加速（剩余减半）';
        btnFinishTest.classList.remove('hidden');
      } else if (nextSpec) {
        btnUp.classList.remove('hidden');
        btnUp.textContent = `消耗 ${nextSpec.cost} 火种升至 Lv.${nextSpec.nextLevel}（${hrs}小时）`;
      }
      if (def.kind === 'brazier') { btnCollect.classList.remove('hidden'); btnCollect.textContent = `🔥 收取火种（+${getBrazierReadyEmber()}）`; }
      if (def.kind === 'post') btnPost.classList.remove('hidden');
      btnMove.classList.remove('hidden'); btnMove.textContent = '✋ 移动位置';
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
      $('bs-stats').innerHTML = `<span class="stat-pill">状态：不可移动</span><span class="stat-pill">清除消耗：🔥 ${cost} 暖光火种</span>`;
      btnClear.classList.remove('hidden'); btnClear.textContent = `🔥 消耗 ${cost} 暖光火种清除`;
    } else if (selectedTarget.kind === 'shop_tree') {
      const t = state.placedTrees.find((x) => x.uid === selectedTarget.id);
      const def = t && SHOP_TREES.find((s) => s.id === t.shopId);
      if (!t || !def) return;
      $('bs-title').textContent = `🌲 ${def.name}（步数商城限定）`;
      $('bs-desc').textContent = `${def.desc} 商城兑换树木可随时自由移动位置！`;
      $('bs-stats').innerHTML = `<span class="stat-pill">兑换价值：${def.priceSteps.toLocaleString()} 步</span><span class="stat-pill">小镇暖度 +${def.warmth}</span>`;
      btnMove.classList.remove('hidden'); btnMove.textContent = '✋ 移动树木位置';
    }
  }

  function openStatsModal() {
    const tk = todayKey();
    ensureDailyLog(state, tk).steps = state.todaySteps;
    const days7 = []; const now = new Date();
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
      const key = formatDateKey(d);
      const rec = state.dailyLogs[key] || { steps: 0, km: 0, runs: 0, indoorSteps: 0, outdoorSteps: 0 };
      days7.push({ key, label: i === 0 ? '今日' : `${d.getMonth() + 1}/${d.getDate()}`, isToday: i === 0, steps: rec.steps || 0 });
    }
    const sum7 = days7.reduce((acc, x) => acc + x.steps, 0);
    const avg7 = Math.round(sum7 / Math.max(1, days7.filter((x) => x.steps > 0).length));
    $('st-today').textContent = `${state.todaySteps.toLocaleString()} 步`;
    $('st-7d-sum').textContent = `${sum7.toLocaleString()} 步`;
    $('st-7d-avg').textContent = `${avg7.toLocaleString()} 步`;
    $('st-total-km').textContent = `${state.totalKm.toFixed(2)} km`;

    const maxSteps = Math.max(1000, ...days7.map((x) => x.steps));
    const chartEl = $('chart-7d'); chartEl.innerHTML = '';
    days7.forEach((d) => {
      const pct = d.steps > 0 ? Math.max(8, Math.round((d.steps / maxSteps) * 100)) : 2;
      const col = document.createElement('div');
      col.className = `c7-col ${d.isToday ? 'today' : ''}`;
      col.innerHTML = `<div class="c7-val">${d.steps > 0 ? (d.steps >= 1000 ? (d.steps / 1000).toFixed(1) + 'k' : d.steps) : '0'}</div><div class="c7-bar-wrap"><div class="c7-bar" style="height:${pct}%"></div></div><div class="c7-lbl">${d.label}</div>`;
      chartEl.appendChild(col);
    });

    const listEl = $('daily-log-list'); listEl.innerHTML = '';
    const keys = Object.keys(state.dailyLogs).sort((a, b) => (a < b ? 1 : -1));
    keys.forEach((k) => {
      const rec = state.dailyLogs[k];
      const row = document.createElement('div'); row.className = 'dlog-row';
      row.innerHTML = `<div><div class="dlog-date">${k === tk ? `${k}（今日）` : k}</div><div class="dlog-sub">里程 ${(rec.km || 0).toFixed(2)} km · 行程 ${rec.runs || 0} 次 · 室内 ${rec.indoorSteps || 0} / 室外 ${rec.outdoorSteps || 0}</div></div><div class="dlog-steps">${(rec.steps || 0).toLocaleString()} 步</div>`;
      listEl.appendChild(row);
    });
    $('modal-stats').classList.remove('hidden');
  }

  function openShopModal() {
    $('shop-step-balance').textContent = `当前可用步数：${state.stepBank.toLocaleString()} 步（兑换后可自由种植并移动位置）`;
    const grid = $('shop-grid'); grid.innerHTML = '';
    SHOP_TREES.forEach((item) => {
      const canAfford = state.stepBank >= item.priceSteps;
      const card = document.createElement('div'); card.className = 'shop-card';
      card.innerHTML = `<img src="./assets/sprites/${item.sprite}" alt="${item.name}" /><div class="shop-name">${item.name}</div><div class="shop-desc">${item.desc}</div><div class="shop-price">👣 ${item.priceSteps.toLocaleString()} 步</div><button class="fairy-btn ${canAfford ? 'mint' : 'sky'}" ${canAfford ? '' : 'disabled'}>${canAfford ? '兑换并种植' : '步数不足'}</button>`;
      card.querySelector('button').addEventListener('click', () => enterBuyShopTree(item.id));
      grid.appendChild(card);
    });
    $('modal-shop').classList.remove('hidden');
  }

  function openPostModal() {
    const list = $('quest-list'); list.innerHTML = '';
    QUEST_DEFS.forEach((q) => {
      const val = state[q.metric] || 0; const claimed = !!state.claimedQuests[q.id]; const done = val >= q.target;
      const el = document.createElement('div'); el.className = 'quest-item';
      el.innerHTML = `<div><div class="qi-title">${q.title}</div><div class="qi-sub">进度 ${Math.min(val, q.target)} / ${q.target} · 奖励 🔥+${q.rewardEmber} &nbsp;✦+${q.rewardStar}</div></div><button class="fairy-btn ${claimed ? 'sky' : done ? 'amber' : 'sky'}" ${claimed || !done ? 'disabled' : ''}>${claimed ? '已领取' : done ? '领取奖励' : '进行中'}</button>`;
      const btn = el.querySelector('button');
      if (done && !claimed) {
        btn.addEventListener('click', () => {
          state.claimedQuests[q.id] = true; state.ember += q.rewardEmber; state.stardust += q.rewardStar;
          saveState(); playSfx('ui_collect'); showToast(`✉ 邮局奖励已到账：🔥+${q.rewardEmber}，✦+${q.rewardStar}`);
          updateHud(); openPostModal();
        });
      }
      list.appendChild(el);
    });
    $('modal-post').classList.remove('hidden');
  }

  // ---------------- 12. V1.3 双层精准计步器（硬件 TYPE_STEP_COUNTER + 峰谷防抖状态机） ----------------
  let selectedEpIdx = 0;
  let selectedDurationSec = 1200;
  let selectedEnv = 'indoor';

  function openDepartModal() {
    if (selectedEpIdx >= state.unlockedEp) selectedEpIdx = Math.max(0, state.unlockedEp - 1);
    const epWrap = $('depart-ep-list'); epWrap.innerHTML = '';
    EPISODES.forEach((ep, idx) => {
      const epNum = ep.num || idx + 1;
      const locked = epNum > state.unlockedEp;
      const done = !!state.completedEps[ep.id];
      const btn = document.createElement('button');
      btn.className = `ep-pill ${idx === selectedEpIdx ? 'active' : ''} ${locked ? 'locked' : ''} ${done ? 'done' : ''}`;
      btn.textContent = locked ? `🔒 第 ${epNum} 集` : ep.title;
      btn.addEventListener('click', () => {
        if (locked) {
          showToast(`🔒 请先完成第 ${epNum - 1} 集，即可顺序解锁第 ${epNum} 集！`);
          return;
        }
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

  class PrecisionMotionTracker {
    constructor(onUpdate) {
      this.onUpdate = onUpdate;
      this.mode = 'indoor';
      this.paused = false;
      this.stopped = false;
      this.useHardware = false;
      this.hwSource = '';
      this.hwReason = '';
      this.hwSteps = 0;
      this.hwLastRaw = 0;
      this.hwListener = null;
      this.simSteps = 0;
      // 防手摇峰谷状态机（幅值上下限 1.55~9.0 m/s² + 暴力甩手熔断 >10.5 m/s² + 连续5步节奏一致性校验）
      this.algoSteps = 0;
      this.pendingStreak = 0;
      this.streakIntervals = [];
      this.lastStreakTime = 0;
      this.shakeLockUntil = 0;
      this.waitingValley = false;
      this.gravityMag = 9.81;
      this.lastPeak = 0;
      this.stepTimes = [];
      // 室外 GPS 专司精准里程（不乱叠加步数！）
      this.gpsKm = 0;
      this.gpsStatus = '未开启';
      this.watchId = null;
      this.lastPos = null;
      this._onMotion = this._onMotion.bind(this);
    }

    setPaused(flag) {
      this.paused = !!flag;
      if (this.paused) {
        this.lastPos = null; // 恢复后避免跨暂停点产生 GPS 直线跳变
        this.pendingStreak = 0;
        this.streakIntervals = [];
        this.waitingValley = false;
      }
    }

    async start(mode) {
      this.mode = mode;
      this.paused = false;
      this.stopped = false;
      this.useHardware = false;
      this.hwSource = '';
      this.hwReason = '';
      this.hwSteps = 0;
      this.hwLastRaw = 0;
      this.simSteps = 0;
      this.algoSteps = 0;
      this.pendingStreak = 0;
      this.streakIntervals = [];
      this.lastStreakTime = 0;
      this.shakeLockUntil = 0;
      this.waitingValley = false;
      this.gravityMag = 9.81;
      this.lastPeak = 0;
      this.stepTimes = [];
      this.gpsKm = 0;
      this.lastPos = null;

      // 优先接入安卓原生硬件计步芯片 (Sensor.TYPE_STEP_COUNTER)，先挂监听再启动防止漏首步
      const pedPlugin = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.SnowPedometer;
      if (pedPlugin && typeof pedPlugin.start === 'function') {
        try {
          if (typeof pedPlugin.addListener === 'function') {
            this.hwListener = await pedPlugin.addListener('stepUpdate', (evt) => {
              const rawSteps = Number(evt && evt.steps ? evt.steps : 0);
              const diff = Math.max(0, rawSteps - this.hwLastRaw);
              this.hwLastRaw = rawSteps;
              if (this.stopped || this.paused || diff <= 0) return;
              this.useHardware = true;
              this.hwSteps += diff;
              const now = Date.now();
              const addCnt = Math.min(diff, 8);
              for (let i = 0; i < addCnt; i++) {
                this.stepTimes.push(now - (addCnt - 1 - i) * 420);
              }
              this._prune(now);
              this.onUpdate(this.snapshot());
            });
          }
          const res = await pedPlugin.start();
          if (this.stopped) {
            try { pedPlugin.stop(); } catch (_) {}
            if (this.hwListener && typeof this.hwListener.remove === 'function') {
              try { this.hwListener.remove(); } catch (_) {}
              this.hwListener = null;
            }
            return;
          }
          if (res && res.available) {
            this.useHardware = true;
            this.hwSource = res.source || 'TYPE_STEP_COUNTER';
          } else {
            this.hwReason = (res && res.reason) || 'unavailable';
            if (this.hwReason === 'permission_denied') {
              showToast('未授「身体活动」权限，已切为防摇算法（可在系统权限开启硬件计步）');
            }
            if (this.hwListener && typeof this.hwListener.remove === 'function') {
              try { this.hwListener.remove(); } catch (_) {}
              this.hwListener = null;
            }
          }
        } catch (_) {}
      }

      if (this.stopped) return;

      if (!this.useHardware) {
        try {
          if (typeof DeviceMotionEvent !== 'undefined' && typeof DeviceMotionEvent.requestPermission === 'function') {
            await DeviceMotionEvent.requestPermission().catch(() => {});
          }
          if (!this.stopped) window.addEventListener('devicemotion', this._onMotion);
        } catch (_) {}
      }

      if (this.stopped) return;

      if (mode === 'outdoor') {
        if (navigator.geolocation) {
          this.gpsStatus = 'GPS 定位中...';
          this.watchId = navigator.geolocation.watchPosition(
            (pos) => {
              if (this.stopped) return;
              const acc = Math.round(pos.coords.accuracy || 99);
              this.gpsStatus = acc <= 25 ? `GPS精准 (±${acc}m)` : `GPS弱信号 (±${acc}m)`;
              if (this.paused || acc > 25) { this.onUpdate(this.snapshot()); return; }
              const now = Date.now();
              if (this.lastPos) {
                const dtSec = Math.max(0.5, (now - this.lastPos.t) / 1000);
                const distKm = haversineKm(this.lastPos.lat, this.lastPos.lng, pos.coords.latitude, pos.coords.longitude);
                const speedMs = (distKm * 1000) / dtSec;
                if (distKm >= 0.004 && speedMs >= 0.5 && speedMs <= 5.5) {
                  this.gpsKm += distKm;
                }
              }
              this.lastPos = { lat: pos.coords.latitude, lng: pos.coords.longitude, t: now };
              this.onUpdate(this.snapshot());
            },
            () => {
              if (this.stopped) return;
              this.gpsStatus = 'GPS 暂未锁定（已用硬件/峰谷计步）';
              this.onUpdate(this.snapshot());
            },
            { enableHighAccuracy: true, maximumAge: 2000, timeout: 10000 }
          );
        } else {
          this.gpsStatus = '无GPS模块';
        }
      } else {
        this.gpsStatus = this.useHardware ? '硬件芯片计步中' : '峰谷防抖计步中';
      }
      this.onUpdate(this.snapshot());
    }

    stop() {
      this.stopped = true;
      window.removeEventListener('devicemotion', this._onMotion);
      const pedPlugin = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.SnowPedometer;
      if (pedPlugin && typeof pedPlugin.stop === 'function') {
        try { pedPlugin.stop(); } catch (_) {}
      }
      if (this.hwListener && typeof this.hwListener.remove === 'function') {
        try { this.hwListener.remove(); } catch (_) {}
        this.hwListener = null;
      }
      if (this.watchId !== null && navigator.geolocation) {
        navigator.geolocation.clearWatch(this.watchId);
        this.watchId = null;
      }
    }

    addSimulatedSteps(n) {
      if (this.paused) return;
      const now = Date.now();
      this.simSteps += n;
      for (let i = 0; i < n; i++) this.stepTimes.push(now - (n - 1 - i) * 420);
      if (this.mode === 'outdoor') this.gpsKm += n * 0.00072;
      this._prune(now);
      this.onUpdate(this.snapshot());
    }

    // 防手摇峰谷状态机：1.55~9.0 m/s² 合理步行幅值窗 + >10.5 m/s² 暴力甩手熔断 + 连续5步节奏一致性校验
    _onMotion(e) {
      if (this.paused || this.stopped) return;
      const acc = e.accelerationIncludingGravity || e.acceleration;
      if (!acc) return;
      const mag = Math.sqrt((acc.x || 0) ** 2 + (acc.y || 0) ** 2 + (acc.z || 0) ** 2);
      const now = Date.now();
      // 剧烈甩手/摇手机熔断保护（按真实地球重力基准 9.81 判断，先拦截再更新基线，防止剧烈晃动拉偏重力估计！）
      if (Math.abs(mag - 9.81) > 10.5) {
        this.shakeLockUntil = now + 1200;
        this.pendingStreak = 0;
        this.streakIntervals = [];
        this.waitingValley = true;
        return;
      }
      this.gravityMag = Math.max(9.2, Math.min(10.4, this.gravityMag * 0.92 + mag * 0.08));
      const linear = mag - this.gravityMag; // 单向正波峰，不再用 Math.abs！

      if (this.waitingValley) {
        if (linear < 0.45) this.waitingValley = false;
        return;
      }

      if (now < this.shakeLockUntil) return;

      if (linear > 1.55 && linear <= 9.0 && now - this.lastPeak > 290) {
        this.waitingValley = true;
        this.lastPeak = now;
        const gap = now - this.lastStreakTime;
        if (this.pendingStreak > 0 && gap >= 290 && gap <= 1400) {
          this.streakIntervals.push(gap);
          if (this.streakIntervals.length > 4) this.streakIntervals.shift();
          this.pendingStreak += 1;
        } else {
          this.pendingStreak = 1;
          this.streakIntervals = [];
        }
        this.lastStreakTime = now;

        if (this.pendingStreak === 5) {
          const minG = Math.min(...this.streakIntervals);
          const maxG = Math.max(...this.streakIntervals);
          // 节奏一致性校验：真实连续走跑间隔稳定，忽快忽慢的乱晃直接驳回
          if (minG > 0 && maxG / minG <= 2.15) {
            const avgG = Math.round(this.streakIntervals.reduce((a, b) => a + b, 0) / this.streakIntervals.length);
            this.algoSteps += 5;
            for (let k = 4; k >= 0; k--) this.stepTimes.push(now - k * avgG);
          } else {
            this.pendingStreak = 1;
            this.streakIntervals = [];
            return;
          }
        } else if (this.pendingStreak > 5) {
          this.algoSteps += 1;
          this.stepTimes.push(now);
        }
        this._prune(now);
        this.onUpdate(this.snapshot());
      }
    }

    _prune(now) {
      while (this.stepTimes.length && now - this.stepTimes[0] > 10000) this.stepTimes.shift();
    }

    snapshot() {
      const now = Date.now();
      this._prune(now);
      let spm = 0;
      const n = this.stepTimes.length;
      if (n >= 2 && now - this.stepTimes[n - 1] <= 3200) {
        const spanSec = Math.max(2.2, (this.stepTimes[n - 1] - this.stepTimes[0]) / 1000);
        spm = Math.min(220, Math.round(((n - 1) / spanSec) * 60));
      } else if (n === 1 && now - this.stepTimes[0] <= 2000) {
        spm = 40;
      }
      const steps = (this.useHardware ? this.hwSteps : this.algoSteps) + this.simSteps;
      const km = this.mode === 'outdoor' && this.gpsKm > 0.01 ? this.gpsKm : steps * 0.00072;
      const hwLabel = this.useHardware
        ? `硬件芯片计步(${this.hwSource || 'STEP_COUNTER'})`
        : (this.hwReason === 'permission_denied' ? '未授健身权限·防摇算法' : '防手摇峰谷计步');
      const tag = this.mode === 'outdoor'
        ? `🌲 室外运动 · ${hwLabel} + ${this.gpsStatus}`
        : `🏠 室内运动 · ${hwLabel}`;
      return { steps, spm, km, status: tag };
    }
  }

  function haversineKm(lat1, lon1, lat2, lon2) {
    const R = 6371;
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a = Math.sin(dLat / 2) ** 2 + Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLon / 2) ** 2;
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }

  // ---------------- 13. 单集百分比广播剧运动会话（音乐与剧情无缝穿插） ----------------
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
    $('run-stage-card').classList.remove('yeti');
    $('run-title').textContent = ep.title;
    $('run-target').textContent = `目标 ${formatDuration(selectedDurationSec)}（单集百分比穿插）`;
    $('sub-role').textContent = '白松湾总台';
    $('sub-label').textContent = '外部音乐畅享中';
    $('sub-text').textContent = '无人物说话时完全回归你的外部歌单；剧情节点到达时自动压低音乐播报，说完立刻恢复！';

    let ambAudio = null;
    if (useAmb) {
      ambAudio = new Audio(ep.ambient);
      ambAudio.loop = true;
      ambAudio.volume = 0.28;
      ambAudio.play().catch(() => {});
    }

    const tracker = new PrecisionMotionTracker((snap) => {
      if (!runSession) return;
      $('run-audio-chip').textContent = snap.status;
      $('rm-steps').textContent = String(snap.steps);
      $('rm-spm').textContent = String(snap.spm);
      $('rm-km').textContent = snap.km.toFixed(2);
      if (runSession.yetiActive && !runSession.paused && snap.spm >= 108) resolveYeti(true);
    });

    runSession = {
      ep,
      envMode,
      targetSec: selectedDurationSec,
      elapsedSec: 0,
      steadySec: 0,
      paused: false,
      useYeti,
      ambAudio,
      voiceAudio: null,
      voiceQueue: [],
      isVoicePlaying: false,
      currentClipTag: '',
      nativeVoiceListener: null,
      queueTimerId: null,
      tracker,
      playedIdx: new Set(),
      playedEggs: new Set(),
      yetiActive: false,
      yetiResolved: false,
      yetiMidPlayed: false,
      yetiMidAtSec: 0,
      yetiEndAtSec: 0,
      bonusEmber: 0,
      penaltyEmber: 0,
      bonusStar: 0,
      timerId: null,
      speechTick: 0,
    };

    const nativePlugin = getAudioPlugin();
    if (nativePlugin && typeof nativePlugin.addListener === 'function') {
      Promise.resolve(nativePlugin.addListener('voiceEnded', () => onVoiceClipEnded()))
        .then((handle) => {
          if (runSession) runSession.nativeVoiceListener = handle;
          else if (handle && typeof handle.remove === 'function') { try { handle.remove(); } catch (_) {} }
        })
        .catch(() => {});
    }

    tracker.start(envMode);
    requestWakeLock();
    $('btn-run-pause').textContent = '暂停';
    updateRunUi();

    runSession.timerId = setInterval(() => {
      if (!runSession || runSession.paused) return;
      runSession.elapsedSec += 1;
      const snap = runSession.tracker.snapshot();
      if (snap.spm >= 40) runSession.steadySec += 1;
      runSession.speechTick += 1;
      if (runSession.speechTick % 9 === 0) {
        $('run-speech').textContent = COURIER_LINES[Math.floor(Math.random() * COURIER_LINES.length)];
      }
      tickRunStory();
      updateRunUi();
      if (runSession.elapsedSec >= runSession.targetSec) finishRunSession();
    }, 1000);
  }

  function onVoiceClipEnded() {
    if (!runSession) return;
    runSession.isVoicePlaying = false;
    if (runSession.ambAudio) runSession.ambAudio.volume = 0.28;
    if (runSession.currentClipTag) {
      $('sub-label').textContent = `${runSession.currentClipTag} · 已回归音乐`;
    }
    if (runSession.voiceQueue.length > 0 && !runSession.paused) {
      clearTimeout(runSession.queueTimerId);
      runSession.queueTimerId = setTimeout(() => {
        if (!runSession || runSession.paused || runSession.isVoicePlaying) return;
        const nextClip = runSession.voiceQueue.shift();
        if (nextClip) playVoiceClip(nextClip, true);
      }, 650);
    }
  }

  // 播放人物对白：带平滑排队防截断；安卓 App 内优先走原生 MediaPlayer 导航通道，彻底避免暂停 QQ 音乐！
  function playVoiceClip(clip, urgent) {
    if (!runSession || !clip) return;
    if (runSession.isVoicePlaying && !urgent) {
      if (runSession.voiceQueue.length < 4) runSession.voiceQueue.push(clip);
      return;
    }
    clearTimeout(runSession.queueTimerId);
    runSession.isVoicePlaying = true;
    runSession.currentClipTag = clip.tag || '';
    $('sub-role').textContent = clip.role;
    $('sub-label').textContent = clip.tag;
    $('sub-text').textContent = clip.text;
    $('p-sub').textContent = `${clip.role}：${clip.tag}`;

    if (runSession.ambAudio) runSession.ambAudio.volume = 0.07;

    const nativePlugin = getAudioPlugin();
    if (nativePlugin && typeof nativePlugin.playVoice === 'function') {
      nativePlugin.playVoice({ path: clip.file }).catch(() => {
        playWebFallbackAudio(clip.file);
      });
      return;
    }

    playWebFallbackAudio(clip.file);
  }

  function playWebFallbackAudio(src) {
    if (!runSession) return;
    if (runSession.voiceAudio) { try { runSession.voiceAudio.pause(); } catch (_) {} }
    const audio = new Audio(src);
    runSession.voiceAudio = audio;
    let settled = false;
    const done = () => {
      if (settled) return;
      settled = true;
      if (runSession && runSession.voiceAudio === audio) runSession.voiceAudio = null;
      onVoiceClipEnded();
    };
    audio.addEventListener('ended', done);
    audio.addEventListener('error', done);
    audio.play().catch(done);
  }

  function resolveYeti(won) {
    if (!runSession || runSession.yetiResolved) return;
    runSession.yetiActive = false;
    runSession.yetiResolved = true;
    $('btn-yeti-sprint').classList.add('hidden');
    $('run-stage-card').classList.remove('yeti');
    if (won) {
      runSession.bonusStar += 2;
      showToast('✦ 甩开雪怪！获得 +2 极光星尘！');
    } else {
      const clipCaught = runSession.ep.clips.find((c) => c.yetiCaught);
      const pen = (clipCaught && clipCaught.penaltyEmber) || 15;
      runSession.penaltyEmber += pen;
      showToast(`🔥 伙伴出手解围！支付 ${pen} 暖光火种作回报`);
    }
    const clip = runSession.ep.clips.find((c) => (won ? c.yetiSuccess : c.yetiCaught));
    if (clip) playVoiceClip(clip, true);
  }

  function triggerEgg(triggerKey) {
    if (!runSession || runSession.playedEggs.has(triggerKey)) return;
    const egg = EASTER_EGGS.find((e) => e.trigger === triggerKey);
    if (!egg) return;
    runSession.playedEggs.add(triggerKey);
    if (egg.bonusEmber) runSession.bonusEmber += egg.bonusEmber;
    if (egg.bonusStar) runSession.bonusStar += egg.bonusStar;
    playVoiceClip(egg, false);
  }

  function tickRunStory() {
    if (!runSession) return;
    const progress = runSession.elapsedSec / Math.max(1, runSession.targetSec);

    // 雪怪追逐中途加油语（确保 1/20/30/45/60 分钟所有模式都在追逐过半时稳定触发！）
    if (runSession.yetiActive && !runSession.yetiMidPlayed && runSession.elapsedSec >= runSession.yetiMidAtSec) {
      runSession.yetiMidPlayed = true;
      const midClip = runSession.ep.clips.find((c) => c.yetiMid);
      if (midClip) playVoiceClip(midClip, false);
    }

    if (runSession.yetiActive && runSession.elapsedSec >= runSession.yetiEndAtSec) {
      resolveYeti(false);
    }

    // 第 12 集终章即使关闭雪怪追逐开关，仍自动补播「无声凝望」剧情揭示 01 号信使伏笔（无奖惩）
    if (runSession.ep.id === 'ep12' && !runSession.useYeti && !runSession.yetiResolved && progress >= 0.65) {
      runSession.yetiResolved = true;
      const revealClip = runSession.ep.clips.find((c) => c.yetiSuccess);
      if (revealClip) playVoiceClip(revealClip, false);
    }

    // 单集按时间百分比依次触发主线节点（绝不切集；yetiMid 改由上方追逐窗口精准触发）
    runSession.ep.clips.forEach((clip, idx) => {
      if (runSession.playedIdx.has(idx)) return;
      if (clip.yetiSuccess || clip.yetiCaught || clip.yetiMid) return;
      if (clip.yeti && !runSession.useYeti) return;
      if (progress >= clip.p) {
        runSession.playedIdx.add(idx);
        playVoiceClip(clip, !!clip.yeti);
        if (clip.yeti) {
          const chaseSec = runSession.targetSec <= 90 ? 10 : 20;
          runSession.yetiActive = true;
          runSession.yetiMidPlayed = false;
          runSession.yetiMidAtSec = runSession.elapsedSec + Math.floor(chaseSec / 2);
          runSession.yetiEndAtSec = runSession.elapsedSec + chaseSec;
          $('btn-yeti-sprint').classList.remove('hidden');
          $('run-stage-card').classList.add('yeti');
        }
      }
    });

    // 动态彩蛋触发（严格单集内插播，绝不切下一集）
    if (runSession.targetSec >= 1200) {
      if (runSession.steadySec >= 300) triggerEgg('steady_5m');
      if (runSession.steadySec >= 600) triggerEgg('steady_10m');
      if (runSession.targetSec === 3600 && progress >= 0.5 && progress < 0.52) triggerEgg('half_60');
      else if ((runSession.targetSec === 1800 || runSession.targetSec === 2700) && progress >= 0.5 && progress < 0.52) triggerEgg('half_30_45');
    }
  }

  function updateRunUi() {
    if (!runSession) return;
    const elapsedStr = formatDuration(runSession.elapsedSec);
    const pct = Math.min(100, (runSession.elapsedSec / Math.max(1, runSession.targetSec)) * 100);
    const snap = runSession.tracker.snapshot();
    const rawEmber = Math.max(30, Math.round((runSession.elapsedSec / 60) * 6 + snap.steps * 0.05)) + runSession.bonusEmber;
    const estEmber = Math.max(0, rawEmber - runSession.penaltyEmber);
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
    clearTimeout(runSession.queueTimerId);
    runSession.tracker.stop();
    if (runSession.ambAudio) { try { runSession.ambAudio.pause(); } catch (_) {} }
    if (runSession.voiceAudio) { try { runSession.voiceAudio.pause(); } catch (_) {} }
    if (runSession.nativeVoiceListener && typeof runSession.nativeVoiceListener.remove === 'function') {
      try { runSession.nativeVoiceListener.remove(); } catch (_) {}
      runSession.nativeVoiceListener = null;
    }
    const nativePlugin = getAudioPlugin();
    if (nativePlugin && typeof nativePlugin.stopVoice === 'function') {
      try { nativePlugin.stopVoice(); } catch (_) {}
    }
    $('run-stage-card').classList.remove('yeti');
    releaseWakeLock();

    const snap = runSession.tracker.snapshot();
    const progress = runSession.elapsedSec / Math.max(1, runSession.targetSec);
    const completedStory = progress >= 0.8 || runSession.elapsedSec >= runSession.targetSec;
    const rawEmber = completedStory
      ? Math.max(45, Math.round((runSession.elapsedSec / 60) * 8 + snap.steps * 0.06)) + runSession.bonusEmber
      : Math.max(5, Math.round((runSession.elapsedSec / 60) * 6 + snap.steps * 0.05)) + runSession.bonusEmber;
    const earnedEmber = Math.max(0, rawEmber - runSession.penaltyEmber);
    const earnedStar = completedStory
      ? Math.max(2, Math.floor(runSession.elapsedSec / 600) + 2) + runSession.bonusStar
      : Math.max(0, Math.floor(runSession.elapsedSec / 600)) + runSession.bonusStar;
    const addedKm = Number(snap.km.toFixed(2));

    state.ember += earnedEmber;
    state.stardust += earnedStar;
    state.todaySteps += snap.steps;
    state.stepBank += snap.steps;
    state.totalKm = Number((state.totalKm + addedKm).toFixed(2));
    if (completedStory) state.runsDone += 1;

    // 仅听完本集主要剧情（进度 >= 80%）才标记完成并顺序解锁下一集，防止误触跳过整季！
    const epNum = runSession.ep.num || (selectedEpIdx + 1);
    let unlockedNextMsg = '';
    if (completedStory) {
      state.completedEps[runSession.ep.id] = true;
      if (epNum >= state.unlockedEp && state.unlockedEp < EPISODES.length) {
        state.unlockedEp = epNum + 1;
        unlockedNextMsg = ` · 🔓 已解锁第 ${state.unlockedEp} 集！`;
      }
    } else {
      unlockedNextMsg = '（提前结束：步数与火种已保留，听满 80% 进度即可解锁下一集）';
    }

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

    const penNote = runSession.penaltyEmber > 0 ? `（含解围回报 -${runSession.penaltyEmber}火种）` : '';
    $('sum-ep').textContent = `${runSession.ep.title}${unlockedNextMsg} · 记得补充一点水分，你真的非常棒！`;
    $('sum-ember').textContent = `+${earnedEmber}${penNote}`;
    $('sum-stardust').textContent = `+${earnedStar}`;
    $('sum-steps').textContent = `${snap.steps} 步`;
    $('sum-km').textContent = `${addedKm.toFixed(2)} km`;

    $('run-layer').classList.add('hidden');
    $('modal-summary').classList.remove('hidden');
    runSession = null;
    playSfx('town_upgrade');
  }

  // ---------------- 14. Toast 与事件绑定 ----------------
  let toastTimer = null;
  function showToast(msg) {
    const el = $('toast');
    el.textContent = msg;
    el.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.add('hidden'), 3000);
  }

  $('btn-zoom-in').addEventListener('click', () => { cam.zoom = Math.min(cam.maxZoom, cam.zoom * 1.18); clampCamera(); });
  $('btn-zoom-out').addEventListener('click', () => { cam.zoom = Math.max(getDynamicMinZoom(), cam.zoom * 0.84); clampCamera(); });
  $('btn-reset-cam').addEventListener('click', () => { centerCameraOnMain(); cam.zoom = 0.84; clampCamera(); });

  $('btn-open-stats').addEventListener('click', openStatsModal);
  const statsPill = $('btn-open-stats-pill');
  if (statsPill) statsPill.addEventListener('click', openStatsModal);
  $('btn-close-stats').addEventListener('click', () => $('modal-stats').classList.add('hidden'));
  $('btn-reset-today').addEventListener('click', () => {
    const tk = todayKey();
    state.todaySteps = 0; state.stepBank = 0; state.totalKm = 0;
    state.dailyLogs[tk] = { steps: 0, km: 0, runs: 0, indoorSteps: 0, outdoorSteps: 0 };
    saveState(); updateHud(); openStatsModal();
    showToast('✓ 今日步数、步数余额与风车里程已归零！');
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
  $('btn-bs-upgrade').addEventListener('click', () => { if (selectedTarget && selectedTarget.kind === 'building') startUpgrade(selectedTarget.id); });
  $('btn-bs-boost').addEventListener('click', () => { if (selectedTarget && selectedTarget.kind === 'building') boostUpgrade2x(selectedTarget.id); });
  $('btn-bs-finish-test').addEventListener('click', () => {
    if (selectedTarget && selectedTarget.kind === 'building') {
      const st = state.buildings[selectedTarget.id];
      if (st && st.upgradeEndAt > Date.now()) { st.upgradeEndAt = Date.now() - 10; checkUpgradesCompletion(); }
    }
  });
  $('btn-bs-collect').addEventListener('click', collectBrazier);
  $('btn-bs-post').addEventListener('click', () => { closeSheet(); openPostModal(); });
  $('btn-bs-move').addEventListener('click', () => {
    if (!selectedTarget) return;
    if (selectedTarget.kind === 'building') enterMoveBuilding(selectedTarget.id);
    else if (selectedTarget.kind === 'shop_tree') enterMoveShopTree(selectedTarget.id);
  });
  $('btn-bs-clear').addEventListener('click', () => { if (selectedTarget && selectedTarget.kind === 'wild') clearWildObstacle(selectedTarget.id); });

  $('btn-pocket-on').addEventListener('click', () => { $('run-fairy').classList.add('hidden'); $('run-pocket').classList.remove('hidden'); $('p-slider').value = '0'; });
  $('p-slider').addEventListener('input', (e) => {
    if (Number(e.target.value) >= 94) { $('run-pocket').classList.add('hidden'); $('run-fairy').classList.remove('hidden'); e.target.value = '0'; }
  });
  $('btn-run-pause').addEventListener('click', () => {
    if (!runSession) return;
    runSession.paused = !runSession.paused;
    runSession.tracker.setPaused(runSession.paused);
    $('btn-run-pause').textContent = runSession.paused ? '继续' : '暂停';
    if (runSession.ambAudio) { if (runSession.paused) runSession.ambAudio.pause(); else runSession.ambAudio.play().catch(() => {}); }
    if (runSession.voiceAudio) { if (runSession.paused) runSession.voiceAudio.pause(); else runSession.voiceAudio.play().catch(() => {}); }
    if (!runSession.paused && !runSession.isVoicePlaying && runSession.voiceQueue.length > 0) {
      const nextClip = runSession.voiceQueue.shift();
      if (nextClip) playVoiceClip(nextClip, true);
    }
  });
  $('btn-sim-step').addEventListener('click', () => {
    if (!runSession) return;
    if (runSession.paused) { showToast('当前已暂停，请先点击「继续」再计步！'); return; }
    runSession.tracker.addSimulatedSteps(30);
    updateRunUi();
  });
  $('btn-yeti-sprint').addEventListener('click', () => resolveYeti(true));
  $('btn-run-finish').addEventListener('click', finishRunSession);
  $('btn-sum-ok').addEventListener('click', () => $('modal-summary').classList.add('hidden'));

  // ---------------- 15. 主循环启动（容错保护 + 后台标签自动省电，绝不卡死） ----------------
  centerCameraOnMain();
  updateHud();
  let lastFrame = performance.now();
  let lastSecTick = 0;

  function loop(ts) {
    requestAnimationFrame(loop);
    if (document.hidden) {
      lastFrame = ts;
      return;
    }
    const dt = Math.max(0.001, Math.min(0.05, (ts - lastFrame) / 1000));
    lastFrame = ts;
    const now = Date.now();
    try {
      if (now - lastSecTick >= 1000) {
        lastSecTick = now;
        checkUpgradesCompletion();
        updateHud();
        if (selectedTarget && selectedTarget.kind === 'building') renderSheet();
      }
      renderTown(now, dt);
    } catch (err) {
      if (window.console && console.error) console.error('[SnowRunner render error]', err);
    }
  }
  requestAnimationFrame(loop);
})();
