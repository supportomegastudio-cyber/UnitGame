/** Nexus Siege - curated procedural campaign (vanilla JS, production) */
window.NexusCampaign = (function () {
  const LEVELS_PER_WORLD = 50;
  const TOTAL_WORLDS = 10;

  const WORLDS = [
    {
      id: 'greenhaven_forest',
      name: 'Greenhaven Forest',
      order: 0,
      levelsPerWorld: LEVELS_PER_WORLD,
      palette: ['#2d6a4f', '#52b788'],
      hazardPool: ['poison_fog', 'falling_rocks'],
      familyBias: ['tutorial_discovery', 'basic_strategy', 'rush_defense'],
      arenaBias: ['single_lane', 'double_lane'],
      miniBossEvery: 10,
      worldBossLevel: 50,
    },
    {
      id: 'ember_volcano',
      name: 'Ember Volcano',
      order: 1,
      levelsPerWorld: LEVELS_PER_WORLD,
      palette: ['#9d0208', '#e85d04'],
      hazardPool: ['lava_eruption', 'meteor_strike'],
      familyBias: ['tank_pressure', 'siege_break', 'hazard_mastery'],
      arenaBias: ['double_lane', 'fortress_layout'],
      miniBossEvery: 10,
      worldBossLevel: 50,
    },
    {
      id: 'frostfang_kingdom',
      name: 'Frostfang Kingdom',
      order: 2,
      levelsPerWorld: LEVELS_PER_WORLD,
      palette: ['#0077b6', '#caf0f8'],
      hazardPool: ['freezing_wind', 'falling_rocks'],
      familyBias: ['survival', 'air_assault', 'resource_pressure'],
      arenaBias: ['triple_lane', 'maze_paths'],
      miniBossEvery: 10,
      worldBossLevel: 50,
    },
    {
      id: 'sandspire_desert',
      name: 'Sandspire Desert',
      order: 3,
      levelsPerWorld: LEVELS_PER_WORLD,
      palette: ['#bc6c25', '#dda15e'],
      hazardPool: ['wind_push', 'falling_rocks'],
      familyBias: ['split_lane', 'escort_mission', 'control_zone'],
      arenaBias: ['split_bridge', 'maze_paths'],
      miniBossEvery: 10,
      worldBossLevel: 50,
    },
    {
      id: 'stormpeak_mountains',
      name: 'Stormpeak Mountains',
      order: 4,
      levelsPerWorld: LEVELS_PER_WORLD,
      palette: ['#4361ee', '#4cc9f0'],
      hazardPool: ['lightning_storm', 'freezing_wind'],
      familyBias: ['air_assault', 'timed_escape', 'hazard_mastery'],
      arenaBias: ['floating_islands', 'moving_platforms'],
      miniBossEvery: 10,
      worldBossLevel: 50,
    },
    {
      id: 'shadow_realm',
      name: 'Shadow Realm',
      order: 5,
      levelsPerWorld: LEVELS_PER_WORLD,
      palette: ['#10002b', '#e0aaff'],
      hazardPool: ['darkness_zone', 'corruption_spread'],
      familyBias: ['puzzle_trial', 'elite_assault', 'control_zone'],
      arenaBias: ['maze_paths', 'collapsing_paths'],
      miniBossEvery: 10,
      worldBossLevel: 50,
    },
    {
      id: 'crystal_sanctum',
      name: 'Crystal Sanctum',
      order: 6,
      levelsPerWorld: LEVELS_PER_WORLD,
      palette: ['#7b2cbf', '#c77dff'],
      hazardPool: ['laser_grid', 'gravity_shift'],
      familyBias: ['resource_pressure', 'multi_objective', 'boss_raid'],
      arenaBias: ['fortress_layout', 'survival_circle'],
      miniBossEvery: 10,
      worldBossLevel: 50,
    },
    {
      id: 'sky_citadel',
      name: 'Sky Citadel',
      order: 7,
      levelsPerWorld: LEVELS_PER_WORLD,
      palette: ['#ffd60a', '#003566'],
      hazardPool: ['gravity_shift', 'lightning_storm'],
      familyBias: ['air_assault', 'escort_mission', 'split_lane'],
      arenaBias: ['floating_islands', 'moving_platforms'],
      miniBossEvery: 10,
      worldBossLevel: 50,
    },
    {
      id: 'mech_dominion',
      name: 'Mech Dominion',
      order: 8,
      levelsPerWorld: LEVELS_PER_WORLD,
      palette: ['#212529', '#00f5d4'],
      hazardPool: ['laser_grid', 'meteor_strike'],
      familyBias: ['siege_break', 'tank_pressure', 'hazard_mastery'],
      arenaBias: ['triple_lane', 'fortress_layout'],
      miniBossEvery: 10,
      worldBossLevel: 50,
    },
    {
      id: 'void_dimension',
      name: 'Void Dimension',
      order: 9,
      levelsPerWorld: LEVELS_PER_WORLD,
      palette: ['#0d0221', '#e76f51'],
      hazardPool: ['corruption_spread', 'gravity_shift'],
      familyBias: ['boss_raid', 'chaos_mode', 'endless_survival'],
      arenaBias: ['collapsing_paths', 'boss_arena'],
      miniBossEvery: 10,
      worldBossLevel: 50,
    },
  ];

  const FAMILIES = {
    tutorial_discovery: { name: 'Tutorial Discovery', objectives: ['destroy_core'], pacing: ['easy'] },
    basic_strategy: { name: 'Basic Strategy', objectives: ['destroy_core', 'survive_waves'], pacing: ['easy', 'medium'] },
    rush_defense: { name: 'Rush Defense', objectives: ['survive_waves', 'defend_crystal'], pacing: ['medium', 'hard'] },
    tank_pressure: { name: 'Tank Pressure', objectives: ['destroy_core'], pacing: ['medium', 'hard', 'challenge'] },
    split_lane: { name: 'Split Lane', objectives: ['capture_zones', 'destroy_core'], pacing: ['challenge', 'chaos'] },
    air_assault: { name: 'Air Assault', objectives: ['survive_waves', 'destroy_core'], pacing: ['medium', 'hard'] },
    escort_mission: { name: 'Escort Mission', objectives: ['escort_objective'], pacing: ['medium', 'challenge'] },
    survival: { name: 'Survival', objectives: ['survive_waves'], pacing: ['easy', 'reward', 'challenge'] },
    siege_break: { name: 'Siege Break', objectives: ['defend_crystal', 'destroy_core'], pacing: ['hard', 'challenge'] },
    hazard_mastery: { name: 'Hazard Mastery', objectives: ['survive_waves'], pacing: ['hard', 'chaos'] },
    boss_raid: { name: 'Boss Raid', objectives: ['defeat_boss'], pacing: ['boss', 'challenge'] },
    elite_assault: { name: 'Elite Assault', objectives: ['destroy_core', 'survive_waves'], pacing: ['challenge', 'hard'] },
    resource_pressure: { name: 'Resource Pressure', objectives: ['survive_waves', 'defend_crystal'], pacing: ['reward', 'challenge'] },
    timed_escape: { name: 'Timed Escape', objectives: ['survive_waves'], pacing: ['challenge', 'chaos'] },
    control_zone: { name: 'Control Zone', objectives: ['capture_zones'], pacing: ['medium', 'hard', 'challenge'] },
    multi_objective: { name: 'Multi Objective', objectives: ['capture_zones', 'defend_crystal', 'destroy_core'], pacing: ['challenge', 'chaos'] },
    chaos_mode: { name: 'Chaos Mode', objectives: ['destroy_core', 'survive_waves'], pacing: ['chaos'] },
    puzzle_trial: { name: 'Puzzle Trial', objectives: ['defend_crystal'], pacing: ['challenge'] },
    endless_survival: { name: 'Endless Survival', objectives: ['survive_waves'], pacing: ['chaos', 'boss'] },
  };

  const PACING_CYCLE = ['easy', 'easy', 'medium', 'reward', 'hard', 'easy', 'challenge', 'reward', 'boss', 'relax', 'chaos'];

  const HAZARD_TO_MOD = {
    meteor_strike: { id: 'meteors', name: 'Meteor Rain', desc: 'Fireballs can strike both armies.', icon: 'MET' },
    lava_eruption: { id: 'meteors', name: 'Lava Surge', desc: 'Hot zones erupt near lane centers.', icon: 'LAV' },
    lightning_storm: { id: 'meteors', name: 'Lightning Storm', desc: 'Random bolts punish clumping.', icon: 'LGT' },
    poison_fog: { id: 'none', name: 'Poison Fog', desc: 'Backline pressure rises over time.', icon: 'PSN' },
    corruption_spread: { id: 'haste', name: 'Corruption Spread', desc: 'Void energy accelerates units.', icon: 'COR' },
    gravity_shift: { id: 'mana_surge', name: 'Gravity Shift', desc: 'Elixir flow increases for both sides.', icon: 'GRV' },
    freezing_wind: { id: 'none', name: 'Freezing Wind', desc: 'Slow push battles with spacing value.', icon: 'ICE' },
    falling_rocks: { id: 'meteors', name: 'Rockfall', desc: 'Boulders crash into active lanes.', icon: 'RCK' },
    laser_grid: { id: 'meteors', name: 'Laser Grid', desc: 'Sweeps force fast repositioning.', icon: 'LSR' },
    darkness_zone: { id: 'none', name: 'Darkness Zone', desc: 'Flanks become harder to read.', icon: 'DRK' },
    wind_push: { id: 'haste', name: 'Wind Push', desc: 'Troops surge and collide earlier.', icon: 'WND' },
  };

  const ARCHETYPE_MAP = {
    tutorial_discovery: { id: 'swarm', icon: 'SWM' },
    basic_strategy: { id: 'swarm', icon: 'SWM' },
    rush_defense: { id: 'swarm', icon: 'RSH' },
    tank_pressure: { id: 'heavy', icon: 'TNK' },
    split_lane: { id: 'spell', icon: 'SPL' },
    air_assault: { id: 'swarm', icon: 'AIR' },
    escort_mission: { id: 'heavy', icon: 'ESC' },
    survival: { id: 'swarm', icon: 'SVV' },
    siege_break: { id: 'heavy', icon: 'SGE' },
    hazard_mastery: { id: 'spell', icon: 'HZD' },
    boss_raid: { id: 'heavy', icon: 'BOS' },
    elite_assault: { id: 'heavy', icon: 'ELT' },
    resource_pressure: { id: 'swarm', icon: 'RSC' },
    timed_escape: { id: 'spell', icon: 'TME' },
    control_zone: { id: 'spell', icon: 'CTL' },
    multi_objective: { id: 'spell', icon: 'MUL' },
    chaos_mode: { id: 'spell', icon: 'CHS' },
    puzzle_trial: { id: 'spell', icon: 'PZL' },
    endless_survival: { id: 'heavy', icon: 'END' },
  };

  const THEME_ARENA = [
    { name: 'Verdant Arena', bg1: '#89c82e', bg2: '#9cd638', path1: '#dfb572', path2: '#d0a25c', water1: '#06b6d4', water2: '#0891b2', bridge: '#b47b44' },
    { name: 'Sandstone Pit', bg1: '#d2b48c', bg2: '#e5c398', path1: '#a68a64', path2: '#8b7355', water1: '#84cc16', water2: '#65a30d', bridge: '#78350f' },
    { name: 'Glacier Peak', bg1: '#e0f2fe', bg2: '#f0f9ff', path1: '#cbd5e1', path2: '#94a3b8', water1: '#bae6fd', water2: '#7dd3fc', bridge: '#64748b' },
    { name: 'Iron Bastion', bg1: '#3f3f46', bg2: '#52525b', path1: '#27272a', path2: '#18181b', water1: '#f97316', water2: '#dc2626', bridge: '#1c1917' },
  ];

  const OBJECTIVE_COPY = {
    destroy_core: 'Destroy enemy core towers.',
    survive_waves: 'Survive all incoming waves.',
    defend_crystal: 'Protect your side towers.',
    escort_objective: 'Escort your push through pressure.',
    defeat_boss: 'Defeat the boss core.',
    capture_zones: 'Control lane pressure zones.',
  };

  const SPECIAL_EVENTS = [
    { id: 'reinforcement_event', name: 'Reinforcements', desc: 'Friendly backup joins mid-battle.', effect: 'reinforcement' },
    { id: 'elite_invasion', name: 'Elite Invasion', desc: 'Enemy elite squad storms the lane.', effect: 'elite_invasion' },
    { id: 'arena_mutation', name: 'Arena Mutation', desc: 'Arena rules mutate for a short burst.', effect: 'arena_mutation' },
    { id: 'golden_enemy', name: 'Golden Enemy', desc: 'A boosted enemy appears with bonus rewards.', effect: 'golden_enemy' },
    { id: 'corruption_storm', name: 'Corruption Storm', desc: 'Meteor strikes intensify briefly.', effect: 'corruption_storm' },
    { id: 'treasure_encounter', name: 'Treasure Encounter', desc: 'Bonus loot appears if you hold out.', effect: 'treasure_encounter' },
    { id: 'surprise_boss', name: 'Surprise Boss', desc: 'A miniboss crashes the battle.', effect: 'surprise_boss' },
  ];

  function rng(seed) {
    let s = seed >>> 0;
    return () => {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 0xffffffff;
    };
  }

  function hashSeed(i) {
    return ((i + 1) * 2654435761) >>> 0;
  }

  function resolveWorld(globalIndex) {
    let rem = globalIndex;
    for (let i = 0; i < WORLDS.length; i += 1) {
      const w = WORLDS[i];
      if (rem <= w.levelsPerWorld) return { world: w, worldLevel: rem };
      rem -= w.levelsPerWorld;
    }
    const last = WORLDS[WORLDS.length - 1];
    return { world: last, worldLevel: (rem % last.levelsPerWorld) || last.levelsPerWorld };
  }

  function getPacingBeat(globalIndex, worldLevel, world) {
    let beat = PACING_CYCLE[(globalIndex - 1) % PACING_CYCLE.length];
    if (worldLevel === world.worldBossLevel) beat = 'boss';
    else if (worldLevel > 0 && worldLevel % world.miniBossEvery === 0) beat = 'challenge';
    if (worldLevel <= 2) beat = 'easy';
    return beat;
  }

  function pick(r, arr) {
    return arr[Math.floor(r() * arr.length)];
  }

  function pickWeighted(r, items) {
    const total = items.reduce((s, x) => s + x.w, 0);
    let roll = r() * total;
    for (let i = 0; i < items.length; i += 1) {
      roll -= items[i].w;
      if (roll <= 0) return items[i].id;
    }
    return items[items.length - 1].id;
  }

  function scoreCandidate(id, recent, base) {
    const idx = recent.indexOf(id);
    if (idx === -1) return base;
    return Math.max(0.05, base * (1 - 0.2 * (2 - idx / 8)));
  }

  function objectiveForFamily(familyId, isBoss) {
    if (isBoss) return { id: 'defeat_boss', label: OBJECTIVE_COPY.defeat_boss };
    const family = FAMILIES[familyId];
    const key = (family?.objectives || ['destroy_core'])[0];
    return { id: key, label: OBJECTIVE_COPY[key] || OBJECTIVE_COPY.destroy_core };
  }

  function buildOptionalStars(levelData, r) {
    const stars = [];
    const bossish = levelData.isBoss;
    const totalTime = levelData.time || 180;
    if (bossish) {
      stars.push({ id: 'keep_all_towers_alive', label: 'Keep all towers alive.' });
      stars.push({ id: 'take_minimal_damage', maxDamage: 2300, label: 'Take under 2300 tower damage.' });
      stars.push({ id: 'finish_under_time', minRemaining: Math.max(24, Math.floor(totalTime * 0.22)), label: `Finish with ${Math.max(24, Math.floor(totalTime * 0.22))}s left.` });
      return stars;
    }
    const pool = [
      { id: 'keep_all_towers_alive', label: 'Keep all towers alive.' },
      { id: 'use_fewer_deployments', maxDeployments: Math.max(10, 18 - Math.floor(levelData.worldLevel / 10)), label: `Use at most ${Math.max(10, 18 - Math.floor(levelData.worldLevel / 10))} deployments.` },
      { id: 'finish_under_time', minRemaining: Math.max(20, Math.floor(totalTime * 0.2)), label: `Finish with ${Math.max(20, Math.floor(totalTime * 0.2))}s left.` },
      { id: 'take_minimal_damage', maxDamage: 3000, label: 'Take under 3000 tower damage.' },
      { id: 'spend_limited_elixir', maxElixirSpent: 45 + Math.floor(levelData.worldLevel / 2), label: `Spend at most ${45 + Math.floor(levelData.worldLevel / 2)} elixir.` },
    ];
    while (stars.length < 3) {
      const p = pick(r, pool);
      if (!stars.find((s) => s.id === p.id)) stars.push(p);
    }
    return stars;
  }

  function buildBossPhases(levelData) {
    if (!levelData.isBoss) return [];
    const base = [
      {
        id: 'phase_pressure',
        name: 'Pressure Phase',
        hpThreshold: 0.75,
        effect: 'reinforcement',
        desc: 'Enemy calls reinforcements.',
      },
      {
        id: 'phase_frenzy',
        name: 'Frenzy Phase',
        hpThreshold: 0.45,
        effect: 'arena_mutation',
        desc: 'Battle tempo accelerates.',
      },
      {
        id: 'phase_despair',
        name: 'Desperation Phase',
        hpThreshold: 0.2,
        effect: 'meteor_burst',
        desc: 'Final all-in push.',
      },
    ];
    if (levelData.isWorldBoss) return base;
    return base.slice(0, 2);
  }

  function buildSpecialEvent(levelData, r) {
    const beat = levelData.pacingBeat;
    let chance = 0.08;
    if (beat === 'surprise' || beat === 'chaos') chance = 0.42;
    else if (beat === 'challenge' || beat === 'boss') chance = 0.24;
    else if (beat === 'reward') chance = 0.32;
    if (levelData.worldLevel <= 3) chance = 0.0;
    if (r() > chance) return null;
    const event = pick(r, SPECIAL_EVENTS);
    return {
      ...event,
      triggerProgress: Math.max(0.25, Math.min(0.82, 0.35 + r() * 0.4)),
    };
  }

  function buildDuration(isBoss, pacingBeat) {
    if (isBoss) return 320;
    if (pacingBeat === 'challenge' || pacingBeat === 'chaos') return 210;
    return 180;
  }

  function arenaProfileIdForLevel(globalIndex) {
    const g = Math.max(1, Math.floor(Number(globalIndex) || 1));
    if (g <= 5) return 'arena1';
    if (g <= 10) return 'arena2';
    if (g <= 20) return 'arena3';
    if (g <= 50) return 'arena4';
    return g % 2 === 0 ? 'arena3' : 'arena4';
  }

  function arenaTypeForProfile(arenaProfileId, fallbackType) {
    switch (String(arenaProfileId || '').toLowerCase()) {
      case 'arena1':
      case 'arena2':
        return 'single_lane';
      case 'arena3':
      case 'arena4':
        return 'dual_lane';
      default:
        return fallbackType || 'dual_lane';
    }
  }

  function buildPerformanceBudget(globalIndex, isBoss) {
    const scale = Math.min(1, globalIndex / 500);
    return {
      maxActiveUnits: Math.round((isBoss ? 36 : 26) + 8 * scale),
      maxHazards: isBoss ? 3 : 2,
      maxMajorVfx: Math.round(8 + 4 * scale),
      maxSimultaneousBosses: 1,
    };
  }

  function generateLevel(globalIndex, campaignState) {
    const { world, worldLevel } = resolveWorld(globalIndex);
    const r = rng(hashSeed(globalIndex));
    const pacingBeat = getPacingBeat(globalIndex, worldLevel, world);
    const isWorldBoss = worldLevel === world.worldBossLevel;
    const isMiniBoss = !isWorldBoss && worldLevel > 0 && worldLevel % world.miniBossEvery === 0;

    const familyKeys = world.familyBias.filter((f) => FAMILIES[f]);
    const familyId = isWorldBoss
      ? 'boss_raid'
      : pickWeighted(
          r,
          familyKeys.map((id) => ({
            id,
            w: scoreCandidate(id, campaignState.recentFamilies || [], FAMILIES[id].pacing.includes(pacingBeat) ? 2 : 1),
          })),
        );
    const hazardId = pick(r, world.hazardPool);
    const baseMod = HAZARD_TO_MOD[hazardId] || { id: 'none', name: 'Standard Rules', desc: 'No special modifiers.', icon: 'STD' };
    const mod = { ...baseMod };
    if (pacingBeat === 'chaos' && mod.id === 'none') mod.id = 'haste';
    if (pacingBeat === 'reward') mod.id = 'mana_surge';

    const archKey = ARCHETYPE_MAP[familyId] || { id: 'swarm', icon: 'SWM' };
    const biasedArenaType = world.arenaBias && world.arenaBias.length ? pick(r, world.arenaBias) : 'single_lane';
    const arenaProfileId = arenaProfileIdForLevel(globalIndex);
    const arenaType = arenaTypeForProfile(arenaProfileId, biasedArenaType);
    const theme = { ...THEME_ARENA[world.order % THEME_ARENA.length], name: world.name };
    const time = buildDuration(isWorldBoss || isMiniBoss, pacingBeat);
    const diffMult = 1 + globalIndex * 0.011 + (isWorldBoss ? 1.1 : isMiniBoss ? 0.42 : 0);
    const unlockEntry = (campaignState.unlockSchedule || []).find((u) => u.globalLevel === globalIndex && u.trigger !== 'starter');

    const levelData = {
      globalIndex,
      worldId: world.id,
      worldLevel,
      worldName: world.name,
      chapterIndex: Math.min(5, Math.ceil(worldLevel / 10)),
      displayName: `Lv ${worldLevel} - ${FAMILIES[familyId]?.name || familyId}`,
      shortWorldName: world.name,
      pacingBeat,
      family: familyId,
      familyName: FAMILIES[familyId]?.name || familyId,
      arenaProfileId,
      arenaType,
      hazardId,
      isWorldBoss,
      isMiniBoss,
      isBoss: isWorldBoss || isMiniBoss,
      archetypeKey: archKey.id,
      modifier: mod,
      theme,
      levelNum: globalIndex,
      time,
      eKingMult: diffMult,
      obstacles: Array.from({ length: Math.min(4, Math.floor(globalIndex / 15) + 1) }, () => ({
        x: 100 + r() * 280,
        y: 250 + r() * 350,
      })),
      cardUnlockId: unlockEntry?.cardId || null,
      rewards: {
        gold: (pacingBeat === 'reward' ? 300 : 150) + globalIndex * 8,
        stars: 1,
      },
      narrativeHook: `${FAMILIES[familyId]?.name || 'Battle'} in ${world.name}.`,
      performanceBudget: buildPerformanceBudget(globalIndex, isWorldBoss || isMiniBoss),
    };

    const objective = objectiveForFamily(familyId, levelData.isBoss);
    levelData.objectiveType = objective.id;
    levelData.objectiveLabel = objective.label;
    levelData.optionalStars = buildOptionalStars(levelData, r);
    levelData.bossPhases = buildBossPhases(levelData);
    levelData.specialEvent = buildSpecialEvent(levelData, r);
    return levelData;
  }

  function buildUnlockSchedule(totalCards) {
    const schedule = [];
    const toCard = (n) => `card_${String(n).padStart(3, '0')}`;
    const add = (cardNum, globalLevel, trigger) => {
      const cardId = toCard(cardNum);
      if (cardNum > totalCards) return;
      if (schedule.some((s) => s.cardId === cardId)) return;
      schedule.push({ cardId, globalLevel, trigger });
    };

    // Starter deck (exact):
    // Knight, Archer, Goblin, Bomber, Barbarian, Musketeer, Skeleton, IceGolem
    const starterNums = [37, 2, 28, 18, 13, 47, 53, 32];
    const starterOrder = starterNums.map((n) => toCard(n));
    starterNums.forEach((num) => add(num, 0, 'starter'));

    // Curated first-50 progression:
    // Lv 1-10
    add(14, 2, 'level_clear'); // Bats
    add(34, 4, 'level_clear'); // IceSpirits
    add(29, 7, 'level_clear'); // GoblinArcher
    add(17, 10, 'mini_boss'); // BombTower
    // Lv 11-20
    add(10, 12, 'level_clear'); // BabyDragon
    add(25, 14, 'level_clear'); // FlyingMachine
    add(15, 16, 'level_clear'); // BattleRam
    add(33, 18, 'level_clear'); // HogRider
    add(57, 20, 'mini_boss'); // Valkyrie
    // Lv 21-30
    add(26, 22, 'level_clear'); // Giant
    add(42, 24, 'level_clear'); // MegaMinion
    add(58, 26, 'level_clear'); // Witch
    add(31, 28, 'level_clear'); // GoblinHut
    add(36, 30, 'mini_boss'); // InfernoTower
    // Lv 31-40
    add(21, 32, 'level_clear'); // ElectroWizard
    add(19, 34, 'level_clear'); // Bowler
    add(49, 36, 'level_clear'); // Prince
    add(20, 38, 'level_clear'); // DarkWitch
    add(43, 40, 'mini_boss'); // Miner
    // Lv 41-50
    add(59, 42, 'level_clear'); // Wizard
    add(11, 44, 'level_clear'); // Balloon
    add(45, 46, 'level_clear'); // MiniPekka
    add(52, 48, 'level_clear'); // RoyalGiant
    add(41, 50, 'world_boss'); // MegaKnight

    const delayedNums = new Set([
      48, // Pekka
      60, // Golem
      38, // LavaHound
      39, // LavaPups
      50, // Princess
      16, // BlackKnight
      54, // SkeletonBalloon
      51, // RageBarbarian
      46, // Movingcannon
      40, // MegaBomb
      30, // GoblinBlowdart
      23, // FireFirespirit
      24, // FirespiritHut
      9, // AxeMan
      56, // Tombstone
    ]);

    const used = new Set(schedule.map((s) => s.cardId));
    let cursor = 55;
    for (let n = 1; n <= totalCards; n += 1) {
      const cardId = toCard(n);
      if (used.has(cardId) || delayedNums.has(n)) continue;
      const worldLevel = ((cursor - 1) % LEVELS_PER_WORLD) + 1;
      const trigger = worldLevel === 50 ? 'world_boss' : worldLevel % 10 === 0 ? 'mini_boss' : 'level_clear';
      schedule.push({ cardId, globalLevel: cursor, trigger });
      used.add(cardId);
      cursor += 5;
    }

    cursor = Math.max(cursor, 125);
    delayedNums.forEach((n) => {
      const cardId = toCard(n);
      if (n > totalCards || used.has(cardId)) return;
      const worldLevel = ((cursor - 1) % LEVELS_PER_WORLD) + 1;
      const trigger = worldLevel === 50 ? 'world_boss' : worldLevel % 10 === 0 ? 'mini_boss' : 'milestone';
      schedule.push({ cardId, globalLevel: cursor, trigger });
      used.add(cardId);
      cursor += 8;
    });

    const starterOrderIdx = new Map(starterOrder.map((id, idx) => [id, idx]));
    schedule.sort((a, b) => {
      if (a.globalLevel !== b.globalLevel) return a.globalLevel - b.globalLevel;
      if (a.globalLevel === 0) return (starterOrderIdx.get(a.cardId) ?? 999) - (starterOrderIdx.get(b.cardId) ?? 999);
      return a.cardId.localeCompare(b.cardId);
    });
    return schedule;
  }

  return {
    WORLDS,
    FAMILIES,
    SPECIAL_EVENTS,
    generateLevel,
    buildUnlockSchedule,
    resolveWorld,
    LEVELS_PER_WORLD,
    TOTAL_LEVELS: WORLDS.reduce((s, w) => s + w.levelsPerWorld, 0),
  };
})();
