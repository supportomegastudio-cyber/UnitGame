/**
 * Generates 125 production-ready cards from your roster.
 * Output:
 * - `src/data/*.json` for React/UI systems
 * - `public/data/*.json` for the integrated Clash-style HTML game
 */
import { mkdirSync, writeFileSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';
import { ROSTER_125, type Rarity as RarityHuman } from './roster-125';
import type { CardDefinition, CombatStats } from '@/types/card';

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT_SRC = join(__dirname, '../src/data');
const OUT_PUBLIC = join(__dirname, '../public/data');

const STARTER_DECK = [
  'card_001',
  'card_002',
  'card_003',
  'card_004',
  'card_005',
  'card_006',
  'card_007',
  'card_008',
];

const WORLDS_ORDER = [
  'greenhaven_forest',
  'ember_volcano',
  'frostfang_kingdom',
  'sandspire_desert',
  'stormpeak_mountains',
  'shadow_realm',
  'crystal_sanctum',
  'sky_citadel',
  'mech_dominion',
  'void_dimension',
] as const;

const RARITY_TO_INTERNAL: Record<RarityHuman, CardDefinition['rarity']> = {
  Common: 'common',
  Rare: 'rare',
  Epic: 'epic',
  Legendary: 'legendary',
  Mythic: 'mythic',
  Ancient: 'ancient',
  Divine: 'divine',
};

const WORLD_TO_ELEMENT = [
  'nature',
  'fire',
  'air',
  'earth',
  'air',
  'shadow',
  'arcane',
  'light',
  'tech',
  'arcane',
] as const;

const ROLE_FALLBACK_BY_KEYWORD: Array<[RegExp, CardDefinition['role']]> = [
  [/tank|guardian|knight|sentinel|colossus|guardian/i, 'tank'],
  [/siege|cannon|wagon|bombard/i, 'siege'],
  [/archer|sniper|ranger|hunter|rifle/i, 'ranged'],
  [/flying|dragon|phoenix|wyvern|roc|pegasus|wing/i, 'flying'],
  [/swarm|goblins|pack|lings|spirits/i, 'crowd-control'],
  [/summoner|necromancer|houndmaster|revive/i, 'summoner'],
  [/support|healing|priest|monk|engineer|priestess|repair/i, 'support'],
  [/magic|wizard|sorcerer|mage|witch|shaman|oracle|fairy|druid/i, 'magic'],
  [/control|freeze|poison|curse/i, 'crowd-control'],
  [/boss killer|boss|hero|final hero|emperor/i, 'boss-killer'],
  [/assassin|rogue|stealth|samurai|reaper/i, 'melee'],
  [/melee|charge|berserker|raider/i, 'melee'],
];

const ROLE_TO_ATTACK_TYPE: Record<CardDefinition['role'], CardDefinition['attackType']> = {
  tank: 'physical',
  melee: 'physical',
  ranged: 'physical',
  flying: 'physical',
  magic: 'magic',
  support: 'magic',
  summoner: 'physical',
  siege: 'physical',
  'boss-killer': 'physical',
  'crowd-control': 'magic',
};

function inferRole(name: string, hint?: string): CardDefinition['role'] {
  if (hint) {
    const h = hint.toLowerCase();
    if (h.includes('tank') || h.includes('defense')) return 'tank';
    if (h.includes('ranged') || h.includes('anti-air')) return 'ranged';
    if (h.includes('melee') || h.includes('charge')) return 'melee';
    if (h.includes('flying')) return 'flying';
    if (h.includes('swarm')) return 'crowd-control';
    if (h.includes('support') || h.includes('healing') || h.includes('holy')) return 'support';
    if (h.includes('siege')) return 'siege';
    if (h.includes('magic')) return 'magic';
    if (h.includes('poison') || h.includes('control') || h.includes('curse') || h.includes('illusion') || h.includes('clone')) return 'crowd-control';
    if (h.includes('summoner') || h.includes('revive') || h.includes('necromancer')) return 'summoner';
    if (h.includes('boss') || h.includes('hero') || h.includes('final')) return 'boss-killer';
    if (h.includes('assassin') || h.includes('stealth') || h.includes('reaper') || h.includes('rogue')) return 'melee';
    if (h.includes('utility') || h.includes('lifesteal') || h.includes('arcane') || h.includes('burst') || h.includes('speed')) return 'magic';
  }

  for (const [re, role] of ROLE_FALLBACK_BY_KEYWORD) {
    if (re.test(name)) return role;
  }
  return 'melee';
}

function clampInt(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, Math.round(v)));
}

