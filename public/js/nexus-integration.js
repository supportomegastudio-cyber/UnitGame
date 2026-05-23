/**
 * Bridges Nexus campaign + 125-card JSON with Clash-style HTML game.
 * Load after CARDS_DB / playerState exist, before window.onload.
 */
(function () {
  const SAVE_KEY = 'nexus_siege_save_v1';
  let nexusCards = [];
  let unlockSchedule = [];
  let nexusCardIds = [];
  let campaignState = {
    currentGlobalLevel: 1,
    starsByLevel: {},
    completedLevels: [],
    recentFamilies: [],
    selectedWorldIndex: 0,
    unlockSchedule: [],
  };

  const ROLE_TO_GAME = {
    tank: 'giant',
    melee: 'knight',
    ranged: 'archer',
    flying: 'minions',
    magic: 'musketeer',
    support: 'archer',
    summoner: 'skeletons',
    siege: 'balloon',
    'boss-killer': 'pekka',
    'crowd-control': 'valkyrie',
  };

  const MAPPED_UNIT_IDS = [
    'card_002', // Archer
    'card_009', // AxeMan
    'card_010', // BabyDragon
    'card_011', // Balloon
    'card_012', // Bandit
    'card_013', // Barbarian
    'card_014', // Bats
    'card_015', // BattleRam
    'card_016', // BlackKnight
    'card_017', // BombTower
    'card_018', // Bomber
    'card_019', // Bowler
    'card_020', // DarkWitch
    'card_021', // ElectroWizard
    'card_022', // ElixirCollector
    'card_023', // FireFirespirit
    'card_024', // FirespiritHut
    'card_025', // FlyingMachine
    'card_026', // Giant
    'card_027', // GiantSkeleton
    'card_028', // Goblin
    'card_029', // GoblinArcher
    'card_030', // GoblinBlowdart
    'card_031', // GoblinHut
    'card_032', // IceGolem (from Golem folder)
    'card_033', // HogRider
    'card_034', // IceSpirits
    'card_035', // IceWizard
    'card_036', // InfernoTower
    'card_037', // Knight
    'card_038', // LavaHound
    'card_039', // LavaPups
    'card_040', // MegaBomb
    'card_041', // MegaKnight
    'card_042', // MegaMinion
    'card_043', // Miner
    'card_044', // Minion
    'card_045', // MiniPekka
    'card_046', // Movingcannon
    'card_047', // Musketeer
    'card_048', // Pekka
    'card_049', // Prince
    'card_050', // Princess
    'card_051', // RageBarbarian
    'card_052', // RoyalGiant
    'card_053', // Skeleton
    'card_054', // SkeletonBalloon
    'card_055', // SkeletonWarrior
    'card_056', // Tombstone
    'card_057', // Valkyrie
    'card_058', // Witch
    'card_059', // Wizard
    'card_060', // Golem (from Golemite folder)
  ];
  const MAPPED_UNIT_ID_SET = new Set(MAPPED_UNIT_IDS);

  const UNIT_LOGIC_OVERRIDES = {
    card_002: {
      name: 'Archer',
      type: 'ranged',
      target: 'air_ground',
      range: 150,
      speed: 36,
      hitSpeed: 1.2,
      projectileSpeed: 460,
      drawScaleOverride: 0.78,
    },
    card_009: {
      name: 'Axe Man',
      type: 'ranged',
      target: 'ground',
      range: 125,
      speed: 37,
      hitSpeed: 1.35,
      attackReleaseRatio: 0.62,
      projectileSpeed: 420,
      drawScaleOverride: 1.18,
      projectileStyle: { shape: 'axe', inner: '#f8fafc', mid: '#94a3b8', outer: 'rgba(0,0,0,0)', size: 11 },
    },
    card_010: {
      name: 'Baby Dragon',
      type: 'ranged',
      target: 'air_ground',
      range: 145,
      speed: 52,
      hitSpeed: 1.6,
      projectileSpeed: 330,
      nexusRole: 'flying',
      drawScaleOverride: 0.96,
    },
    card_011: {
      name: 'Balloon',
      type: 'ranged',
      target: 'buildings',
      range: 35,
      speed: 32,
      hitSpeed: 2.1,
      attackReleaseRatio: 0.75,
      projectileSpeed: 250,
      nexusRole: 'flying',
      drawScaleOverride: 1.08,
      radiusOverride: 16.5,
      count: 1,
    },
    card_012: {
      name: 'Bandit',
      type: 'melee',
      target: 'ground',
      range: 22,
      speed: 48,
      hitSpeed: 1.0,
      drawScaleOverride: 0.9,
      chargeMode: 'dash',
      chargeSpeedMult: 2.7,
      chargeDamageMult: 2.0,
      chargeMinDist: 62,
      chargeMaxDist: 170,
      chargeCooldown: 1.2,
      dashDuration: 0.085,
      dashVfx: 'images/units_hierarchy/Bandit/dash.png',
      count: 1,
    },
    card_013: {
      name: 'Barbarian',
      type: 'melee',
      target: 'ground',
      range: 22,
      speed: 38,
      hitSpeed: 1.2,
      drawScaleOverride: 1.14,
    },
    card_014: {
      name: 'Bats',
      type: 'melee',
      target: 'air_ground',
      range: 18,
      speed: 58,
      hitSpeed: 1.1,
      count: 5,
      nexusRole: 'flying',
      drawScaleOverride: 0.72,
      radiusOverride: 9.0,
      spawnPattern: 'bats_zigzag',
      flyDrift: 9.5,
    },
    card_015: {
      name: 'Battle Ram',
      type: 'melee',
      target: 'buildings',
      range: 24,
      speed: 46,
      hitSpeed: 1.8,
      radiusOverride: 14.5,
      count: 1,
      onHitSpawnUnitId: 'card_013',
      onHitSpawnCount: 2,
      onHitSpawnPattern: 'pair_lr',
      onHitConsumesSelf: true,
    },
    card_016: {
      name: 'Black Knight',
      type: 'melee',
      target: 'ground',
      range: 24,
      speed: 36,
      hitSpeed: 1.3,
      drawScaleOverride: 0.96,
    },
    card_017: {
      name: 'Bomb Tower',
      type: 'ranged',
      typeCat: 'Building',
      target: 'ground',
      range: 150,
      speed: 0,
      hitSpeed: 1.85,
      projectileSpeed: 340,
      attackReleaseRatio: 0.58,
      drawScaleOverride: 0.72,
      radiusOverride: 12.4,
      projectileStyle: { shape: 'bomb', inner: '#fde68a', mid: '#f97316', outer: 'rgba(0,0,0,0)', size: 11 },
      count: 1,
    },
    card_018: {
      name: 'Bomber',
      type: 'ranged',
      target: 'ground',
      range: 130,
      speed: 33,
      hitSpeed: 1.8,
      attackReleaseRatio: 0.58,
      projectileSpeed: 360,
      projectileStyle: { shape: 'bomb', inner: '#fde68a', mid: '#f97316', outer: 'rgba(0,0,0,0)', size: 11 },
    },
    card_019: {
      name: 'Bowler',
      type: 'ranged',
      target: 'ground',
      range: 175,
      speed: 31,
      hitSpeed: 2.4,
      attackReleaseRatio: 0.6,
      projectileSpeed: 310,
      drawScaleOverride: 1.03,
      projectileStyle: { shape: 'boulder', inner: '#f1f5f9', mid: '#64748b', outer: 'rgba(0,0,0,0)', size: 13 },
    },
    card_020: {
      name: 'Dark Witch',
      type: 'ranged',
      target: 'ground',
      range: 145,
      speed: 30,
      hitSpeed: 1.35,
      attackReleaseRatio: 0.55,
      projectileSpeed: 420,
      projectileStyle: { shape: 'orb', inner: '#f5d0fe', mid: '#a21caf', outer: 'rgba(0,0,0,0)', size: 8 },
      summonUnitId: 'card_014',
      summonEvery: 4.0,
      summonCount: 3,
    },
    card_021: {
      name: 'Electro Wizard',
      type: 'ranged',
      target: 'air_ground',
      range: 135,
      speed: 35,
      hitSpeed: 1.7,
      attackReleaseRatio: 0.5,
      projectileSpeed: 520,
      projectileStyle: { shape: 'orb', inner: '#e0f2fe', mid: '#38bdf8', outer: 'rgba(0,0,0,0)', size: 8 },
    },
    card_022: {
      name: 'Elixir Collector',
      type: 'ranged',
      typeCat: 'Building',
      target: 'ground',
      range: 0,
      speed: 0,
      damage: 0,
      hitSpeed: 9.9,
      projectileSpeed: 220,
      drawScaleOverride: 1.05,
      radiusOverride: 18,
    },
    card_023: {
      name: 'Fire Spirit',
      type: 'melee',
      target: 'air_ground',
      range: 20,
      speed: 62,
      hitSpeed: 1.0,
      count: 1,
      drawScaleOverride: 0.78,
      radiusOverride: 9.5,
      suicideOnHit: true,
      disappearSprite: 'images/units_hierarchy/FireFirespirit/disappear.png',
      jumpAttack: true,
      jumpMinDist: 18,
      jumpMaxDist: 78,
      jumpAirTime: 0.24,
      jumpPeak: 16,
      splashRadius: 30,
    },
    card_024: {
      name: 'Fire Spirit Hut',
      type: 'ranged',
      typeCat: 'Building',
      target: 'ground',
      range: 0,
      speed: 0,
      damage: 0,
      hitSpeed: 9.9,
      drawScaleOverride: 1.06,
      radiusOverride: 18.2,
      summonUnitId: 'card_023',
      summonEvery: 3.0,
      summonCount: 1,
      summonPattern: 'single_front',
      count: 1,
    },
    card_025: {
      name: 'Flying Machine',
      type: 'ranged',
      target: 'air_ground',
      range: 185,
      speed: 42,
      hitSpeed: 1.12,
      projectileSpeed: 520,
      projectileStyle: { shape: 'bullet', inner: '#ffffff', mid: '#60a5fa', outer: 'rgba(0,0,0,0)', size: 7 },
      nexusRole: 'flying',
      drawScaleOverride: 0.97,
      radiusOverride: 12.2,
      count: 1,
    },
    card_026: {
      name: 'Giant',
      type: 'melee',
      target: 'buildings',
      range: 24,
      speed: 23,
      hitSpeed: 1.5,
      drawScaleOverride: 1.1,
      radiusOverride: 18.5,
    },
    card_027: {
      name: 'Giant Skeleton',
      type: 'melee',
      target: 'buildings',
      range: 24,
      speed: 27,
      hitSpeed: 1.8,
      drawScaleOverride: 1.15,
      radiusOverride: 18.5,
    },
    card_028: {
      name: 'Goblin',
      type: 'melee',
      target: 'ground',
      range: 20,
      speed: 50,
      hitSpeed: 1.1,
      count: 3,
      drawScaleOverride: 0.82,
      radiusOverride: 10,
    },
    card_029: {
      name: 'Goblin Archer',
      type: 'ranged',
      target: 'air_ground',
      range: 145,
      speed: 38,
      hitSpeed: 1.2,
      projectileSpeed: 470,
      count: 2,
      drawScaleOverride: 0.84,
      projectileStyle: { shape: 'arrow', inner: '#fef3c7', mid: '#34d399', outer: 'rgba(0,0,0,0)', size: 8 },
    },
    card_030: {
      name: 'Goblin Blowdart',
      type: 'ranged',
      target: 'air_ground',
      range: 170,
      speed: 38,
      hitSpeed: 0.95,
      projectileSpeed: 620,
      drawScaleOverride: 0.8,
      projectileStyle: { shape: 'dart', inner: '#ecfccb', mid: '#16a34a', outer: 'rgba(0,0,0,0)', size: 6 },
    },
    card_031: {
      name: 'Goblin Hut',
      type: 'ranged',
      typeCat: 'Building',
      target: 'ground',
      range: 0,
      speed: 0,
      damage: 0,
      hitSpeed: 9.9,
      drawScaleOverride: 0.62,
      radiusOverride: 10.9,
      summonUnitId: 'card_029',
      summonEvery: 4.0,
      summonCount: 1,
      summonPattern: 'single_front',
      onDeploySpawnUnitId: 'card_029',
      onDeploySpawnCount: 3,
      onDeploySpawnPattern: 'triangle',
      enemyNearSpawnUnitId: 'card_029',
      enemyNearSpawnCount: 2,
      enemyNearSpawnPattern: 'pair_lr',
      enemyNearSpawnRange: 150,
      enemyNearSpawnCooldown: 4.0,
      onDeathSpawnUnitId: 'card_029',
      onDeathSpawnCount: 4,
      onDeathSpawnPattern: 'pair_plus',
      count: 1,
    },
    card_032: {
      name: 'Ice Golem',
      type: 'melee',
      target: 'ground',
      range: 22,
      speed: 25,
      hitSpeed: 2.1,
      drawScaleOverride: 1.0,
      radiusOverride: 14.8,
      count: 1,
    },
    card_033: {
      name: 'Hog Rider',
      type: 'melee',
      target: 'buildings',
      range: 24,
      speed: 45,
      hitSpeed: 1.6,
      drawScaleOverride: 1.02,
      radiusOverride: 15,
    },
    card_034: {
      name: 'Ice Spirit',
      type: 'melee',
      target: 'air_ground',
      range: 20,
      speed: 62,
      hitSpeed: 1.0,
      count: 1,
      drawScaleOverride: 0.78,
      radiusOverride: 9.5,
      suicideOnHit: true,
      disappearSprite: 'images/units_hierarchy/IceSpirits/disappear.png',
      nexusRole: 'flying',
      jumpAttack: true,
      jumpMinDist: 18,
      jumpMaxDist: 78,
      jumpAirTime: 0.24,
      jumpPeak: 16,
      freezeDuration: 1.4,
    },
    card_035: {
      name: 'Ice Wizard',
      type: 'ranged',
      target: 'air_ground',
      range: 150,
      speed: 31,
      hitSpeed: 1.5,
      projectileSpeed: 430,
      attackReleaseRatio: 0.54,
      projectileStyle: { shape: 'orb', inner: '#e0f2fe', mid: '#60a5fa', outer: 'rgba(0,0,0,0)', size: 8 },
    },
    card_036: {
      name: 'Inferno Tower',
      type: 'ranged',
      typeCat: 'Building',
      target: 'air_ground',
      range: 185,
      speed: 0,
      hitSpeed: 1.0,
      projectileSpeed: 410,
      attackReleaseRatio: 0.6,
      radiusOverride: 18,
      drawScaleOverride: 1.08,
    },
    card_037: {
      name: 'Knight',
      type: 'melee',
      target: 'ground',
      range: 22,
      speed: 38,
      hitSpeed: 1.2,
    },
    card_038: {
      name: 'Lava Hound',
      type: 'melee',
      target: 'buildings',
      range: 22,
      speed: 24,
      hitSpeed: 1.8,
      nexusRole: 'flying',
      drawScaleOverride: 1.16,
      radiusOverride: 18.5,
      onDeathSpawnUnitId: 'card_039',
      onDeathSpawnCount: 6,
      onDeathSpawnPattern: 'radial',
      onDeathSpawnImpulse: 46,
      count: 1,
    },
    card_039: {
      name: 'Lava Pups',
      type: 'melee',
      target: 'air_ground',
      range: 18,
      speed: 60,
      hitSpeed: 1.2,
      count: 6,
      nexusRole: 'flying',
      drawScaleOverride: 0.72,
      radiusOverride: 8.5,
      spawnPattern: 'radial',
    },
    card_040: {
      name: 'Mega Bomb',
      type: 'ranged',
      typeCat: 'Building',
      target: 'ground',
      range: 145,
      speed: 0,
      hitSpeed: 2.3,
      projectileSpeed: 300,
      attackReleaseRatio: 0.58,
      drawScaleOverride: 1.05,
      radiusOverride: 17.5,
    },
    card_041: {
      name: 'Mega Knight',
      type: 'melee',
      target: 'ground',
      range: 24,
      speed: 34,
      hitSpeed: 1.75,
      drawScaleOverride: 1.18,
      radiusOverride: 18,
      jumpAttack: true,
      jumpMinDist: 60,
      jumpMaxDist: 170,
      jumpAirTime: 0.46,
      jumpPeak: 26,
      jumpDamageMult: 1.35,
      jumpCooldown: 1.3,
      count: 1,
    },
    card_042: {
      name: 'Mega Minion',
      type: 'melee',
      target: 'air_ground',
      range: 20,
      speed: 49,
      hitSpeed: 1.5,
      nexusRole: 'flying',
      drawScaleOverride: 1.04,
      radiusOverride: 10.5,
      count: 1,
    },
    card_043: {
      name: 'Miner',
      type: 'melee',
      target: 'ground',
      range: 20,
      speed: 44,
      hitSpeed: 1.2,
      drawScaleOverride: 0.9,
      radiusOverride: 11,
    },
    card_044: {
      name: 'Minion',
      type: 'melee',
      target: 'air_ground',
      range: 18,
      speed: 58,
      hitSpeed: 1.2,
      count: 3,
      nexusRole: 'flying',
      drawScaleOverride: 0.78,
      radiusOverride: 9,
      spawnPattern: 'triangle',
    },
    card_045: {
      name: 'Mini P.E.K.K.A',
      type: 'melee',
      target: 'ground',
      range: 22,
      speed: 36,
      hitSpeed: 1.5,
      drawScaleOverride: 1.0,
      radiusOverride: 13.5,
    },
    card_046: {
      name: 'Moving Cannon',
      type: 'ranged',
      target: 'ground',
      range: 155,
      speed: 28,
      hitSpeed: 1.8,
      projectileSpeed: 420,
      attackReleaseRatio: 0.55,
      drawScaleOverride: 1.02,
      radiusOverride: 14.5,
      attackUsesMoveAnimation: true,
      pauseToShoot: true,
      count: 1,
    },
    card_047: {
      name: 'Musketeer',
      type: 'ranged',
      target: 'air_ground',
      range: 165,
      speed: 34,
      hitSpeed: 1.2,
      projectileSpeed: 520,
      attackReleaseRatio: 0.55,
      projectileStyle: { shape: 'bullet', inner: '#ffffff', mid: '#94a3b8', outer: 'rgba(0,0,0,0)', size: 7 },
      count: 1,
    },
    card_048: {
      name: 'P.E.K.K.A',
      type: 'melee',
      target: 'ground',
      range: 24,
      speed: 24,
      hitSpeed: 1.8,
      drawScaleOverride: 1.14,
      radiusOverride: 17.5,
    },
    card_049: {
      name: 'Prince',
      type: 'melee',
      target: 'ground',
      range: 24,
      speed: 38,
      hitSpeed: 1.35,
      drawScaleOverride: 1.04,
      radiusOverride: 15.5,
      chargeMode: 'speed',
      chargeSpeedMult: 2.05,
      chargeDamageMult: 1.65,
      chargeMinDist: 62,
      chargeMaxDist: 175,
      chargeCooldown: 0.95,
      count: 1,
    },
    card_050: {
      name: 'Princess',
      type: 'ranged',
      target: 'air_ground',
      range: 225,
      speed: 30,
      hitSpeed: 3.0,
      projectileSpeed: 520,
      attackReleaseRatio: 0.8,
      drawScaleOverride: 0.95,
      radiusOverride: 10.5,
      projectileStyle: { shape: 'arrow', inner: '#fef9c3', mid: '#f472b6', outer: 'rgba(0,0,0,0)', size: 8 },
      count: 1,
    },
    card_051: {
      name: 'Rage Barbarian',
      type: 'melee',
      target: 'ground',
      range: 22,
      speed: 46,
      hitSpeed: 0.95,
      drawScaleOverride: 0.96,
    },
    card_052: {
      name: 'Royal Giant',
      type: 'ranged',
      target: 'buildings',
      range: 210,
      speed: 21,
      hitSpeed: 1.95,
      attackReleaseRatio: 0.92,
      projectileSpeed: 380,
      holdAttackLastFrame: true,
      attackHoldStart: 0.74,
      attackRecoilPx: 7,
      drawScaleOverride: 1.12,
      radiusOverride: 17,
      projectileStyle: { shape: 'shell', inner: '#fde68a', mid: '#f59e0b', outer: 'rgba(0,0,0,0)', size: 10 },
      count: 1,
    },
    card_053: {
      name: 'Skeleton',
      type: 'melee',
      target: 'ground',
      range: 18,
      speed: 56,
      hitSpeed: 1.0,
      count: 1,
      drawScaleOverride: 0.72,
      radiusOverride: 8.5,
    },
    card_054: {
      name: 'Skeleton Balloon',
      type: 'melee',
      target: 'buildings',
      range: 22,
      speed: 34,
      hitSpeed: 2.5,
      nexusRole: 'flying',
      drawScaleOverride: 1.0,
      radiusOverride: 13.5,
    },
    card_055: {
      name: 'Skeleton Warrior',
      type: 'melee',
      target: 'ground',
      range: 20,
      speed: 48,
      hitSpeed: 1.1,
      drawScaleOverride: 0.82,
      radiusOverride: 9.8,
    },
    card_056: {
      name: 'Tombstone',
      type: 'ranged',
      typeCat: 'Building',
      target: 'ground',
      range: 120,
      speed: 0,
      hitSpeed: 2.1,
      projectileSpeed: 260,
      attackReleaseRatio: 0.55,
      radiusOverride: 17,
      drawScaleOverride: 1.02,
    },
    card_057: {
      name: 'Valkyrie',
      type: 'melee',
      target: 'ground',
      range: 24,
      speed: 36,
      hitSpeed: 1.4,
      drawScaleOverride: 1.0,
      radiusOverride: 14.5,
    },
    card_058: {
      name: 'Witch',
      type: 'ranged',
      target: 'air_ground',
      range: 145,
      speed: 30,
      hitSpeed: 1.4,
      projectileSpeed: 400,
      attackReleaseRatio: 0.52,
      summonUnitId: 'card_053',
      summonEvery: 4.0,
      summonCount: 4,
      drawScaleOverride: 0.98,
      projectileStyle: { shape: 'orb', inner: '#e9d5ff', mid: '#8b5cf6', outer: 'rgba(0,0,0,0)', size: 8 },
    },
    card_059: {
      name: 'Wizard',
      type: 'ranged',
      target: 'air_ground',
      range: 150,
      speed: 32,
      hitSpeed: 1.4,
      projectileSpeed: 430,
      attackReleaseRatio: 0.56,
      drawScaleOverride: 0.98,
      projectileStyle: { shape: 'orb', inner: '#fde68a', mid: '#f97316', outer: 'rgba(0,0,0,0)', size: 9 },
    },
    card_060: {
      name: 'Golem',
      type: 'melee',
      target: 'buildings',
      range: 24,
      speed: 16,
      hitSpeed: 2.6,
      drawScaleOverride: 1.26,
      radiusOverride: 19,
      splitOnDeathUnitId: 'unit_small_golem',
      splitOnDeathCount: 2,
      splitOnDeathPattern: 'pair_lr',
      count: 1,
    },
    card_061: {
      name: 'Rage Bottle',
      type: 'spell',
      typeCat: 'Spell',
      target: 'area',
      range: 120,
      speed: 0,
      hp: 0,
      damage: 0,
      hitSpeed: 0.8,
      spellKind: 'rage',
      spellDuration: 6.0,
      rageMoveMult: 1.35,
      rageAtkMult: 1.35,
      drawScaleOverride: 1.0,
    },
  };

  // Debug switches.
  const DEBUG_LEVEL1_MANUAL_BATTLE = true;
  const DEBUG_EASIER_EARLY_LEVELS = false;
  const DEBUG_LEVEL1_UNLOCK_CARDS = [...MAPPED_UNIT_IDS, 'card_061'];
  const DEBUG_LEVEL1_TEST_CARDS = [...MAPPED_UNIT_IDS.slice(0, 7), 'card_061'];
  let debugDeckRestore = null;

  function isLevel1ManualDebug(levelNum) {
    return DEBUG_LEVEL1_MANUAL_BATTLE && Number(levelNum) === 1;
  }

  function getCurrentSelectedLevelNum() {
    if (typeof selectedBattleLevel !== 'undefined') return Number(selectedBattleLevel) || 1;
    if (typeof currentLevelData !== 'undefined' && currentLevelData) return Number(currentLevelData.levelNum) || 1;
    return 1;
  }

  function ensureDebugTestCardState(cardId) {
    if (!cardId || !CARDS_DB[cardId]) return;
    if (!playerState.collection[cardId]) {
      playerState.collection[cardId] = { level: 1, cards: 12, req: 4, locked: false };
      return;
    }
    const st = playerState.collection[cardId];
    st.locked = false;
    if (!Number.isFinite(st.level) || st.level < 1) st.level = 1;
    if (!Number.isFinite(st.req) || st.req < 1) st.req = 4;
    if (!Number.isFinite(st.cards) || st.cards < st.req) st.cards = st.req;
  }

  function buildDebugDeck(baseDeck) {
    const validBase = Array.isArray(baseDeck) ? baseDeck.filter((id) => CARDS_DB[id]) : [];
    const required = DEBUG_LEVEL1_TEST_CARDS.filter((id) => CARDS_DB[id]);
    const merged = [];
    required.forEach((id) => {
      if (!merged.includes(id)) merged.push(id);
    });
    validBase.forEach((id) => {
      if (merged.length >= 8) return;
      if (!merged.includes(id)) merged.push(id);
    });
    if (merged.length < 8) {
      const mappedPool = MAPPED_UNIT_IDS
        .filter((id) => {
          const d = CARDS_DB[id];
          return d && d.type !== 'spell' && d.type !== 'obstacle' && d.id !== 'king' && d.id !== 'princess_tower';
        });
      mappedPool.forEach((id) => {
        if (merged.length >= 8) return;
        if (!merged.includes(id)) merged.push(id);
      });
    }
    if (merged.length < 8) {
      const pool = Object.keys(CARDS_DB || {})
        .filter((id) => {
          const d = CARDS_DB[id];
          return d && d.type !== 'spell' && d.type !== 'obstacle' && d.id !== 'king' && d.id !== 'princess_tower';
        })
        .sort((a, b) => a.localeCompare(b));
      pool.forEach((id) => {
        if (merged.length >= 8) return;
        if (!merged.includes(id)) merged.push(id);
      });
    }
    return merged.slice(0, 8);
  }

  function enableDebugDeckOverride() {
    DEBUG_LEVEL1_UNLOCK_CARDS.forEach((id) => ensureDebugTestCardState(id));
    if (!debugDeckRestore) debugDeckRestore = Array.isArray(playerState.deck) ? [...playerState.deck] : [];
    playerState.deck = buildDebugDeck(playerState.deck);
  }

  function restoreDebugDeckOverride() {
    if (!debugDeckRestore) return;
    if (Array.isArray(debugDeckRestore)) playerState.deck = [...debugDeckRestore];
    debugDeckRestore = null;
  }

  function forceDebugCardsIntoBattleHand() {
    if (typeof battle === 'undefined' || !battle || !Array.isArray(battle.hand) || !Array.isArray(battle.deckQueue)) return;
    const required = DEBUG_LEVEL1_TEST_CARDS.filter((id) => CARDS_DB[id]).slice(0, 4);
    if (!required.length) return;
    for (let i = 0; i < required.length; i += 1) {
      const cardId = required[i];
      if (battle.hand.includes(cardId)) continue;
      const replaceIdx = Math.min(i, Math.max(0, battle.hand.length - 1));
      const displaced = battle.hand[replaceIdx];
      battle.hand[replaceIdx] = cardId;
      const qIdx = battle.deckQueue.indexOf(cardId);
      if (qIdx >= 0) battle.deckQueue.splice(qIdx, 1);
      if (displaced && displaced !== cardId) battle.deckQueue.push(displaced);
      if (battle.nextCard === cardId) {
        battle.nextCard = battle.deckQueue.shift() || displaced || battle.nextCard;
      }
    }
    if (typeof renderBattleHand === 'function') renderBattleHand();
  }

  function getDebugSpawnableUnitIds() {
    return Object.keys(CARDS_DB || {})
      .filter((id) => {
        const d = CARDS_DB[id];
        if (!d) return false;
        if (MAPPED_UNIT_ID_SET.size && !MAPPED_UNIT_ID_SET.has(id)) return false;
        if (d.id === 'king' || d.id === 'princess_tower') return false;
        if (d.type === 'spell' || d.type === 'obstacle') return false;
        return true;
      })
      .sort((a, b) => {
        const an = (CARDS_DB[a]?.name || a).toLowerCase();
        const bn = (CARDS_DB[b]?.name || b).toLowerCase();
        return an.localeCompare(bn);
      });
  }

  function getRuntimeLaneXs() {
    if (typeof getArenaLaneXs === 'function') {
      const xs = getArenaLaneXs();
      if (Array.isArray(xs) && xs.length) return xs;
    }
    const out = [];
    if (Number.isFinite(ARENA?.laneL)) out.push(ARENA.laneL);
    if (Number.isFinite(ARENA?.laneR) && Math.abs(ARENA.laneR - (out[0] ?? ARENA.laneR)) > 1) out.push(ARENA.laneR);
    if (Number.isFinite(ARENA?.laneC) && !out.some((x) => Math.abs(x - ARENA.laneC) < 1)) out.push(ARENA.laneC);
    return out.length ? out : [ARENA?.cx || 306];
  }

  function pickRuntimeLaneX(preferCenter) {
    const lanes = getRuntimeLaneXs();
    if (!lanes.length) return ARENA?.cx || 306;
    if (preferCenter) return lanes[Math.floor(lanes.length / 2)];
    return lanes[Math.floor(Math.random() * lanes.length)];
  }

  function spawnDebugUnit(unitId, side) {
    if (typeof deployUnit !== 'function' || !ARENA) return;
    if (!unitId || !CARDS_DB[unitId]) return;
    const isEnemy = side === 'enemy';
    const lane = pickRuntimeLaneX(false);
    const x = lane + (Math.random() - 0.5) * 26;
    const y = isEnemy
      ? ARENA.ePrincessY + 18 + Math.random() * 36
      : Math.max((ARENA.deployMinY || ARENA.riverY + 30) + 10, ARENA.pPrincessY - 16 + Math.random() * 28);
    deployUnit(unitId, x, y, !!isEnemy);
  }

  function clearDebugTroops() {
    if (typeof battle === 'undefined' || !Array.isArray(battle.entities)) return;
    battle.entities = battle.entities.filter((e) => e.data?.type === 'building' || e.data?.type === 'obstacle' || e.data?.typeCat === 'Building');
  }

  function ensureDebugBattlePanel() {
    const ui = document.getElementById('game-ui');
    if (!ui) return null;
    let panel = document.getElementById('giant-debug-panel');
    if (panel) return panel;

    panel = document.createElement('div');
    panel.id = 'giant-debug-panel';
    panel.style.position = 'absolute';
    panel.style.left = '8px';
    panel.style.top = '64px';
    panel.style.zIndex = '450';
    panel.style.display = 'none';
    panel.style.pointerEvents = 'auto';
    panel.style.padding = '8px';
    panel.style.borderRadius = '10px';
    panel.style.border = '2px solid #60a5fa';
    panel.style.background = 'linear-gradient(180deg, rgba(12,32,82,0.95) 0%, rgba(6,18,45,0.95) 100%)';
    panel.style.boxShadow = '0 8px 16px rgba(0,0,0,0.35)';
    panel.style.minWidth = '220px';
    panel.innerHTML = `
      <div style="font-family:'Lilita One',cursive;color:#fef08a;font-size:12px;letter-spacing:0.06em;text-shadow:0 1px 0 #000;margin-bottom:6px;">SANDBOX SPAWNER</div>
      <div style="display:flex;gap:6px;margin-bottom:6px;">
        <select id="dbg-unit-select" style="flex:1;padding:6px;border-radius:8px;border:1px solid #244280;background:#0f2557;color:#fff;font-weight:700;"></select>
      </div>
      <div style="display:flex;gap:6px;margin-bottom:6px;">
        <select id="dbg-side-select" style="flex:1;padding:6px;border-radius:8px;border:1px solid #244280;background:#0f2557;color:#fff;font-weight:700;">
          <option value="player">Player Side</option>
          <option value="enemy">Enemy Side</option>
        </select>
        <button id="dbg-spawn-unit" style="padding:6px 10px;border-radius:8px;border:1px solid #14532d;background:linear-gradient(180deg,#22c55e 0%,#15803d 100%);color:#fff;font-weight:900;cursor:pointer;">Spawn</button>
      </div>
      <button id="dbg-clear-troops" style="display:block;width:100%;padding:6px 8px;border-radius:8px;border:1px solid #7f1d1d;background:linear-gradient(180deg,#ef4444 0%,#b91c1c 100%);color:#fff;font-weight:800;cursor:pointer;">Clear Troops</button>
    `;
    ui.appendChild(panel);

    const unitSel = panel.querySelector('#dbg-unit-select');
    const sideSel = panel.querySelector('#dbg-side-select');
    const spawnBtn = panel.querySelector('#dbg-spawn-unit');
    const clearBtn = panel.querySelector('#dbg-clear-troops');

    function refreshOptions() {
      if (!unitSel) return;
      const ids = getDebugSpawnableUnitIds();
      const current = unitSel.value;
      unitSel.innerHTML = ids
        .map((id) => `<option value="${id}">${CARDS_DB[id]?.name || id}</option>`)
        .join('');
      if (current && ids.includes(current)) unitSel.value = current;
      else if (ids.length) unitSel.value = ids[0];
    }

    panel.refreshOptions = refreshOptions;
    refreshOptions();

    if (spawnBtn) {
      spawnBtn.onclick = () => {
        const id = unitSel?.value;
        const side = sideSel?.value === 'enemy' ? 'enemy' : 'player';
        spawnDebugUnit(id, side);
      };
    }
    if (clearBtn) clearBtn.onclick = () => clearDebugTroops();

    return panel;
  }

  function mapNexusCardToGame(c) {
    const override = UNIT_LOGIC_OVERRIDES[c.id] || null;
    const fallback = ROLE_TO_GAME[c.role] || 'knight';
    const base = CARDS_DB[fallback] ? { ...CARDS_DB[fallback] } : { ...CARDS_DB.knight };

    const isRangedStyle = c.role === 'ranged' || c.role === 'magic' || c.role === 'support' || c.role === 'siege';
    let type = override?.type || (isRangedStyle ? 'ranged' : base.type);

    let target =
      c.role === 'siege'
        ? 'buildings'
        : c.role === 'ranged' || c.role === 'magic' || c.role === 'support' || c.role === 'flying' || c.role === 'crowd-control'
          ? 'air_ground'
          : 'ground';
    if (override?.target) target = override.target;

    // Seconds between attacks in both preview and battle loop.
    const hitSpeed = Math.max(0.6, Math.min(2.2, c.baseStats?.attackSpeed ?? base.hitSpeed ?? 1.2));

    const isSwarmName = /swarm|pack|goblins|lings|spirit|wraith|drone/i.test(c.name);
    const wantSwarm = c.role === 'crowd-control' || isSwarmName;
    const count =
      wantSwarm ? (c.rarity === 'common' ? 3 : c.rarity === 'rare' ? 4 : c.rarity === 'epic' ? 5 : 6) : base.count;

    const rangeBase = c.baseStats?.attackRange ?? base.range ?? 25;
    const rangeRaw = Number.isFinite(override?.range) ? override.range : rangeBase;
    const safeRange = rangeRaw <= 0 ? 0 : Math.max(10, Math.min(280, rangeRaw));

    const speedBase = Math.min(80, Math.max(30, (c.baseStats?.movementSpeed || 3) * 12));
    const speedRaw = Number.isFinite(override?.speed) ? override.speed : speedBase;
    const safeSpeed = Math.max(0, Math.min(80, speedRaw));

    const hpRaw = Number.isFinite(override?.hp) ? override.hp : (c.baseStats?.health || base.hp);
    const dmgRaw = Number.isFinite(override?.damage) ? override.damage : (c.baseStats?.damage || base.damage);
    const hitSpeedRaw = Number.isFinite(override?.hitSpeed) ? override.hitSpeed : hitSpeed;
    const safeHitSpeed = Math.max(0.2, Math.min(9.9, hitSpeedRaw));
    const safeCount = Number.isFinite(override?.count) ? Math.max(1, Math.min(20, Math.floor(override.count))) : (count ?? base.count ?? 1);
    const typeCat = override?.typeCat || 'Troop';
    const projectileStyle = override?.projectileStyle && typeof override.projectileStyle === 'object'
      ? {
        shape: override.projectileStyle.shape || 'orb',
        inner: override.projectileStyle.inner || '#ffffff',
        mid: override.projectileStyle.mid || '#94a3b8',
        outer: override.projectileStyle.outer || 'rgba(0,0,0,0)',
        size: Number.isFinite(override.projectileStyle.size) ? Math.max(4, Math.min(22, override.projectileStyle.size)) : 8,
      }
      : undefined;

    return {
      ...base,
      id: c.id,
      name: override?.name || c.name,
      cost: c.cost,
      hp: hpRaw,
      damage: dmgRaw,
      speed: safeSpeed,
      range: safeRange,
      type,
      target,
      hitSpeed: safeHitSpeed,
      count: safeCount,
      rarity: c.rarity === 'legendary' || c.rarity === 'mythic' || c.rarity === 'ancient' || c.rarity === 'divine' ? 'epic' : c.rarity === 'epic' ? 'epic' : c.rarity === 'rare' ? 'rare' : 'common',
      typeCat,
      attackReleaseRatio: Number.isFinite(override?.attackReleaseRatio) ? Math.max(0, Math.min(0.95, override.attackReleaseRatio)) : undefined,
      projectileSpeed: Number.isFinite(override?.projectileSpeed) ? Math.max(100, Math.min(900, override.projectileSpeed)) : undefined,
      projectileStyle,
      radiusOverride: Number.isFinite(override?.radiusOverride) ? override.radiusOverride : undefined,
      drawScaleOverride: Number.isFinite(override?.drawScaleOverride) ? override.drawScaleOverride : undefined,
      suicideOnHit: !!override?.suicideOnHit,
      disappearSprite: override?.disappearSprite || undefined,
      splashRadius: Number.isFinite(override?.splashRadius) ? Math.max(0, Math.min(140, override.splashRadius)) : undefined,
      freezeDuration: Number.isFinite(override?.freezeDuration) ? Math.max(0, Math.min(6, override.freezeDuration)) : undefined,
      jumpAttack: !!override?.jumpAttack,
      jumpMinDist: Number.isFinite(override?.jumpMinDist) ? Math.max(0, Math.min(320, override.jumpMinDist)) : undefined,
      jumpMaxDist: Number.isFinite(override?.jumpMaxDist) ? Math.max(0, Math.min(380, override.jumpMaxDist)) : undefined,
      jumpAirTime: Number.isFinite(override?.jumpAirTime) ? Math.max(0.1, Math.min(2.2, override.jumpAirTime)) : undefined,
      jumpPeak: Number.isFinite(override?.jumpPeak) ? Math.max(0, Math.min(120, override.jumpPeak)) : undefined,
      jumpDamageMult: Number.isFinite(override?.jumpDamageMult) ? Math.max(1.0, Math.min(4.0, override.jumpDamageMult)) : undefined,
      jumpCooldown: Number.isFinite(override?.jumpCooldown) ? Math.max(0.1, Math.min(8, override.jumpCooldown)) : undefined,
      spawnPattern: override?.spawnPattern || undefined,
      spawnSpacing: Number.isFinite(override?.spawnSpacing) ? Math.max(6, Math.min(64, override.spawnSpacing)) : undefined,
      flyDrift: Number.isFinite(override?.flyDrift) ? Math.max(0, Math.min(30, override.flyDrift)) : undefined,
      spellKind: override?.spellKind || undefined,
      spellDuration: Number.isFinite(override?.spellDuration) ? Math.max(0.5, Math.min(20, override.spellDuration)) : undefined,
      rageMoveMult: Number.isFinite(override?.rageMoveMult) ? Math.max(1.0, Math.min(3.0, override.rageMoveMult)) : undefined,
      rageAtkMult: Number.isFinite(override?.rageAtkMult) ? Math.max(1.0, Math.min(3.0, override.rageAtkMult)) : undefined,
      chargeMode: override?.chargeMode || undefined,
      chargeSpeedMult: Number.isFinite(override?.chargeSpeedMult) ? Math.max(1.0, Math.min(4.0, override.chargeSpeedMult)) : undefined,
      chargeDamageMult: Number.isFinite(override?.chargeDamageMult) ? Math.max(1.0, Math.min(4.0, override.chargeDamageMult)) : undefined,
      chargeMinDist: Number.isFinite(override?.chargeMinDist) ? Math.max(30, Math.min(400, override.chargeMinDist)) : undefined,
      chargeMaxDist: Number.isFinite(override?.chargeMaxDist) ? Math.max(40, Math.min(520, override.chargeMaxDist)) : undefined,
      chargeCooldown: Number.isFinite(override?.chargeCooldown) ? Math.max(0.1, Math.min(8, override.chargeCooldown)) : undefined,
      dashDuration: Number.isFinite(override?.dashDuration) ? Math.max(0.04, Math.min(0.6, override.dashDuration)) : undefined,
      dashVfx: override?.dashVfx || undefined,
      holdAttackLastFrame: !!override?.holdAttackLastFrame,
      attackHoldStart: Number.isFinite(override?.attackHoldStart) ? Math.max(0.2, Math.min(0.98, override.attackHoldStart)) : undefined,
      attackRecoilPx: Number.isFinite(override?.attackRecoilPx) ? Math.max(0, Math.min(40, override.attackRecoilPx)) : undefined,
      splitOnDeathUnitId: override?.splitOnDeathUnitId || undefined,
      splitOnDeathCount: Number.isFinite(override?.splitOnDeathCount) ? Math.max(1, Math.min(8, Math.floor(override.splitOnDeathCount))) : undefined,
      splitOnDeathPattern: override?.splitOnDeathPattern || undefined,
      onDeathSpawnUnitId: override?.onDeathSpawnUnitId || undefined,
      onDeathSpawnCount: Number.isFinite(override?.onDeathSpawnCount) ? Math.max(1, Math.min(12, Math.floor(override.onDeathSpawnCount))) : undefined,
      onDeathSpawnPattern: override?.onDeathSpawnPattern || undefined,
      onDeathSpawnImpulse: Number.isFinite(override?.onDeathSpawnImpulse) ? Math.max(0, Math.min(200, override.onDeathSpawnImpulse)) : undefined,
      onHitSpawnUnitId: override?.onHitSpawnUnitId || undefined,
      onHitSpawnCount: Number.isFinite(override?.onHitSpawnCount) ? Math.max(1, Math.min(12, Math.floor(override.onHitSpawnCount))) : undefined,
      onHitSpawnPattern: override?.onHitSpawnPattern || undefined,
      onHitConsumesSelf: !!override?.onHitConsumesSelf,
      onDeploySpawnUnitId: override?.onDeploySpawnUnitId || undefined,
      onDeploySpawnCount: Number.isFinite(override?.onDeploySpawnCount) ? Math.max(1, Math.min(12, Math.floor(override.onDeploySpawnCount))) : undefined,
      onDeploySpawnPattern: override?.onDeploySpawnPattern || undefined,
      enemyNearSpawnUnitId: override?.enemyNearSpawnUnitId || undefined,
      enemyNearSpawnCount: Number.isFinite(override?.enemyNearSpawnCount) ? Math.max(1, Math.min(12, Math.floor(override.enemyNearSpawnCount))) : undefined,
      enemyNearSpawnPattern: override?.enemyNearSpawnPattern || undefined,
      enemyNearSpawnRange: Number.isFinite(override?.enemyNearSpawnRange) ? Math.max(30, Math.min(320, override.enemyNearSpawnRange)) : undefined,
      enemyNearSpawnCooldown: Number.isFinite(override?.enemyNearSpawnCooldown) ? Math.max(0.4, Math.min(12, override.enemyNearSpawnCooldown)) : undefined,
      summonUnitId: override?.summonUnitId || undefined,
      summonEvery: Number.isFinite(override?.summonEvery) ? Math.max(0.6, Math.min(20, override.summonEvery)) : undefined,
      summonCount: Number.isFinite(override?.summonCount) ? Math.max(1, Math.min(12, Math.floor(override.summonCount))) : undefined,
      summonPattern: override?.summonPattern || undefined,
      attackUsesMoveAnimation: !!override?.attackUsesMoveAnimation,
      pauseToShoot: !!override?.pauseToShoot,
      nexusRole: override?.nexusRole || c.role,
      nexusElement: c.element,
      nexusDisplayRarity: c.rarity,
      nexusSpecial: c.specialAbility?.name,
      nexusSpecialDesc: c.specialAbility?.description,
      nexusLore: c.lore,
      nexusDps: c.baseStats?.dps,
      nexusEvolution: c.evolution?.displayName,
    };
  }

  function applyRarityBadge(el, rarity) {
    if (!el) return;
    const label = (rarity || 'common').toUpperCase();
    el.innerText = label;
    const styles = {
      common: 'linear-gradient(180deg, #94a3b8 0%, #64748b 100%)',
      rare: 'linear-gradient(180deg, #fb923c 0%, #ea580c 100%)',
      epic: 'linear-gradient(180deg, #c084fc 0%, #9333ea 100%)',
      legendary: 'linear-gradient(180deg, #fde047 0%, #ca8a04 100%)',
      mythic: 'linear-gradient(180deg, #f472b6 0%, #db2777 100%)',
      ancient: 'linear-gradient(180deg, #67e8f9 0%, #0891b2 100%)',
      divine: 'linear-gradient(180deg, #fef08a 0%, #7c3aed 100%)',
    };
    el.style.background = styles[rarity] || styles.common;
    el.style.color = rarity === 'legendary' || rarity === 'divine' ? '#1e293b' : '#fff';
  }

  function ensureSyntheticUnitCards() {
    const fallback = CARDS_DB.card_060 || CARDS_DB.card_032 || CARDS_DB.giant || CARDS_DB.knight;
    if (!fallback) return;
    if (!CARDS_DB.unit_small_golem) {
      CARDS_DB.unit_small_golem = {
        ...fallback,
        id: 'unit_small_golem',
        name: 'Small Golem',
        cost: 0,
        hp: Math.max(180, Math.floor((fallback.hp || 1200) * 0.42)),
        damage: Math.max(45, Math.floor((fallback.damage || 130) * 0.58)),
        speed: 36,
        range: 20,
        hitSpeed: 1.5,
        count: 1,
        type: 'melee',
        typeCat: 'Troop',
        target: 'ground',
        drawScaleOverride: 0.82,
        radiusOverride: 11.8,
        rarity: 'common',
      };
    }
  }

  function syncCampaignFromSave() {
    const cur = Math.max(1, playerState.puzzleLevel || 1);
    campaignState.currentGlobalLevel = cur;
    const { world } = NexusCampaign.resolveWorld(cur);
    if (campaignState.selectedWorldIndex == null || campaignState.selectedWorldIndex < 0) {
      campaignState.selectedWorldIndex = world.order;
    }
    return { cur, world };
  }

  function worldStartIndex(worldOrder) {
    return NexusCampaign.WORLDS.slice(0, worldOrder).reduce((s, w) => s + w.levelsPerWorld, 0);
  }

  function ensureCampaignSubheader() {
    const arena = document.getElementById('ui-arena-name');
    if (!arena || document.getElementById('ui-campaign-sub')) return;
    const wrap = document.createElement('div');
    wrap.className = 'home-world-wrap';
    arena.parentElement?.insertBefore(wrap, arena);
    wrap.appendChild(arena);
    const sub = document.createElement('div');
    sub.id = 'ui-campaign-sub';
    sub.className = 'home-world-sub';
    sub.innerText = `Level 1 - Campaign 1 / ${NexusCampaign.TOTAL_LEVELS}`;
    wrap.appendChild(sub);
  }

  function updateCampaignHeader() {
    ensureCampaignSubheader();
    const { cur, world } = syncCampaignFromSave();
    const { worldLevel } = NexusCampaign.resolveWorld(cur);
    const arena = document.getElementById('ui-arena-name');
    const sub = document.getElementById('ui-campaign-sub');
    if (arena) arena.innerText = world.name;
    if (sub) sub.innerText = `Level ${worldLevel} - Campaign ${cur} / ${NexusCampaign.TOTAL_LEVELS}`;
    applyWorldHomeTheme(world);
  }

  function getEnemyDeckForLevel(levelData) {
    const arch = levelData.archetypeKey || levelData.archetype?.id || 'swarm';
    const roleMap = {
      swarm: ['melee', 'flying', 'summoner', 'crowd-control'],
      heavy: ['tank', 'boss-killer', 'siege'],
      spell: ['magic', 'ranged', 'support'],
    };
    const roles = roleMap[arch] || roleMap.swarm;
    const fromNexus = (nexusCards || [])
      .filter((c) => roles.includes(c.role))
      .filter((c) => !MAPPED_UNIT_ID_SET.size || MAPPED_UNIT_ID_SET.has(c.id))
      .map((c) => c.id)
      .filter((id) => CARDS_DB[id]);
    if (fromNexus.length >= 4) return fromNexus;
    const any = (nexusCards || [])
      .map((c) => c.id)
      .filter((id) => CARDS_DB[id])
      .filter((id) => !MAPPED_UNIT_ID_SET.size || MAPPED_UNIT_ID_SET.has(id));
    if (any.length >= 4) return any;
    return levelData.archetype?.deck || ['knight', 'archer', 'goblin'];
  }

  function applyWorldHomeTheme(world) {
    const bg = document.getElementById('home-world-bg');
    const fx = document.getElementById('home-world-fx');
    if (!bg) return;
    bg.style.background = 'url("images/Worlds/sky_bg.png") center top / cover no-repeat';
    if (fx) {
      fx.style.backgroundImage = 'radial-gradient(circle at 22% 34%, rgba(255,255,255,0.1) 0%, transparent 38%), radial-gradient(circle at 76% 24%, rgba(255,255,255,0.08) 0%, transparent 34%)';
    }
    const map = document.getElementById('kingdom-map');
    if (map) map.style.background = 'transparent';
  }

  function hideLoader() {
    const bar = document.getElementById('nexus-loader-bar');
    const loader = document.getElementById('nexus-loader');
    if (bar) bar.style.width = '100%';
    setTimeout(() => {
      if (loader) loader.classList.add('hide');
      setTimeout(() => loader?.remove(), 450);
    }, 250);
  }

  async function loadNexusData() {
    try {
      const [cardsRes, unlockRes] = await Promise.all([
        fetch('data/cards.json'),
        fetch('data/card-unlock-map.json'),
      ]);
      nexusCards = await cardsRes.json();
      nexusCardIds = nexusCards.map((c) => c.id);
      const unlockData = await unlockRes.json();
      const curatedSchedule = NexusCampaign.buildUnlockSchedule(125);
      const fileSchedule = Array.isArray(unlockData?.schedule) ? unlockData.schedule : [];
      const legacyEarlyBurst = fileSchedule.some((u) => u?.trigger !== 'starter' && Number(u?.globalLevel || 0) < 10);
      unlockSchedule = fileSchedule.length && !legacyEarlyBurst ? fileSchedule : curatedSchedule;
      campaignState.unlockSchedule = unlockSchedule;

      nexusCards.forEach((c) => {
        CARDS_DB[c.id] = mapNexusCardToGame(c);
        if (!playerState.collection[c.id]) {
          const isStarter = unlockSchedule.find((u) => u.cardId === c.id && u.trigger === 'starter');
          playerState.collection[c.id] = {
            level: 1,
            cards: isStarter ? 10 : 0,
            req: c.rarity === 'common' ? 4 : c.rarity === 'rare' ? 8 : 12,
            locked: !isStarter,
          };
        }
      });
      ensureSyntheticUnitCards();

      const starters = unlockSchedule.filter((u) => u.trigger === 'starter').map((u) => u.cardId);
      if (starters.length >= 8) playerState.deck = starters.slice(0, 8);

      loadSave();
      if (DEBUG_LEVEL1_MANUAL_BATTLE) {
        DEBUG_LEVEL1_UNLOCK_CARDS.forEach((id) => ensureDebugTestCardState(id));
      }

      // Build shop offers from currently unlocked cards only.
      const unlockedNow = nexusCards
        .filter((c) => playerState.collection[c.id] && !playerState.collection[c.id].locked)
        .map((c) => c.id);
      const fallbackOffers = starters.slice(0, 3);
      const pick = (arr) => arr[Math.floor(Math.random() * Math.max(1, arr.length))];
      const costForRarity = (r) => (r === 'common' ? 250 : r === 'rare' ? 600 : r === 'epic' ? 1200 : r === 'legendary' ? 2000 : 3200);

      playerState.shop = Array.from({ length: 3 }, (_, i) => {
        const cardId = unlockedNow.length ? pick(unlockedNow) : fallbackOffers[i] || 'card_001';
        const rarity = nexusCards.find((c) => c.id === cardId)?.rarity || 'common';
        return {
          id: cardId,
          count: 5 + i,
          cost: costForRarity(rarity) + i * 150,
          bought: false,
        };
      });

      return true;
    } catch (e) {
      console.warn('Nexus data load failed, using built-in cards', e);
      unlockSchedule = NexusCampaign.buildUnlockSchedule(125);
      campaignState.unlockSchedule = unlockSchedule;
      ensureSyntheticUnitCards();
      return false;
    }
  }

  function saveGame() {
    try {
      localStorage.setItem(
        SAVE_KEY,
        JSON.stringify({
          playerState: {
            gold: playerState.gold,
            gems: playerState.gems,
            puzzleLevel: playerState.puzzleLevel,
            stars: playerState.stars,
            collection: playerState.collection,
            deck: playerState.deck,
            chests: playerState.chests,
          },
          campaignState,
        }),
      );
    } catch (_) {}
  }

  function loadSave() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return;
      const data = JSON.parse(raw);
      if (data.playerState) Object.assign(playerState, data.playerState);
      if (data.campaignState) campaignState = { ...campaignState, ...data.campaignState };
      syncCampaignFromSave();
    } catch (_) {}
  }

  function unlockCard(cardId) {
    if (!playerState.collection[cardId]) {
      playerState.collection[cardId] = { level: 1, cards: 5, req: 10, locked: false, isNew: true };
    } else {
      playerState.collection[cardId].locked = false;
      playerState.collection[cardId].cards += 5;
      playerState.collection[cardId].isNew = true;
    }
    showMsg(`New card unlocked: ${CARDS_DB[cardId]?.name || cardId}!`);

    // Refresh shop slots for cards that are still purchasable.
    if (Array.isArray(playerState.shop) && nexusCards.length) {
      const unlockedNow = nexusCards.filter((c) => playerState.collection[c.id] && !playerState.collection[c.id].locked);
      const pick = (arr) => arr[Math.floor(Math.random() * Math.max(1, arr.length))];
      const costForRarity = (r) => (r === 'common' ? 250 : r === 'rare' ? 600 : r === 'epic' ? 1200 : r === 'legendary' ? 2000 : 3200);
      playerState.shop = playerState.shop.map((s, i) => {
        if (s?.bought) return s;
        const candidate = unlockedNow.length ? pick(unlockedNow) : { id: `card_${String(i + 1).padStart(3, '0')}`, rarity: 'common' };
        const rarity = candidate.rarity || 'common';
        return {
          ...s,
          id: candidate.id,
          count: 5 + i,
          cost: costForRarity(rarity) + i * 150,
          bought: false,
        };
      });
    }

    saveGame();

    if (typeof renderShop === 'function') renderShop();
  }

  function getUnlockedCardsUpTo(level) {
    return unlockSchedule.filter((u) => u.globalLevel <= level || u.trigger === 'starter').map((u) => u.cardId);
  }

  const BATTLE_META = {
    sessionActive: false,
    levelNum: 0,
    totalTime: 180,
    playerDeployCount: 0,
    playerElixirSpent: 0,
    playerDamageTaken: 0,
    playerTowerLost: false,
    expectedFriendlyTowerCount: 3,
    playerTowerHp: {},
    optionalStars: [],
    bossPhases: [],
    bossPhaseTriggered: {},
    specialEvent: null,
    specialEventTriggered: false,
    bonusGold: 0,
    mutationUntil: 0,
    corruptionStormUntil: 0,
    lastHudRefresh: 0,
  };

  function baseElixirRateForLevel(levelData) {
    return levelData?.modifier?.id === 'mana_surge' ? 0.7 : 0.35;
  }

  function fallbackOptionalStars(levelData) {
    const totalTime = Math.max(120, Math.floor(levelData?.time || 180));
    if (levelData?.isBoss) {
      return [
        { id: 'keep_all_towers_alive', label: 'Keep all towers alive.' },
        { id: 'take_minimal_damage', maxDamage: 2300, label: 'Take under 2300 tower damage.' },
        { id: 'finish_under_time', minRemaining: Math.max(24, Math.floor(totalTime * 0.22)), label: `Finish with ${Math.max(24, Math.floor(totalTime * 0.22))}s left.` },
      ];
    }
    return [
      { id: 'keep_all_towers_alive', label: 'Keep all towers alive.' },
      { id: 'use_fewer_deployments', maxDeployments: 16, label: 'Use at most 16 deployments.' },
      { id: 'finish_under_time', minRemaining: Math.max(20, Math.floor(totalTime * 0.2)), label: `Finish with ${Math.max(20, Math.floor(totalTime * 0.2))}s left.` },
    ];
  }

  function normalizeOptionalStars(levelData) {
    const src = Array.isArray(levelData?.optionalStars) && levelData.optionalStars.length ? levelData.optionalStars : fallbackOptionalStars(levelData);
    return src.slice(0, 3).map((goal, idx) => {
      const id = String(goal?.id || `goal_${idx + 1}`);
      const label = String(goal?.label || `Goal ${idx + 1}`);
      return {
        id,
        label,
        minRemaining: Number.isFinite(goal?.minRemaining) ? Number(goal.minRemaining) : null,
        maxDeployments: Number.isFinite(goal?.maxDeployments) ? Number(goal.maxDeployments) : null,
        maxDamage: Number.isFinite(goal?.maxDamage) ? Number(goal.maxDamage) : null,
        maxElixirSpent: Number.isFinite(goal?.maxElixirSpent) ? Number(goal.maxElixirSpent) : null,
      };
    });
  }

  function normalizeBossPhases(levelData) {
    const src = Array.isArray(levelData?.bossPhases) ? levelData.bossPhases : [];
    return src
      .map((phase, idx) => {
        const raw = Number(phase?.hpThreshold);
        const hpThreshold = Number.isFinite(raw) ? Math.max(0.05, Math.min(0.95, raw)) : Math.max(0.15, 0.75 - idx * 0.25);
        return {
          id: String(phase?.id || `phase_${idx + 1}`),
          name: String(phase?.name || `Phase ${idx + 1}`),
          hpThreshold,
          effect: String(phase?.effect || 'reinforcement'),
          desc: String(phase?.desc || ''),
        };
      })
      .sort((a, b) => b.hpThreshold - a.hpThreshold);
  }

  function normalizeSpecialEvent(levelData) {
    const evt = levelData?.specialEvent;
    if (!evt || typeof evt !== 'object') return null;
    const raw = Number(evt.triggerProgress);
    const triggerProgress = Number.isFinite(raw) ? Math.max(0.1, Math.min(0.95, raw)) : 0.5;
    return {
      id: String(evt.id || 'special_event'),
      name: String(evt.name || 'Special Event'),
      desc: String(evt.desc || 'Something unexpected happens.'),
      effect: String(evt.effect || 'reinforcement'),
      triggerProgress,
    };
  }

  function injectBattleMetaStyle() {
    if (document.getElementById('nexus-battle-meta-style')) return;
    const style = document.createElement('style');
    style.id = 'nexus-battle-meta-style';
    style.textContent = `
      #nexus-battle-meta {
        position: absolute;
        left: 8px;
        top: 56px;
        width: min(45vw, 360px);
        pointer-events: none;
        z-index: 80;
        display: none;
        background: rgba(5, 10, 20, 0.66);
        border: 1px solid rgba(148, 163, 184, 0.5);
        border-radius: 10px;
        box-shadow: 0 10px 24px rgba(0,0,0,0.35);
        padding: 8px 10px;
        color: #e2e8f0;
        font-family: 'Open Sans', sans-serif;
      }
      #nexus-battle-meta .nbm-objective {
        font-size: 11px;
        font-weight: 800;
        letter-spacing: 0.03em;
        text-transform: uppercase;
        color: #fde68a;
      }
      #nexus-battle-meta .nbm-stars {
        margin-top: 6px;
        display: grid;
        gap: 2px;
      }
      #nexus-battle-meta .nbm-star {
        font-size: 10px;
        line-height: 1.35;
        color: #cbd5e1;
      }
      #nexus-battle-meta .nbm-star.done { color: #86efac; }
      #nexus-battle-meta .nbm-star.fail { color: #fca5a5; }
      #nexus-battle-meta .nbm-event {
        margin-top: 7px;
        font-size: 10px;
        color: #93c5fd;
      }
      #nexus-battle-pulse {
        position: absolute;
        left: 50%;
        top: 64px;
        transform: translateX(-50%);
        pointer-events: none;
        z-index: 90;
        display: none;
        background: rgba(2, 6, 23, 0.9);
        border: 1px solid rgba(255,255,255,0.2);
        border-radius: 999px;
        padding: 7px 14px;
        font-family: 'Lilita One', cursive;
        letter-spacing: 0.04em;
        font-size: 14px;
        color: #f8fafc;
        text-shadow: 1px 1px 0 rgba(0,0,0,0.6);
      }
      #nexus-battle-pulse.boss { border-color: rgba(251, 191, 36, 0.8); color: #fde68a; }
      #nexus-battle-pulse.event { border-color: rgba(96, 165, 250, 0.75); color: #bfdbfe; }
    `;
    document.head.appendChild(style);
  }

  function ensureBattleMetaHud() {
    injectBattleMetaStyle();
    const root = document.getElementById('game-ui');
    if (!root) return null;
    let hud = document.getElementById('nexus-battle-meta');
    if (!hud) {
      hud = document.createElement('div');
      hud.id = 'nexus-battle-meta';
      hud.innerHTML = '<div class="nbm-objective"></div><div class="nbm-stars"></div><div class="nbm-event"></div>';
      root.appendChild(hud);
    }
    let pulse = document.getElementById('nexus-battle-pulse');
    if (!pulse) {
      pulse = document.createElement('div');
      pulse.id = 'nexus-battle-pulse';
      root.appendChild(pulse);
    }
    return hud;
  }

  function showBattlePulse(text, kind) {
    const pulse = document.getElementById('nexus-battle-pulse');
    if (!pulse) return;
    pulse.classList.remove('boss', 'event');
    if (kind === 'boss') pulse.classList.add('boss');
    if (kind === 'event') pulse.classList.add('event');
    pulse.innerText = text;
    pulse.style.display = 'block';
    clearTimeout(pulse._hideTimer);
    pulse._hideTimer = setTimeout(() => {
      pulse.style.display = 'none';
    }, 2400);
  }

  function getBattleProgress() {
    const total = Math.max(1, Number(BATTLE_META.totalTime || 180));
    const remain = Math.max(0, Number((typeof battle !== 'undefined' && battle) ? battle.timer : total) || 0);
    return Math.max(0, Math.min(1, (total - remain) / total));
  }

  function getGoalStatus(goal, finalCheck) {
    const total = Math.max(1, Number(BATTLE_META.totalTime || 180));
    const remain = Math.max(0, Number((typeof battle !== 'undefined' && battle) ? battle.timer : total) || 0);
    switch (goal.id) {
      case 'finish_under_time':
        if (!Number.isFinite(goal.minRemaining)) return 'live';
        if (remain >= goal.minRemaining) return finalCheck ? 'done' : 'live';
        return 'fail';
      case 'use_fewer_deployments':
        if (!Number.isFinite(goal.maxDeployments)) return 'live';
        if (BATTLE_META.playerDeployCount > goal.maxDeployments) return 'fail';
        return finalCheck ? 'done' : 'live';
      case 'take_minimal_damage':
        if (!Number.isFinite(goal.maxDamage)) return 'live';
        if (BATTLE_META.playerDamageTaken > goal.maxDamage) return 'fail';
        return finalCheck ? 'done' : 'live';
      case 'spend_limited_elixir':
        if (!Number.isFinite(goal.maxElixirSpent)) return 'live';
        if (BATTLE_META.playerElixirSpent > goal.maxElixirSpent) return 'fail';
        return finalCheck ? 'done' : 'live';
      case 'keep_all_towers_alive':
        if (BATTLE_META.playerTowerLost) return 'fail';
        return finalCheck ? 'done' : 'live';
      default:
        return finalCheck ? 'done' : 'live';
    }
  }

  function achievedOptionalStars(finalCheck) {
    const goals = BATTLE_META.optionalStars || [];
    let n = 0;
    for (let i = 0; i < goals.length; i += 1) {
      if (getGoalStatus(goals[i], finalCheck) === 'done') n += 1;
    }
    return n;
  }

  function renderBattleMetaHud() {
    const hud = ensureBattleMetaHud();
    if (!hud) return;
    if (!BATTLE_META.sessionActive || typeof battle === 'undefined' || !battle || !battle.active || !currentLevelData) {
      hud.style.display = 'none';
      return;
    }
    hud.style.display = 'block';
    const objective = currentLevelData.objectiveLabel || 'Destroy enemy core towers.';
    const arenaBits = [];
    if (currentLevelData.arenaProfileName) arenaBits.push(String(currentLevelData.arenaProfileName));
    if (currentLevelData.arenaType) arenaBits.push(String(currentLevelData.arenaType).replace(/_/g, ' '));
    const arenaLabel = arenaBits.length ? ` [${arenaBits.join(' - ')}]` : '';
    const objectiveEl = hud.querySelector('.nbm-objective');
    if (objectiveEl) objectiveEl.innerText = `Objective: ${objective}${arenaLabel}`;
    const starsEl = hud.querySelector('.nbm-stars');
    if (starsEl) {
      starsEl.innerHTML = (BATTLE_META.optionalStars || [])
        .map((goal) => {
          const status = getGoalStatus(goal, false);
          const cls = status === 'done' ? 'done' : status === 'fail' ? 'fail' : '';
          const mark = status === 'done' ? 'STAR' : status === 'fail' ? 'X' : 'o';
          return `<div class="nbm-star ${cls}">[${mark}] ${goal.label}</div>`;
        })
        .join('');
    }
    const eventEl = hud.querySelector('.nbm-event');
    if (eventEl) {
      const event = BATTLE_META.specialEvent;
      const phaseRemaining = (BATTLE_META.bossPhases || []).find((p) => !BATTLE_META.bossPhaseTriggered[p.id]);
      const nextPhaseText = phaseRemaining ? `Next Boss Phase: ${phaseRemaining.name} (${Math.round(phaseRemaining.hpThreshold * 100)}% HP)` : '';
      if (event && !BATTLE_META.specialEventTriggered) {
        eventEl.innerText = `Event: ${event.name} at ${Math.round(event.triggerProgress * 100)}% battle progress. ${nextPhaseText}`.trim();
      } else if (event && BATTLE_META.specialEventTriggered) {
        eventEl.innerText = `Event Triggered: ${event.name}. ${nextPhaseText}`.trim();
      } else {
        eventEl.innerText = nextPhaseText;
      }
    }
  }

  function spawnMeteorBurst(count) {
    if (typeof battle === 'undefined' || !battle || !Array.isArray(battle.projectiles)) return;
    if (typeof AOESpell === 'undefined' || !CARDS_DB.fireball) return;
    for (let i = 0; i < count; i += 1) {
      const x = 100 + Math.random() * 280;
      const y = 180 + Math.random() * 420;
      battle.projectiles.push(new AOESpell(x, y, CARDS_DB.fireball, null));
    }
  }

  function pickCardFrom(ids, fallback) {
    const pool = ids.filter((id) => !!CARDS_DB[id]);
    if (pool.length) return pool[Math.floor(Math.random() * pool.length)];
    return fallback;
  }

  function spawnEnemyBurst(waves, perWave) {
    if (typeof deployUnit !== 'function' || !currentLevelData) return;
    const deck = getEnemyDeckForLevel(currentLevelData).filter((id) => !!CARDS_DB[id]);
    const fallback = pickCardFrom(['card_026', 'card_045', 'card_049', 'card_033', 'card_010', 'card_028'], 'knight');
    const lanes = getRuntimeLaneXs();
    for (let i = 0; i < waves; i += 1) {
      const lane = lanes.length ? lanes[i % lanes.length] : pickRuntimeLaneX(false);
      for (let j = 0; j < perWave; j += 1) {
        const cardId = deck.length ? deck[Math.floor(Math.random() * deck.length)] : fallback;
        const y = ARENA.ePrincessY - 20 - i * 8 - j * 6;
        deployUnit(cardId, lane + (Math.random() - 0.5) * 22, y, true);
      }
    }
  }

  function spawnFriendlyReinforcements() {
    if (typeof deployUnit !== 'function') return;
    const friendlyDeck = (Array.isArray(playerState?.deck) ? playerState.deck : []).filter((id) => CARDS_DB[id] && CARDS_DB[id].type !== 'spell');
    const fallback = pickCardFrom(['card_013', 'card_029', 'card_047', 'card_032', 'card_053'], 'knight');
    const pair = getRuntimeLaneXs();
    pair.forEach((lane) => {
      const cardId = friendlyDeck.length ? friendlyDeck[Math.floor(Math.random() * friendlyDeck.length)] : fallback;
      deployUnit(cardId, lane + (Math.random() - 0.5) * 24, ARENA.pPrincessY + 18, false);
    });
  }

  function spawnGoldenEnemy() {
    if (typeof deployUnit !== 'function') return;
    const deck = getEnemyDeckForLevel(currentLevelData).filter((id) => !!CARDS_DB[id]);
    const id = deck.length ? deck[Math.floor(Math.random() * deck.length)] : pickCardFrom(['card_026', 'card_052', 'card_041'], 'knight');
    const before = Array.isArray(battle?.entities) ? battle.entities.length : 0;
    deployUnit(id, ARENA.cx + (Math.random() - 0.5) * 40, ARENA.ePrincessY - 12, true);
    const after = Array.isArray(battle?.entities) ? battle.entities.length : 0;
    for (let i = before; i < after; i += 1) {
      const e = battle.entities[i];
      if (!e || !e.isEnemy) continue;
      e.maxHp = Math.floor((e.maxHp || 1) * 1.45);
      e.hp = Math.floor((e.hp || e.maxHp) * 1.45);
      e.dmg = Math.floor((e.dmg || 1) * 1.2);
    }
    BATTLE_META.bonusGold += 120;
  }

  function applyBossPhaseEffect(phase) {
    switch (phase.effect) {
      case 'meteor_burst':
        spawnMeteorBurst(3);
        break;
      case 'arena_mutation':
        BATTLE_META.mutationUntil = Math.max(BATTLE_META.mutationUntil, Math.max(0, BATTLE_META.totalTime - (battle?.timer || 0)) + 18);
        break;
      case 'reinforcement':
      default:
        spawnEnemyBurst(2, 2);
        break;
    }
  }

  function applySpecialEvent(event) {
    switch (event.effect) {
      case 'reinforcement':
        spawnFriendlyReinforcements();
        break;
      case 'elite_invasion':
        spawnEnemyBurst(3, 2);
        break;
      case 'arena_mutation':
        BATTLE_META.mutationUntil = Math.max(BATTLE_META.mutationUntil, Math.max(0, BATTLE_META.totalTime - (battle?.timer || 0)) + 22);
        break;
      case 'golden_enemy':
        spawnGoldenEnemy();
        break;
      case 'corruption_storm':
        BATTLE_META.corruptionStormUntil = Math.max(0, BATTLE_META.totalTime - (battle?.timer || 0)) + 18;
        break;
      case 'treasure_encounter':
        BATTLE_META.bonusGold += 160;
        break;
      case 'surprise_boss':
        spawnEnemyBurst(4, 2);
        break;
      default:
        spawnEnemyBurst(2, 1);
        break;
    }
  }

  function updateBattleTowerTelemetry() {
    if (typeof battle === 'undefined' || !battle || !Array.isArray(battle.entities)) return;
    const next = {};
    let livingFriendlyTowers = 0;
    for (let i = 0; i < battle.entities.length; i += 1) {
      const e = battle.entities[i];
      if (!e || e.isEnemy) continue;
      if (e.id !== 'pKing' && e.data?.id !== 'princess_tower') continue;
      const key = e.id === 'pKing' ? 'pKing' : `${e.id || 'pTower'}_${livingFriendlyTowers}`;
      const hp = Math.max(0, Number(e.hp || 0));
      next[key] = hp;
      livingFriendlyTowers += 1;
      const prevHp = BATTLE_META.playerTowerHp[key];
      if (Number.isFinite(prevHp) && hp < prevHp) BATTLE_META.playerDamageTaken += prevHp - hp;
    }
    const prevKeys = Object.keys(BATTLE_META.playerTowerHp);
    for (let i = 0; i < prevKeys.length; i += 1) {
      const key = prevKeys[i];
      if (Object.prototype.hasOwnProperty.call(next, key)) continue;
      const prevHp = Number(BATTLE_META.playerTowerHp[key] || 0);
      if (prevHp > 0) BATTLE_META.playerDamageTaken += prevHp;
    }
    BATTLE_META.playerTowerHp = next;
    if (livingFriendlyTowers < Math.max(1, Number(BATTLE_META.expectedFriendlyTowerCount || 3))) BATTLE_META.playerTowerLost = true;
  }

  function initializeBattleMetaSession(levelData) {
    BATTLE_META.sessionActive = true;
    BATTLE_META.levelNum = Number(levelData?.levelNum || 0);
    BATTLE_META.totalTime = Math.max(120, Number(levelData?.time || 180));
    BATTLE_META.playerDeployCount = 0;
    BATTLE_META.playerElixirSpent = 0;
    BATTLE_META.playerDamageTaken = 0;
    BATTLE_META.playerTowerLost = false;
    BATTLE_META.expectedFriendlyTowerCount = 3;
    BATTLE_META.playerTowerHp = {};
    BATTLE_META.optionalStars = normalizeOptionalStars(levelData);
    BATTLE_META.bossPhases = normalizeBossPhases(levelData);
    BATTLE_META.bossPhaseTriggered = {};
    BATTLE_META.specialEvent = normalizeSpecialEvent(levelData);
    BATTLE_META.specialEventTriggered = false;
    BATTLE_META.bonusGold = 0;
    BATTLE_META.mutationUntil = 0;
    BATTLE_META.corruptionStormUntil = 0;
    BATTLE_META.lastHudRefresh = 0;
    if (typeof battle !== 'undefined' && battle && Array.isArray(battle.entities)) {
      const friendlyTowers = battle.entities.filter((e) => e && !e.isEnemy && (e.id === 'pKing' || e.data?.id === 'princess_tower'));
      if (friendlyTowers.length) BATTLE_META.expectedFriendlyTowerCount = friendlyTowers.length;
    }
    renderBattleMetaHud();
  }

  function resetBattleMetaSession() {
    BATTLE_META.sessionActive = false;
    const hud = document.getElementById('nexus-battle-meta');
    if (hud) hud.style.display = 'none';
    const pulse = document.getElementById('nexus-battle-pulse');
    if (pulse) pulse.style.display = 'none';
  }

  function updateBattleMetaRuntime() {
    if (!BATTLE_META.sessionActive || typeof battle === 'undefined' || !battle || !battle.active || !currentLevelData) {
      if (BATTLE_META.sessionActive && (!battle || !battle.active)) resetBattleMetaSession();
      return;
    }

    updateBattleTowerTelemetry();

    const elapsed = Math.max(0, BATTLE_META.totalTime - (battle?.timer || 0));
    if (BATTLE_META.mutationUntil > elapsed) {
      battle.elxRate = Math.max(baseElixirRateForLevel(currentLevelData), 0.52);
    } else {
      battle.elxRate = baseElixirRateForLevel(currentLevelData);
    }
    if (BATTLE_META.corruptionStormUntil > elapsed && Math.random() < 0.022) spawnMeteorBurst(1);

    if (currentLevelData?.isBoss && BATTLE_META.bossPhases.length) {
      const king = Array.isArray(battle.entities) ? battle.entities.find((e) => e && e.id === 'eKing') : null;
      if (king && Number.isFinite(king.maxHp) && king.maxHp > 0) {
        const hpPct = Math.max(0, king.hp / king.maxHp);
        for (let i = 0; i < BATTLE_META.bossPhases.length; i += 1) {
          const phase = BATTLE_META.bossPhases[i];
          if (BATTLE_META.bossPhaseTriggered[phase.id]) continue;
          if (hpPct <= phase.hpThreshold) {
            BATTLE_META.bossPhaseTriggered[phase.id] = true;
            applyBossPhaseEffect(phase);
            showBattlePulse(`Boss Phase: ${phase.name}`, 'boss');
            showMsg(`Boss Phase triggered: ${phase.name}`);
          }
        }
      }
    }

    if (BATTLE_META.specialEvent && !BATTLE_META.specialEventTriggered && getBattleProgress() >= BATTLE_META.specialEvent.triggerProgress) {
      BATTLE_META.specialEventTriggered = true;
      applySpecialEvent(BATTLE_META.specialEvent);
      showBattlePulse(`Event: ${BATTLE_META.specialEvent.name}`, 'event');
      showMsg(`Special Event: ${BATTLE_META.specialEvent.name}`);
    }

    if (performance.now() - BATTLE_META.lastHudRefresh > 160) {
      BATTLE_META.lastHudRefresh = performance.now();
      renderBattleMetaHud();
    }
  }

  (function startBattleMetaLoop() {
    function step() {
      try {
        updateBattleMetaRuntime();
      } catch (_) {}
      requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  })();

  const _deployUnit = window.deployUnit;
  if (typeof _deployUnit === 'function') {
    window.deployUnit = function (cardId, x, y, isEnemy) {
      if (BATTLE_META.sessionActive && !isEnemy) {
        BATTLE_META.playerDeployCount += 1;
        const cost = Number(CARDS_DB?.[cardId]?.cost || 0);
        if (cost > 0) BATTLE_META.playerElixirSpent += cost;
      }
      return _deployUnit(cardId, x, y, isEnemy);
    };
  }

  // --- Override level generation ---
  window.generateLevelData = function (level) {
    const gen = NexusCampaign.generateLevel(level, campaignState);
    campaignState.recentFamilies = [...(campaignState.recentFamilies || []).slice(-7), gen.family];
    const arenaProfileId = typeof window.ArenaLayout?.getProfileIdForLevel === 'function'
      ? window.ArenaLayout.getProfileIdForLevel(level)
      : null;
    const arenaProfile = arenaProfileId && typeof window.ArenaLayout?.getProfile === 'function'
      ? window.ArenaLayout.getProfile(level)
      : null;
    const resolvedArenaType = arenaProfile?.arenaType || gen.arenaType || (gen.family === 'boss_raid' ? 'boss' : 'dual_lane');

    const arch = AI_ARCHETYPES.find((a) => a.id === gen.archetypeKey) || AI_ARCHETYPES[0];
    const baseMod = MODIFIERS.find((m) => m.id === gen.modifier.id) || MODIFIERS[0];
    const isManualDebug = isLevel1ManualDebug(level);
    const mod = isManualDebug ? (MODIFIERS.find((m) => m.id === 'none') || baseMod) : baseMod;
    const easyEarly = DEBUG_EASIER_EARLY_LEVELS && level <= 5;

    return {
      ...gen,
      theme: gen.theme,
      archetype: arch,
      modifier: mod,
      levelNum: level,
      time: isManualDebug ? Math.max(240, gen.time || 180) : gen.time,
      eKingMult: isManualDebug ? 0.72 : easyEarly ? Math.max(0.82, gen.eKingMult * 0.8) : gen.eKingMult,
      objectiveType: gen.objectiveType || (gen.isBoss ? 'defeat_boss' : 'destroy_core'),
      objectiveLabel: gen.objectiveLabel || (gen.isBoss ? 'Defeat the boss core.' : 'Destroy enemy core towers.'),
      arenaProfileId: arenaProfileId || null,
      arenaProfileName: arenaProfile?.arenaName || null,
      arenaType: resolvedArenaType,
      supportsSplitPaths: arenaProfile?.gameplay?.supportsSplitPaths || false,
      optionalStars: normalizeOptionalStars(gen),
      bossPhases: normalizeBossPhases(gen),
      specialEvent: normalizeSpecialEvent(gen),
    };
  };

  function appendMapNodeLabel(node, preview) {
    const cap = document.createElement('div');
    cap.className = 'mt-2 text-center max-w-[240px] px-3 py-2 rounded-xl border border-white/20 bg-black/35 backdrop-blur-sm shadow-[0_4px_10px_rgba(0,0,0,0.35)]';
    const title = document.createElement('div');
    title.className = `title-font text-base leading-tight ${preview.isBoss ? 'text-amber-300' : 'text-white'}`;
    title.innerText = preview.displayName;
    const sub = document.createElement('div');
    sub.className = 'text-[10px] text-blue-100/90 font-bold uppercase tracking-[0.09em] mt-0.5';
    sub.innerText = `${preview.shortWorldName || preview.worldName} - ${preview.familyName}${preview.isMiniBoss ? ' - Mini Boss' : preview.isWorldBoss ? ' - World Boss' : ''}`;
    cap.appendChild(title);
    cap.appendChild(sub);
    node.appendChild(cap);
  }

  // --- Candy-style endless campaign map ---
  window.renderKingdomMap = function () {
    const mapContainer = document.getElementById('kingdom-map');
    if (!mapContainer) return;
    if (window.NexusCandyMap) {
      const { cur } = syncCampaignFromSave();
      const { world } = NexusCampaign.resolveWorld(cur);
      campaignState.selectedWorldIndex = world.order;
      NexusCandyMap.render(mapContainer, {
        currentLevel: cur,
        campaignState,
        onWorldChange(w) {
          campaignState.selectedWorldIndex = w.order;
          applyWorldHomeTheme(w);
          const arena = document.getElementById('ui-arena-name');
          const sub = document.getElementById('ui-campaign-sub');
          if (arena) arena.innerText = w.name;
          if (sub) {
            const wl = NexusCampaign.resolveWorld(cur).worldLevel;
            sub.innerText = `Level ${wl} - Campaign ${cur} / ${NexusCampaign.TOTAL_LEVELS}`;
          }
        },
      });
      updateCampaignHeader();
      return;
    }

    const { cur } = syncCampaignFromSave();
    const world = NexusCampaign.WORLDS[campaignState.selectedWorldIndex || 0];
    const worldStart = worldStartIndex(world.order);
    const curInWorld = NexusCampaign.resolveWorld(cur);

    let worldBar = document.getElementById('nexus-world-bar');
    if (!worldBar) {
      worldBar = document.createElement('div');
      worldBar.id = 'nexus-world-bar';
      worldBar.className = 'home-world-tabs flex-shrink-0 z-20';
      mapContainer.parentElement.insertBefore(worldBar, mapContainer);
    }
    worldBar.innerHTML = '';
    NexusCampaign.WORLDS.forEach((w, i) => {
      const btn = document.createElement('button');
      const active = i === (campaignState.selectedWorldIndex || 0);
      btn.className = `home-world-tab-btn ${active ? 'active' : ''}`;
      btn.title = w.name;
      btn.innerText = w.name.replace(/ (Forest|Volcano|Kingdom|Desert|Mountains|Realm|Sanctum|Citadel|Dominion|Dimension)$/, '');
      btn.onclick = () => {
        campaignState.selectedWorldIndex = i;
        renderKingdomMap();
        updateCampaignHeader();
      };
      worldBar.appendChild(btn);
    });

    mapContainer.innerHTML = '';
    mapContainer.style.background = `linear-gradient(180deg, ${world.palette[0]}55 0%, transparent 45%), linear-gradient(0deg, ${world.palette[1]}33 0%, transparent 35%)`;

    const pathBg = document.createElement('div');
    pathBg.className = 'absolute top-0 bottom-0 left-1/2 w-8 -translate-x-1/2 bg-[#d0a25c] border-x-4 border-[#8c592b] z-0 opacity-80';
    mapContainer.appendChild(pathBg);

    const focusWL = curInWorld.world.id === world.id ? curInWorld.worldLevel : 1;
    const startWL = Math.max(1, focusWL - 4);
    const endWL = Math.min(world.levelsPerWorld, startWL + 8);

    for (let wl = endWL; wl >= startWL; wl--) {
      const globalIndex = worldStart + wl;
      if (globalIndex > NexusCampaign.TOTAL_LEVELS) continue;

      const isCurrent = globalIndex === cur;
      const isCompleted = globalIndex < cur;
      const isLocked = globalIndex > cur;
      const preview = NexusCampaign.generateLevel(globalIndex, campaignState);
      const hasCard = !!preview.cardUnlockId;

      const node = document.createElement('div');
      node.className = 'relative z-10 flex flex-col items-center my-5 w-full';

      const btn = document.createElement('div');
      if (isCurrent) {
        btn.className =
          'relative w-32 h-32 rounded-full bg-gradient-to-b from-[#65db4c] to-[#3ba920] border-[6px] border-[#bef264] flex justify-center items-center cursor-pointer shadow-[0_0_40px_rgba(74,222,128,0.8)] animate-pulse';
        btn.innerHTML = `<span class="title-font text-white text-2xl drop-shadow-md">BATTLE</span>`;
        btn.onclick = () => showBattleIntro(globalIndex);
        const label = document.createElement('div');
        label.className =
          'absolute -top-4 bg-gradient-to-b from-blue-500 to-blue-700 border-2 border-blue-300 px-4 py-1 rounded-full title-font text-white text-sm';
        label.innerText = preview.displayName;
        btn.appendChild(label);
        if (hasCard) {
          const badge = document.createElement('div');
          badge.className = 'absolute -right-2 -top-2 bg-purple-600 rounded-full w-8 h-8 flex items-center justify-center text-lg border-2 border-white';
          badge.innerText = 'CARD';
          btn.appendChild(badge);
        }
        node.id = 'current-kingdom-node';
      } else if (isCompleted) {
        btn.className =
          'w-16 h-16 rounded-full bg-gradient-to-b from-yellow-300 to-yellow-600 border-[4px] border-yellow-100 flex justify-center items-center cursor-pointer shadow-lg';
        btn.innerHTML = `<span class="text-xs title-font tracking-wide">STAR</span>`;
        btn.onclick = () => showBattleIntro(globalIndex);
      } else if (isLocked) {
        btn.className =
          'w-14 h-14 rounded-full bg-slate-800 border-[4px] border-slate-600 flex justify-center items-center opacity-60';
        btn.innerHTML = `<span class="text-lg">\u{1F512}</span>`;
      } else {
        btn.className =
          'w-16 h-16 rounded-full bg-blue-600 border-2 border-blue-300 flex justify-center items-center cursor-pointer';
        btn.innerHTML = `<span class="title-font text-white text-lg">${wl}</span>`;
        btn.onclick = () => showBattleIntro(globalIndex);
      }
      node.appendChild(btn);
      appendMapNodeLabel(node, preview);
      mapContainer.appendChild(node);
    }

    updateCampaignHeader();
    setTimeout(() => {
      const c = document.getElementById('current-kingdom-node');
      if (c) c.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 50);
  };

  // --- Battle intro uses global index ---
  const _showBattleIntro = window.showBattleIntro;
  window.showBattleIntro = function (level) {
    selectedBattleLevel = level;
    const lData = generateLevelData(level);
    const enemyLabel = document.getElementById('battle-enemy-name');
    if (enemyLabel) enemyLabel.innerText = lData.isBoss ? 'BOSS' : (lData.familyName || 'Enemy');
    if (typeof window.applyBattleIntro === 'function') {
      window.applyBattleIntro(lData, level);
    } else {
      document.getElementById('intro-arena-name').innerText = lData.shortWorldName || lData.worldName || lData.theme?.name || 'Campaign';
      document.getElementById('intro-kingdom-num').innerText = lData.displayName || `Level ${level}`;
      document.getElementById('intro-enemy-icon').innerText = lData.isBoss ? 'BOSS' : (lData.archetype?.icon || 'ENEMY');
      document.getElementById('intro-enemy-name').innerText = lData.isBoss ? 'Boss Showdown' : (lData.familyName || 'Enemy Squad');
      document.getElementById('intro-enemy-desc').innerText = lData.narrativeHook || lData.archetype?.desc || '';
      document.getElementById('intro-mod-icon').innerText = lData.modifier?.icon || 'RULE';
      document.getElementById('intro-mod-name').innerText = lData.modifier?.name || 'Arena Twist';
      document.getElementById('intro-mod-desc').innerText = lData.modifier?.desc || '';
      const goal = document.getElementById('intro-goal');
      const tip = document.getElementById('intro-tip');
      if (goal) goal.innerText = 'Goal: Take down all enemy towers.';
      if (tip) tip.innerText = 'Tip: Defend first, then counter-push one lane.';
    }
    if (!isLevel1ManualDebug(level)) {
      const goal = document.getElementById('intro-goal');
      const tip = document.getElementById('intro-tip');
      const firstStar = Array.isArray(lData.optionalStars) && lData.optionalStars.length ? lData.optionalStars[0].label : null;
      const special = lData.specialEvent ? `${lData.specialEvent.name}: ${lData.specialEvent.desc}` : '';
      if (goal) {
        goal.innerText = `Goal: ${lData.objectiveLabel || 'Destroy enemy core towers.'}${firstStar ? `  |  Star: ${firstStar}` : ''}`;
      }
      if (tip) {
        const arenaName = lData.arenaProfileName || '';
        const arenaType = lData.arenaType ? String(lData.arenaType).replace(/_/g, ' ') : '';
        const arena = (arenaName || arenaType) ? `Arena: ${[arenaName, arenaType].filter(Boolean).join(' - ')}.` : '';
        const bossPhases = Array.isArray(lData.bossPhases) && lData.bossPhases.length ? `Boss has ${lData.bossPhases.length} phases.` : '';
        const parts = [arena, special, bossPhases].filter(Boolean);
        if (parts.length) tip.innerText = parts.join(' ');
      }
    }
    if (isLevel1ManualDebug(level)) {
      const goal = document.getElementById('intro-goal');
      const tip = document.getElementById('intro-tip');
      if (goal) goal.innerText = 'Sandbox mode: spawn any unit manually for player or enemy.';
      if (tip) tip.innerText = 'No auto waves here. Use the left sandbox panel to test movement, attack, size, and facing.';
    }
    document.getElementById('modal-battle-intro').classList.add('active');
  };

  const _startBattle = window.startBattle;
  window.startBattle = function () {
    const levelNum = getCurrentSelectedLevelNum();
    const debugLevel = isLevel1ManualDebug(levelNum);
    if (debugLevel) enableDebugDeckOverride();
    else restoreDebugDeckOverride();
    _startBattle();
    if (debugLevel) forceDebugCardsIntoBattleHand();
    if (currentLevelData) {
      const el = document.getElementById('battle-enemy-name');
      if (el) el.innerText = currentLevelData.isBoss ? 'BOSS' : (currentLevelData.familyName || 'Enemy');
    }
    if (debugLevel) resetBattleMetaSession();
    else initializeBattleMetaSession(currentLevelData || generateLevelData(levelNum));
    renderBattleMetaHud();
    const panel = ensureDebugBattlePanel();
    if (panel) {
      const on = isLevel1ManualDebug(currentLevelData?.levelNum);
      panel.style.display = on ? 'block' : 'none';
      if (on && typeof panel.refreshOptions === 'function') panel.refreshOptions();
    }
  };

  window.updateHomeUI = function () {
    updateTopBar();
    document.getElementById('ui-stars').innerText = playerState.stars;
    renderKingdomMap();
    renderChestSlots();
  };

  window.generateProceduralWaves = function (levelData) {
    if (isLevel1ManualDebug(levelData?.levelNum)) return [];

    const deck = getEnemyDeckForLevel(levelData);
    const lanes = getRuntimeLaneXs();
    const centerLane = pickRuntimeLaneX(true);
    const waves = [];
    let budget = 10 + (levelData.levelNum * 2.5);
    if (DEBUG_EASIER_EARLY_LEVELS && levelData.levelNum <= 5) budget *= 0.55;
    let timeCursor = levelData.time || 175;
    const first = deck[0] || 'knight';
    waves.push({ t: timeCursor, id: first, x: centerLane, y: ARENA.ePrincessY });
    while (budget > 0 && timeCursor > 15) {
      const cardId = deck[Math.floor(Math.random() * deck.length)];
      const cost = CARDS_DB[cardId]?.cost || 3;
      if (budget >= cost) {
        const lane = lanes.length ? lanes[Math.floor(Math.random() * lanes.length)] : pickRuntimeLaneX(false);
        const yPos = ARENA.ePrincessY - 20 + Math.random() * 40;
        waves.push({ t: timeCursor, id: cardId, x: lane, y: yPos });
        budget -= cost;
      }
      const archId = levelData.archetype?.id || levelData.archetypeKey || 'swarm';
      timeCursor -= archId === 'swarm' ? Math.random() * 6 + 4 : Math.random() * 10 + 8;
    }
    return waves.sort((a, b) => b.t - a.t);
  };

  window.renderClan = function () {
    const list = document.getElementById('clan-list');
    if (!list) return;
    const { cur, world } = syncCampaignFromSave();
    const clanTitle = document.querySelector('#screen-clan h1');
    if (clanTitle) clanTitle.innerText = `${world.name.split(' ')[0]} Legion`;
    const clanSub = document.querySelector('#screen-clan p');
    if (clanSub) clanSub.innerText = `Campaign ${cur} | Score: ${(45210 + cur * 120).toLocaleString()} TROPHY`;
    const members = [
      { name: `${world.name} Vanguard`, trophies: 4100 + cur * 4, role: 'Guild Master' },
      { name: 'You', trophies: 2800 + cur * 6, role: 'Commander' },
      { name: 'Ember Strike Captain', trophies: 3600 + cur * 2, role: 'Officer' },
      { name: 'Frost Warden', trophies: 3200 + cur * 2, role: 'Officer' },
      { name: 'Void Scout', trophies: 2400 + cur, role: 'Member' },
    ];
    list.innerHTML = members
      .map(
        (m, i) => `
      <div class="clan-member ${m.name === 'You' ? 'bg-blue-600/50 border-blue-400' : ''}">
        <div class="flex items-center gap-3">
          <div class="w-8 h-8 bg-slate-800 rounded flex justify-center items-center font-bold text-white title-font">${i + 1}</div>
          <div>
            <div class="text-white font-bold">${m.name}</div>
            <div class="text-xs text-blue-300">${m.role}</div>
          </div>
        </div>
        <div class="text-yellow-400 font-bold flex items-center gap-1">${m.trophies} TROPHY</div>
      </div>`,
      )
      .join('');
  };

  // --- Victory + unlock ---
  const _endBattle = window.endBattle;
  window.endBattle = function (win) {
    const starsBefore = Number(playerState.stars || 0);
    _endBattle(win);
    if (win && currentLevelData) {
      const vt = document.getElementById('vic-title');
      if (vt) {
        vt.innerHTML = currentLevelData.isWorldBoss
          ? 'WORLD<br>BOSS FALLEN!'
          : currentLevelData.isMiniBoss
            ? 'MINI BOSS<br>DEFEATED!'
            : `${(currentLevelData.worldName || 'Sector').split(' ')[0]}<br>CLEARED!`;
        vt.style.color = '#fbbf24';
      }
      const lid = String(currentLevelData.levelNum);
      const optionalDone = achievedOptionalStars(true);
      const totalStarsForLevel = 1 + optionalDone;
      const prevBest = Number(campaignState.starsByLevel?.[lid] || 0);
      if (!campaignState.starsByLevel || typeof campaignState.starsByLevel !== 'object') campaignState.starsByLevel = {};
      campaignState.starsByLevel[lid] = Math.max(prevBest, totalStarsForLevel);
      const baseAwarded = Math.max(0, Number(playerState.stars || 0) - starsBefore);
      const desiredIncrease = Math.max(0, totalStarsForLevel - prevBest);
      const extraStars = Math.max(0, desiredIncrease - baseAwarded);
      if (extraStars > 0) playerState.stars += extraStars;
      const totalStarsAwarded = baseAwarded + extraStars;
      const vicStars = document.getElementById('vic-stars');
      if (vicStars) vicStars.innerText = `+${Math.max(0, totalStarsAwarded)}`;

      const optionalGoals = Array.isArray(BATTLE_META.optionalStars) ? BATTLE_META.optionalStars : [];
      const detailLines = optionalGoals.map((goal) => {
        const ok = getGoalStatus(goal, true) === 'done';
        return `${ok ? '[STAR]' : '[ ]'} ${goal.label}`;
      });
      let detail = document.getElementById('vic-star-detail');
      if (!detail) {
        detail = document.createElement('div');
        detail.id = 'vic-star-detail';
        detail.style.marginTop = '10px';
        detail.style.fontSize = '11px';
        detail.style.fontWeight = '700';
        detail.style.letterSpacing = '0.02em';
        detail.style.color = '#e2e8f0';
        detail.style.textAlign = 'center';
        detail.style.maxWidth = '460px';
        detail.style.lineHeight = '1.4';
        const rewardsBox = document.querySelector('#modal-level-complete .victory-rewards');
        rewardsBox?.parentElement?.insertBefore(detail, rewardsBox.nextSibling);
      }
      if (detail) detail.innerHTML = detailLines.join('<br>');

      if (BATTLE_META.bonusGold > 0) {
        playerState.gold += BATTLE_META.bonusGold;
        const vicGold = document.getElementById('vic-gold');
        if (vicGold) {
          const n = Number(String(vicGold.innerText || '').replace(/[^\d.-]/g, '')) || 0;
          vicGold.innerText = `+${Math.max(0, Math.floor(n + BATTLE_META.bonusGold))}`;
        }
      }

      if (!campaignState.completedLevels.includes(lid)) campaignState.completedLevels.push(lid);
      if (currentLevelData.levelNum === playerState.puzzleLevel) {
        playerState.puzzleLevel++;
        // `puzzleLevel` is the NEXT level to play; cards should unlock up to the COMPLETED level.
        getUnlockedCardsUpTo(playerState.puzzleLevel - 1).forEach((id) => {
          if (playerState.collection[id]?.locked) unlockCard(id);
        });
        if (currentLevelData.cardUnlockId && playerState.collection[currentLevelData.cardUnlockId]?.locked) unlockCard(currentLevelData.cardUnlockId);
      }
      resetBattleMetaSession();
      saveGame();
    } else {
      const vicStars = document.getElementById('vic-stars');
      if (vicStars) vicStars.innerText = '+0';
      const detail = document.getElementById('vic-star-detail');
      if (detail) detail.innerHTML = '';
      resetBattleMetaSession();
    }
  };

  const _closeVictoryModal = window.closeVictoryModal;
  window.closeVictoryModal = function () {
    _closeVictoryModal();
    restoreDebugDeckOverride();
    resetBattleMetaSession();
    const detail = document.getElementById('vic-star-detail');
    if (detail) detail.innerHTML = '';
    const panel = document.getElementById('giant-debug-panel');
    if (panel) panel.style.display = 'none';
    if (window.NexusUnitCore?.registerRoleStubs) NexusUnitCore.registerRoleStubs();
    if (typeof initCardIcons === 'function') initCardIcons();
    renderCardsScreen();
    saveGame();
  };

  // --- Cards screen: render ONLY Nexus 125 cards (locked + preview) ---
  window.renderCardsScreen = function () {
    const deckGrid = document.getElementById('ui-deck-grid');
    const collectionGrid = document.getElementById('ui-collection-grid');
    if (!deckGrid || !collectionGrid) return;

    deckGrid.innerHTML = '';
    collectionGrid.innerHTML = '';

    let totalCost = 0;
    playerState.deck.forEach((id, idx) => {
      deckGrid.innerHTML += generateCardHTML(id, 'deck', idx);
      totalCost += CARDS_DB[id]?.cost || 0;
    });

    const avg = document.getElementById('ui-avg-elixir');
    if (avg) avg.innerText = (totalCost / 8).toFixed(1);

    const unlockedCount = (nexusCards || []).filter((c) => playerState.collection[c.id] && !playerState.collection[c.id].locked).length;
    const countEl = document.getElementById('ui-collection-count');
    if (countEl) countEl.innerText = `Found: ${unlockedCount}/${(nexusCardIds || []).length}`;

    // Deck swap title / highlight
    if (swapModeCard) {
      const t = document.getElementById('deck-title-text');
      if (t) {
        t.innerText = 'Select Card to Replace';
        t.style.color = '#65db4c';
      }
      for (let i = 0; i < 8; i++) {
        const el = document.getElementById(`deck-slot-${i}`);
        if (el) el.classList.add('swap-highlight');
      }
    } else {
      const t = document.getElementById('deck-title-text');
      if (t) {
        t.innerText = 'Battle Deck';
        t.style.color = 'white';
      }
    }

    // Collection tiles
    (nexusCardIds || []).forEach((id) => {
      collectionGrid.innerHTML += generateCardHTML(id, 'collection');
    });

    // Locked visuals + NEW overlay
    collectionGrid.querySelectorAll('.cr-card-new').forEach((el) => {
      const onclick = el.getAttribute('onclick') || '';
      const m = onclick.match(/openUpgradeModal\('([^']+)'\)/);
      if (!m) return;
      const cardId = m[1];
      const st = playerState.collection[cardId];
      if (!st) return;
      if (st.locked) {
        el.style.filter = 'grayscale(1) brightness(0.45)';
        el.style.opacity = '0.62';
      }
      if (st.isNew) {
        const badge = document.createElement('div');
        badge.innerText = 'NEW';
        badge.style.position = 'absolute';
        badge.style.top = '8px';
        badge.style.right = '8px';
        badge.style.fontSize = '10px';
        badge.style.fontWeight = '900';
        badge.style.padding = '2px 6px';
        badge.style.borderRadius = '999px';
        badge.style.background = '#ff5c7a';
        badge.style.color = '#fff';
        badge.style.boxShadow = '0 0 18px rgba(255,92,122,0.6)';
        el.appendChild(badge);
        delete st.isNew;
      }
    });
  };

  // --- Chests: reward ONLY unlocked Nexus cards ---
  const _openChestReward = window.openChestReward;
  window.openChestReward = function (index) {
    const chest = playerState.chests[index];
    if (!chest) return;

    let goldGained = chest.type === 'gold' ? 300 : 100;
    let cardAmt = chest.type === 'gold' ? 20 : 5;

    const unlocked = (nexusCards || []).filter((c) => playerState.collection[c.id] && !playerState.collection[c.id].locked);
    const pool = unlocked.length
      ? (chest.type === 'gold' ? unlocked : unlocked.filter((c) => c.rarity === 'common' || c.rarity === 'rare'))
      : (nexusCards || []).slice(0, 8);

    const pick = (arr) => arr[Math.floor(Math.random() * Math.max(1, arr.length))];
    const picked = pool.length ? pick(pool) : (nexusCards || [])[0];
    const cardId = picked?.id;
    if (!cardId) return;

    playerState.gold += goldGained;
    if (!playerState.collection[cardId]) playerState.collection[cardId] = { level: 1, cards: 0, req: 2, locked: false };
    playerState.collection[cardId].cards += cardAmt;

    playerState.chests[index] = null; // Consume chest
    updateTopBar();
    renderChestSlots();

    document.getElementById('chest-open-icon').innerText = chest.icon;
    document.getElementById('chest-open-gold').innerText = `+${goldGained}`;
    document.getElementById('chest-open-cards').innerHTML = `
      <div class="flex flex-col items-center">
        <img src="${CARDS_DB[cardId].imgSrc}" class="w-16 h-16 object-contain filter drop-shadow">
        <div class="title-font text-white text-sm">+${cardAmt}</div>
      </div>
    `;
    document.getElementById('modal-chest-open').classList.add('active');
    saveGame();
  };

  // Fix hero canvas bug
  window.renderHeroCanvas = function (cardId) {
    const hCanv = document.getElementById('modal-hero-canvas');
    hCanv.width = 400;
    hCanv.height = 400;
    const hCtx = hCanv.getContext('2d');
    const data = CARDS_DB[cardId];
    if (!data) return;
    const heroEntity = {
      data,
      state: 'attack',
      atkTimer: (data.hitSpeed || 1) * 0.3,
      lastAngle: Math.PI / 2,
      speed: data.speed,
      speedMult: 1,
      isEnemy: false,
      hp: 100,
      maxHp: 100,
    };
    hCtx.clearRect(0, 0, hCanv.width, hCanv.height);
    const role = data.nexusRole || 'melee';
    const s =
      role === 'tank' || role === 'boss-killer'
        ? 1.55
        : role === 'siege'
          ? 1.35
          : role === 'flying'
            ? 0.95
            : role === 'crowd-control'
              ? 0.8
              : 1.1;
    scaleX = scaleY = s * 2.5;
    if (data.type === 'spell') {
      const cx = 200,
        cy = 200;
      const rad = hCtx.createRadialGradient(cx - 20, cy - 20, 0, cx, cy, 100);
      const isZap = data.id === 'zap';
      rad.addColorStop(0, '#fff');
      rad.addColorStop(0.2, isZap ? '#60a5fa' : '#fde047');
      rad.addColorStop(0.5, isZap ? '#2563eb' : '#f97316');
      rad.addColorStop(1, isZap ? '#1e3a8a' : '#ef4444');
      hCtx.fillStyle = rad;
      hCtx.beginPath();
      hCtx.arc(cx, cy, 80, 0, Math.PI * 2);
      hCtx.fill();
    } else {
      hCtx.save();
      drawAdvancedCharacter(hCtx, heroEntity, 200 / scaleX, 250 / scaleY, 14, performance.now());
      hCtx.restore();
    }
    scaleX = scaleY = 1;
  };

  window.openUpgradeModal = function (cardId) {
    if (playerState.collection[cardId]?.locked) {
      const entry = unlockSchedule.find((u) => u.cardId === cardId);
      showMsg(entry ? `Unlock at Level ${entry.globalLevel}` : 'Complete campaign levels to unlock!');
      return;
    }
    const data = CARDS_DB[cardId];
    const nx = nexusCards.find((c) => c.id === cardId);
    const state = playerState.collection[cardId];
    const lvl = state ? state.level : 1;
    document.getElementById('info-name').innerText = data.name;
    document.getElementById('info-level').innerText = `Level ${lvl}`;
    const displayRarity = data.nexusDisplayRarity || nx?.rarity || data.rarity;
    applyRarityBadge(document.getElementById('info-rarity'), displayRarity);
    const roleLabel = (data.nexusRole || nx?.role || 'troop').replace(/-/g, ' ');
    const elementLabel = (data.nexusElement || nx?.element || '').toUpperCase();
    document.getElementById('info-type').innerText = elementLabel ? `${roleLabel} - ${elementLabel}` : roleLabel;
    const hpEl = document.getElementById('info-hp');
    const dmgEl = document.getElementById('info-dmg');
    const dpsEl = document.getElementById('info-dps');
    if (hpEl) hpEl.innerText = String(data.hp ?? '--');
    if (dmgEl) dmgEl.innerText = String(data.damage ?? '--');
    if (dpsEl) dpsEl.innerText = String(data.nexusDps ?? nx?.baseStats?.dps ?? '--');
    const abName = document.getElementById('info-ability-name');
    const abDesc = document.getElementById('info-ability-desc');
    const loreEl = document.getElementById('info-lore');
    const evoEl = document.getElementById('info-evolution');
    if (abName) abName.innerText = data.nexusSpecial || nx?.specialAbility?.name || '--';
    if (abDesc) abDesc.innerText = data.nexusSpecialDesc || nx?.specialAbility?.description || '';
    if (loreEl) loreEl.innerText = data.nexusLore || nx?.lore || '';
    if (evoEl) {
      const evo = data.nexusEvolution || nx?.evolution?.displayName;
      evoEl.innerText = evo ? `Evolution: ${evo}` : '';
    }
    document.getElementById('info-elixir').innerText = data.cost;
    document.getElementById('info-thumb-img').src = data.imgSrc;
    const isElite = state && state.elite;
    const cardsHave = state ? state.cards : 0;
    const cardsReq = state ? state.req : 1;
    document.getElementById('info-thumb-text').innerText = isElite ? 'Elite' : `${cardsHave}/${cardsReq}`;
    document.getElementById('info-thumb-fill').style.width = isElite ? '100%' : `${Math.min(100, (cardsHave / cardsReq) * 100)}%`;
    let actionHtml = '';
    if (!playerState.deck.includes(cardId) && state) {
      actionHtml += `<button class="btn-blue btn-upgrade-main" onclick="initiateSwap('${cardId}')"><span class="btn-upg-text">USE</span></button>`;
    }
    actionHtml += `<button class="btn-green btn-upgrade-main" ${!state || cardsHave < cardsReq ? 'disabled' : ''} onclick="upgradeNexusCard('${cardId}')"><span class="btn-upg-text">UPGRADE</span><span class="btn-upg-cost"><span class="text-xl">&#9679;</span><span>${lvl * 250}</span></span></button>`;
    document.getElementById('modal-footer-actions').innerHTML = actionHtml;
    document.getElementById('modal-card-info').classList.add('active');
    startLivePreview(cardId, lvl);
    renderHeroCanvas(cardId);
  };

  window.upgradeNexusCard = function (cardId) {
    const state = playerState.collection[cardId];
    const cost = state.level * 250;
    if (!state || state.cards < state.req || playerState.gold < cost) {
      showMsg('Cannot upgrade!');
      return;
    }
    playerState.gold -= cost;
    state.cards -= state.req;
    state.level++;
    state.req = Math.ceil(state.req * 1.15);
    updateTopBar();
    openUpgradeModal(cardId);
    saveGame();
  };

  window.buyChest = function (type, cost) {
    if (playerState.gems < cost) {
      showMsg('Not enough Gems!');
      return;
    }
    playerState.gems -= cost;
    updateTopBar();

    const unlocked = (nexusCards || []).filter((c) => playerState.collection[c.id] && !playerState.collection[c.id].locked);
    const pool =
      type === 'magical'
        ? unlocked.filter((c) => ['epic', 'legendary', 'mythic', 'ancient', 'divine'].includes(c.rarity))
        : unlocked.filter((c) => c.rarity === 'common' || c.rarity === 'rare');
    const list = pool.length ? pool : unlocked.length ? unlocked : nexusCards.slice(0, 8);
    const pick = list[Math.floor(Math.random() * list.length)];
    const cardId = pick.id;
    const goldGained = type === 'magical' ? 1500 : 500;
    const cardAmt = type === 'magical' ? 15 : 5;

    playerState.gold += goldGained;
    if (!playerState.collection[cardId]) playerState.collection[cardId] = { level: 1, cards: 0, req: 4, locked: false };
    playerState.collection[cardId].cards += cardAmt;
    playerState.collection[cardId].isNew = true;
    saveGame();

    document.getElementById('chest-open-icon').innerText = type === 'magical' ? 'MAGIC' : 'CHEST';
    document.getElementById('chest-open-title').innerText = type === 'magical' ? 'Magical Cache' : 'Supply Cache';
    document.getElementById('chest-open-gold').innerText = `+${goldGained}`;
    document.getElementById('chest-open-cards').innerHTML = `
      <div class="flex flex-col items-center">
        <img src="${CARDS_DB[cardId].imgSrc}" class="w-16 h-16 object-contain filter drop-shadow">
        <div class="title-font text-white text-sm">+${cardAmt} ${CARDS_DB[cardId].name}</div>
      </div>
    `;
    document.getElementById('modal-chest-open').classList.add('active');
    renderCardsScreen();
  };

  window.onload = async function () {
    const bar = document.getElementById('nexus-loader-bar');
    if (bar) bar.style.width = '55%';
    await loadNexusData();
    if (bar) bar.style.width = '85%';
    if (window.NexusUnitCore?.registerRoleStubs) NexusUnitCore.registerRoleStubs();
    getUnlockedCardsUpTo(playerState.puzzleLevel - 1).forEach((id) => {
      if (playerState.collection[id]) playerState.collection[id].locked = false;
    });
    updateHomeUI();
    applyWorldHomeTheme(NexusCampaign.WORLDS[campaignState.selectedWorldIndex || 0]);

    // Refresh shop after unlock sync.
    const unlockedNow = (nexusCards || []).filter((c) => playerState.collection[c.id] && !playerState.collection[c.id].locked).map((c) => c.id);
    const starters = (unlockSchedule || []).filter((u) => u.trigger === 'starter').map((u) => u.cardId);
    const pick = (arr) => arr[Math.floor(Math.random() * Math.max(1, arr.length))];
    const costForRarity = (r) => (r === 'common' ? 250 : r === 'rare' ? 600 : r === 'epic' ? 1200 : r === 'legendary' ? 2000 : 3200);
    playerState.shop = Array.from({ length: 3 }, (_, i) => {
      const cardId = unlockedNow.length ? pick(unlockedNow) : starters[i] || 'card_001';
      const rarity = (nexusCards || []).find((c) => c.id === cardId)?.rarity || 'common';
      return { id: cardId, count: 5 + i, cost: costForRarity(rarity) + i * 150, bought: false };
    });

    document.title = 'Nexus Siege - PvE Campaign';
    const battleNav = document.querySelector('.nav-item.active span');
    if (battleNav) battleNav.innerText = 'Battle';
    hideLoader();
    if (window.warmCardIconsSoon) window.warmCardIconsSoon();
    saveGame();
  };

  window.NexusBridge = { saveGame, unlockCard, campaignState, nexusCards };
})();