function costFor(rarity: CardDefinition['rarity'], role: CardDefinition['role'], globalIndex: number): number {
  const base: Record<CardDefinition['rarity'], number> = {
    common: 2,
    rare: 3,
    epic: 4,
    legendary: 5,
    mythic: 6,
    ancient: 7,
    divine: 8,
  };

  const roleMod: Partial<Record<CardDefinition['role'], number>> = {
    tank: -0.2,
    melee: 0,
    ranged: 0.2,
    flying: 0.1,
    magic: 0.2,
    support: 0.1,
    summoner: 0.3,
    siege: 0.2,
    'boss-killer': 0.6,
    'crowd-control': 0.2,
  };

  const prog = Math.max(0, Math.min(1, globalIndex / 800));
  const extra = Math.floor(prog * 2); // keeps costs mobile-friendly
  const raw = base[rarity] + (roleMod[role] ?? 0) + extra * 0.2;
  return clampInt(raw, 1, 10);
}

function rarityMult(rarity: CardDefinition['rarity']): number {
  const m: Record<CardDefinition['rarity'], number> = {
    common: 1,
    rare: 1.15,
    epic: 1.3,
    legendary: 1.5,
    mythic: 1.7,
    ancient: 1.9,
    divine: 2.2,
  };
  return m[rarity];
}

function baseStats(role: CardDefinition['role'], rarity: CardDefinition['rarity'], globalIndex: number, element: CardDefinition['element']): CombatStats {
  const rMult = rarityMult(rarity);
  const prog = Math.max(0, Math.min(1, globalIndex / 800));

  const roleHp: Record<CardDefinition['role'], number> = {
    tank: 1100,
    melee: 820,
    ranged: 580,
    flying: 540,
    magic: 650,
    support: 700,
    summoner: 660,
    siege: 930,
    'boss-killer': 820,
    'crowd-control': 690,
  };
  const roleDmg: Record<CardDefinition['role'], number> = {
    tank: 90,
    melee: 145,
    ranged: 120,
    flying: 112,
    magic: 155,
    support: 80,
    summoner: 100,
    siege: 205,
    'boss-killer': 180,
    'crowd-control': 115,
  };

  const hp = Math.round(roleHp[role] * rMult * (1 + prog * 0.95));
  const dmg = Math.round(roleDmg[role] * rMult * (1 + prog * 0.55));

  const attackSpeed: number =
    role === 'siege' ? 0.95 : role === 'ranged' ? 1.2 : role === 'magic' ? 1.15 : role === 'flying' ? 1.22 : role === 'boss-killer' ? 1.05 : 1.0;

  const dps = Math.round(dmg * attackSpeed);

  const attackRange =
    role === 'ranged' || role === 'magic' || role === 'support' || role === 'siege' ? 150 : role === 'flying' ? 80 : 20;

  const movementSpeed =
    role === 'tank' ? 2.5 : role === 'flying' ? 4.3 : role === 'siege' ? 2.2 : role === 'ranged' ? 2.9 : 3.2;

  return {
    health: hp,
    damage: dmg,
    dps,
    attackSpeed,
    attackRange,
    movementSpeed,
  };
}

function textFor(role: CardDefinition['role'], element: CardDefinition['element'], cardName: string, idx: number) {
  const specialTemplates: Record<CardDefinition['role'], string[]> = {
    tank: ['Shield Slam', 'Taunt Aura', 'Iron Bulwark', 'Guard Break'],
    melee: ['Blade Burst', 'Rapid Slash', 'Feral Strike', 'Vanguard Charge'],
    ranged: ['Homing Volley', 'Piercing Barrage', 'Volley of Needles', 'Sky Aim'],
    flying: ['Sky Dive', 'Wing Pierce', 'Aerial Swarm', 'Storm Descent'],
    magic: ['Arcane Detonation', 'Rune Burn', 'Elemental Fracture', 'Frostfire Hex'],
    support: ['Healing Wave', 'Sanctum Blessing', 'Cleansing Haze', 'Guardian Triage'],
    summoner: ['Rift Summon', 'Clone Chorus', 'Familiar Call', 'Necro-Weave'],
    siege: ['Long Bombard', 'Siege Volley', 'Cannon Verdict', 'Far-Range Siege'],
    'boss-killer': ['Rend Execution', 'Final Vow', 'Titan Vantage', 'Overcharge Reckoning'],
    'crowd-control': ['Slow Bloom', 'Poison Sprawl', 'Blindflare Trick', 'Gale Freeze'],
  };

  const passiveTemplates: Record<CardDefinition['role'], string[]> = {
    tank: ['%s% reduces incoming pressure.', 'Cleansed Deflection: take less burst damage.', 'Stonewall Presence: stagger-resistant stance.'],
    melee: ['Deadly Timing: %s% procs on close targets.', 'Predator Rhythm: faster follow-ups after a hit.', 'Fury Mark: attacks build pressure over time.'],
    ranged: ['Sightline Focus: targets take extra %s% damage.', 'Aiming Thread: improved projectile accuracy.', 'Breath Control: reduced recoil between shots.'],
    flying: ['High-Altitude Momentum: evade and strike.', 'Wing-Glide: faster reposition after attacking.', 'Sky Thread: bonus %s% effect on aerial hits.'],
    magic: ['Rune Sustain: cast effects linger.', 'Prism Overload: spells chain at low HP.', 'Elemental Weave: %s% enhances your next attack.'],
    support: ['Sanctuary Pulse: allies recover over time.', 'Cleanse Current: remove one control effect.', 'Triage Beacon: reduce damage taken by nearby units.'],
    summoner: ['Summon Bloom: extra units appear in %s% rifts.', 'Horde Weave: summoned troops gain durability.', 'Rift Stability: your summons last longer.'],
    siege: ['Siege Loading: stronger long shots in the opening.', 'Barricade Aim: attacks pierce obstacles.', 'Cannon Rhythm: %s% bonus on building targets.'],
    'boss-killer': ['Execution Focus: finishers deal %s% damage.', 'Titan’s Promise: ignore part of armor.', 'Rage Phase: increases output after burst windows.'],
    'crowd-control': ['Wobble Field: enemies move slower.', 'Toxin Lullaby: lingering %s% ticks.', 'Veil of Delay: disrupts enemy tempo.'],
  };

  const activeTemplates: Record<CardDefinition['role'], string[]> = {
    tank: ['Trigger a close-range shield slam.', 'Call a defensive burst to repel assaults.', 'Charge forward to break formation.'],
    melee: ['Perform a rapid flurry at melee range.', 'Leap into a vulnerable window and strike.', 'Activate a brutal combo finisher.'],
    ranged: ['Fire a precision barrage through obstacles.', 'Channel aim and release a piercing volley.', 'Summon a short-lived targeting reticle.'],
    flying: ['Dive through the battlefield and strike.', 'Whirl overhead and return with follow-up hits.', 'Open wings for an aerial pressure burst.'],
    magic: ['Detonate a rune sphere and apply element pressure.', 'Cast a chain spell on clustered enemies.', 'Overload arcane channels for burst damage.'],
    support: ['Heal allies in a pulse radius.', 'Cast a cleansing aura around frontline units.', 'Deploy a guardian beam that stabilizes allies.'],
    summoner: ['Open a rift to summon allies.', 'Echo your presence with duplicate units.', 'Invoke a swarm at a chosen point.'],
    siege: ['Launch a long-range siege attack.', 'Barricade the area with a cannon wall.', 'Fire an empowered shot to punish structures.'],
    'boss-killer': ['Enter a final vow phase and amplify damage.', 'Overcharge your weapon to cut through defenses.', 'Mark a target and execute on contact.'],
    'crowd-control': ['Release a slow/poison field to control tempo.', 'Blind enemies and disrupt attacks.', 'Spread an area denial effect with %s%.'],
  };

  const special = specialTemplates[role][idx % specialTemplates[role].length];
  const passiveBase = passiveTemplates[role][idx % passiveTemplates[role].length];
  const active = activeTemplates[role][idx % activeTemplates[role].length];

  const elementLower = element;
  const passive = passiveBase.replace('%s%', elementLower);
  const activeDesc = active.replace('%s%', elementLower);
  return { special, passive, active: activeDesc };
}

const UPGRADE_BY_RARITY = {
  common: { maxLevel: 12, goldBase: 50, goldGrowth: 1.15, shardBase: 4, shardGrowth: 1.1 },
  rare: { maxLevel: 13, goldBase: 80, goldGrowth: 1.16, shardBase: 6, shardGrowth: 1.1 },
  epic: { maxLevel: 14, goldBase: 120, goldGrowth: 1.17, shardBase: 10, shardGrowth: 1.11 },
  legendary: { maxLevel: 15, goldBase: 180, goldGrowth: 1.18, shardBase: 16, shardGrowth: 1.12 },
  mythic: { maxLevel: 15, goldBase: 220, goldGrowth: 1.19, shardBase: 20, shardGrowth: 1.12 },
  ancient: { maxLevel: 16, goldBase: 280, goldGrowth: 1.2, shardBase: 26, shardGrowth: 1.13 },
  divine: { maxLevel: 16, goldBase: 320, goldGrowth: 1.21, shardBase: 32, shardGrowth: 1.14 },
} as const;

const AI_ARENAS = [
  'training_grounds',
  'bronze_gate',
  'silver_spire',
  'gold_nexus',
  'mythic_throne',
] as const;

function getArenaFor(worldIndex: number) {
  return AI_ARENAS[worldIndex % AI_ARENAS.length];
}

function getWorldId(worldIndex?: number) {
  const wi = worldIndex ?? 0;
  return WORLDS_ORDER[Math.max(0, Math.min(WORLDS_ORDER.length - 1, wi))];
}

function evolutionForCard(cardId: string, name: string, rarity: CardDefinition['rarity'], role: CardDefinition['role'], element: CardDefinition['element'], globalIndex: number) {
  const explicit: Record<string, { name: string; unlockLevel: number }> = {
    card_001: { name: 'Titan Royal Guard', unlockLevel: 10 },
    card_002: { name: 'Inferno Sharpshooter', unlockLevel: 10 },
    card_004: { name: 'Absolute Zero Archmage', unlockLevel: 11 },
    card_006: { name: 'Storm Falcon Master', unlockLevel: 11 },
    card_008: { name: 'Omega Siege Platform', unlockLevel: 12 },
    card_117: { name: 'Eternal Rift Guardian', unlockLevel: 12 },
  };

  const explicitEvo = explicit[cardId];
  const should =
    !!explicitEvo ||
    rarity === 'legendary' ||
    rarity === 'mythic' ||
    rarity === 'ancient' ||
    rarity === 'divine';
  if (!should) return undefined;

  const evoName = explicitEvo?.name ?? `${name} Ascendant`;
  const evoUnlock = explicitEvo?.unlockLevel ?? (rarity === 'legendary' ? 12 : rarity === 'mythic' ? 13 : rarity === 'ancient' ? 14 : 15);
  const rarityBoost = rarity === 'divine' ? 1.35 : rarity === 'ancient' ? 1.3 : rarity === 'mythic' ? 1.26 : 1.22;
  const statMultiplier = { health: rarityBoost, damage: rarityBoost * 1.02, dps: rarityBoost * 1.03 };

  return {
    id: `${cardId}_evo`,
    nameKey: `card.${cardId}.evo.name`,
    displayName: evoName,
    unlockLevel: evoUnlock,
    unlockConditionKey: `card.${cardId}.evo.unlock`,
    statMultiplier,
    newPassiveKey: `card.${cardId}.evo.passive`,
    newActiveKey: `card.${cardId}.evo.active`,
    vfxTheme: `${element}_evo_${role}`,
    sfxTheme: 'evo_fanfare_mid',
    frameAura: `aura_${rarity}`,
    transformNotesKey: `card.${cardId}.evo.notes`,
  };
}

function textWithRole(cardName: string, role: CardDefinition['role'], element: CardDefinition['element']) {
  const desc = `${cardName} deploys as a ${role.replace('-', ' ')} unit, channeling ${element} energy to win lanes with clean tactical pressure.`;
  const lore = `Under the Nexus Veil, ${cardName} learned to translate ${element} into battlefield control—one decisive moment at a time.`;
  return { desc, lore };
}

const cards: CardDefinition[] = ROSTER_125.map((entry) => {
  const id = `card_${String(entry.num).padStart(3, '0')}`;
  const rarity = RARITY_TO_INTERNAL[entry.rarity];
  const role = inferRole(entry.name, entry.hint);

  const worldIndex = entry.starter ? 0 : entry.worldIndex ?? 0;
  const worldLevel = entry.starter ? 1 : entry.worldLevel ?? 1;
  const globalIndex = entry.starter ? entry.num : worldIndex * 80 + worldLevel;
  const element = WORLD_TO_ELEMENT[worldIndex];
  const cost = costFor(rarity, role, globalIndex);
  const attackType = ROLE_TO_ATTACK_TYPE[role];
  const stats = baseStats(role, rarity, globalIndex, element);

  const starterFriendly = entry.starter || (!entry.starter && globalIndex <= 12);

  const { desc, lore } = textWithRole(entry.name, role, element);

  const inferred = textFor(role, element, entry.name, entry.num);
  const specialName = entry.ability?.special ?? inferred.special;
  const passiveName = entry.ability?.passive ?? `${element[0].toUpperCase()}${element.slice(1)} Core`;
  const activeName = entry.ability?.active ?? `${element} Surge`;

  const rarityUp = UPGRADE_BY_RARITY[rarity];
  const upgrade = {
    healthPerLevel: Math.round(stats.health * (0.06 + rarityUp.maxLevel / 1000)),
    damagePerLevel: Math.round(stats.damage * 0.055),
    dpsPerLevel: Math.round(stats.dps * 0.055),
    goldCostBase: rarityUp.goldBase,
    goldCostGrowth: rarityUp.goldGrowth,
    shardCostBase: rarityUp.shardBase,
    shardCostGrowth: rarityUp.shardGrowth,
    maxLevel: rarityUp.maxLevel,
  };

  const evolution = evolutionForCard(id, entry.name, rarity, role, element, globalIndex);

  return {
    id,
    sortOrder: entry.num,
    nameKey: `card.${id}.name`,
    name: entry.name,
    role,
    rarity,
    element,
    cost,
    unlock: {
      source: entry.starter ? 'starter' : 'player_level',
      playerLevel: entry.starter ? 1 : globalIndex,
      worldId: getWorldId(worldIndex),
      arenaId: getArenaFor(worldIndex),
      descriptionKey: `card.${id}.unlock`,
    },
    descriptionKey: `card.${id}.desc`,
    description: desc,
    loreKey: `card.${id}.lore`,
    lore,
    attackType,
    baseStats: stats,
    specialAbility: {
      id: `${id}_special`,
      nameKey: `card.${id}.special.name`,
      descriptionKey: `card.${id}.special.desc`,
      name: specialName,
      description: `${specialName} — signature ${element} power for ${entry.name}.`,
      type: 'special',
      cooldownSec: clampInt(6 + (rarity === 'common' ? 0 : rarity === 'rare' ? 1 : 2), 4, 12),
    },
    passiveAbility: {
      id: `${id}_passive`,
      nameKey: `card.${id}.passive.name`,
      descriptionKey: `card.${id}.passive.desc`,
      name: passiveName,
      description: inferred.passive,
      type: 'passive',
    },
    activeSkill: {
      id: `${id}_active`,
      nameKey: `card.${id}.active.name`,
      descriptionKey: `card.${id}.active.desc`,
      name: activeName,
      description: inferred.active,
      type: 'active',
      cooldownSec: clampInt(10 + (rarity === 'legendary' ? 3 : rarity === 'mythic' ? 4 : rarity === 'divine' ? 5 : 1), 8, 20),
    },
    counters: [
      `Strong vs ${role === 'tank' ? 'crowd-control' : 'tank'} formations`,
      `Counters pressure through ${element} timing windows`,
    ],
    weaknesses: [`Weak to burst tempo and ${element === 'shadow' ? 'light' : 'fire'} breakpoints`, 'Struggles when flanked without cover'],
    synergies: [`Best paired with ${element} supports and frontline tanks`, 'Combines cleanly with ranged lane control'],
    upgrade,
    evolution,
    art: {
      portraitPalette: [element, rarity],
      silhouette: role,
      vfxTheme: `${element}_trail`,
      sfxTheme: `${element}_deploy`,
      previewAnimationNotes: `Idle breathe with ${role} posture. Attack shows a crisp ${element} signature. Skill preview triggers a short burst VFX.`,
    },
    tags: [role, element, rarity, starterFriendly ? 'starter-friendly' : ''].filter(Boolean),
    starterFriendly,
  };
});

// --- Derive tables for React systems (kept compatible with earlier UI) ---
const unlockTable = cards.map((c) => ({
  cardId: c.id,
  source: c.unlock.source,
  playerLevel: c.unlock.playerLevel,
  worldId: c.unlock.worldId,
  arenaId: c.unlock.arenaId,
  rewardTextKey: `unlock.${c.id}.reward`,
}));

const upgradeTable = cards.map((c) => ({
  cardId: c.id,
  maxLevel: c.upgrade.maxLevel,
  levels: Array.from({ length: c.upgrade.maxLevel }, (_, lv) => {
    const level = lv + 1;
    return {
      level,
      goldCost: Math.round(c.upgrade.goldCostBase * Math.pow(c.upgrade.goldCostGrowth, lv)),
      shardCost: Math.round(c.upgrade.shardCostBase * Math.pow(c.upgrade.shardCostGrowth, lv)),
      statBonus: {
        health: c.upgrade.healthPerLevel * lv,
        damage: c.upgrade.damagePerLevel * lv,
        dps: c.upgrade.dpsPerLevel * lv,
      },
    };
  }),
}));

const evolutionTable = cards.filter((c) => c.evolution).map((c) => ({
  cardId: c.id,
  evolutionId: c.evolution!.id,
  unlockLevel: c.evolution!.unlockLevel,
  requirements: { shards: 50, gold: 5000, questId: `evo_quest_${c.id}` },
}));

function writeAll(outDir: string) {
  mkdirSync(outDir, { recursive: true });
  writeFileSync(join(outDir, 'cards.json'), JSON.stringify(cards, null, 2));
  writeFileSync(join(outDir, 'unlock-table.json'), JSON.stringify(unlockTable, null, 2));
  writeFileSync(join(outDir, 'upgrade-table.json'), JSON.stringify(upgradeTable, null, 2));
  writeFileSync(join(outDir, 'evolution-table.json'), JSON.stringify(evolutionTable, null, 2));
}

// Deck presets used by React prototype; HTML uses the starter slice from unlock schedule.
function writeDeckPresets() {
  const presets = {
    defaultDeck: STARTER_DECK,
    recommended: [
      {
        id: 'starter_balanced',
        nameKey: 'deck.starter_balanced',
        name: 'Balanced Starter',
        cardIds: STARTER_DECK,
        isRecommended: true,
      },
    ],
    deckSize: 8,
  };
  writeFileSync(join(OUT_SRC, 'deck-presets.json'), JSON.stringify(presets, null, 2));
  writeFileSync(join(OUT_PUBLIC, 'deck-presets.json'), JSON.stringify(presets, null, 2));
}

writeAll(OUT_SRC);
writeAll(OUT_PUBLIC);
writeDeckPresets();

console.log(`Generated ${cards.length} roster cards → ${OUT_SRC} (+ public/data)`);
