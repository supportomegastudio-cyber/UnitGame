export type Rarity =
  | 'Common'
  | 'Rare'
  | 'Epic'
  | 'Legendary'
  | 'Mythic'
  | 'Ancient'
  | 'Divine';

export type RoleHint =
  | 'Tank'
  | 'Melee'
  | 'Ranged'
  | 'Swarm'
  | 'Magic'
  | 'Flying'
  | 'Anti-Air'
  | 'Support'
  | 'Siege'
  | 'Poison'
  | 'Splash'
  | 'Stealth'
  | 'Summoner'
  | 'Boss Killer'
  | 'Utility'
  | 'Defense'
  | 'Control'
  | 'Charge'
  | 'Illusion'
  | 'Revive'
  | 'Defense'
  | 'Assassin'
  | 'Lifesteal'
  | 'Holy'
  | 'Hero'
  | 'Burst'
  | 'Speed'
  | 'Arcane'
  | 'Clone'
  | 'Final Hero'
  | 'Anti-Air';

export interface RosterEntry {
  num: number; // 1..125
  name: string;
  rarity: Rarity;
  hint?: RoleHint;
  worldIndex?: number; // 0..9
  worldLevel?: number; // 1..80 within the world
  ability?: {
    special?: string;
    active?: string;
    passive?: string;
  };
  starter?: boolean;
}

/**
 * Source-of-truth from your roster prompt.
 * Missing hints will be inferred by name (Spearman=melee, Archer= r ra nged, etc).
 */
export const ROSTER_125: RosterEntry[] = [
  { num: 1, name: 'Ironclad Knight', rarity: 'Common', hint: 'Tank', starter: true, ability: { special: 'Shield Slam' } },
  { num: 2, name: 'Ember Archer', rarity: 'Common', hint: 'Ranged', starter: true, ability: { special: 'Flaming Arrow' } },
  { num: 3, name: 'Goblin Pack', rarity: 'Common', hint: 'Swarm', starter: true, ability: { special: 'Rush Attack' } },
  { num: 4, name: 'Frost Mage', rarity: 'Rare', hint: 'Magic', starter: true, ability: { special: 'Freeze Burst' } },
  { num: 5, name: 'Stone Guardian', rarity: 'Common', hint: 'Tank', starter: true, ability: { special: 'Taunt Aura' } },
  { num: 6, name: 'Sky Hunter', rarity: 'Rare', hint: 'Anti-Air', starter: true, ability: { special: 'Air Pierce' } },
  { num: 7, name: 'Healing Priestess', rarity: 'Rare', hint: 'Support', starter: true, ability: { special: 'Healing Wave' } },
  { num: 8, name: 'Cannon Wagon', rarity: 'Common', hint: 'Siege', starter: true, ability: { special: 'Long Bombard' } },

  // World 1 — Greenhaven Forest (worldIndex=0)
  { num: 9, name: 'Forest Spearman', rarity: 'Common', worldIndex: 0, worldLevel: 2 },
  { num: 10, name: 'Vine Beast', rarity: 'Rare', worldIndex: 0, worldLevel: 3 },
  { num: 11, name: 'Poison Frogger', rarity: 'Rare', worldIndex: 0, worldLevel: 4 },
  { num: 12, name: 'Nature Druid', rarity: 'Epic', worldIndex: 0, worldLevel: 5 },
  { num: 13, name: 'Wolf Raider', rarity: 'Common', worldIndex: 0, worldLevel: 5 },
  { num: 14, name: 'Jungle Assassin', rarity: 'Rare', worldIndex: 0, worldLevel: 6 },
  { num: 15, name: 'Thorn Archer', rarity: 'Common', worldIndex: 0, worldLevel: 6 },
  { num: 16, name: 'Ancient Treant', rarity: 'Epic', hint: 'Tank', worldIndex: 0, worldLevel: 7 },
  { num: 17, name: 'Spirit Owl', rarity: 'Rare', hint: 'Flying', worldIndex: 0, worldLevel: 7 },
  { num: 18, name: 'Mushroom Bomber', rarity: 'Epic', hint: 'Splash', worldIndex: 0, worldLevel: 8 },
  { num: 19, name: 'Venom Witch', rarity: 'Epic', hint: 'Poison', worldIndex: 0, worldLevel: 8 },
  { num: 20, name: 'Guardian Elk', rarity: 'Rare', hint: 'Support', worldIndex: 0, worldLevel: 9 },

  // World 2 — Ember Volcano (worldIndex=1)
  { num: 21, name: 'Lava Brute', rarity: 'Common', hint: 'Tank', worldIndex: 1, worldLevel: 10 },
  { num: 22, name: 'Flame Berserker', rarity: 'Rare', hint: 'Melee', worldIndex: 1, worldLevel: 10 },
  { num: 23, name: 'Inferno Wizard', rarity: 'Epic', hint: 'Magic', worldIndex: 1, worldLevel: 11 },
  { num: 24, name: 'Fire Bat Swarm', rarity: 'Common', hint: 'Flying', worldIndex: 1, worldLevel: 11 },
  { num: 25, name: 'Molten Golem', rarity: 'Epic', hint: 'Tank', worldIndex: 1, worldLevel: 12 },
  { num: 26, name: 'Ash Assassin', rarity: 'Rare', hint: 'Stealth', worldIndex: 1, worldLevel: 12 },
  { num: 27, name: 'Volcanic Cannon', rarity: 'Rare', hint: 'Siege', worldIndex: 1, worldLevel: 13 },
  { num: 28, name: 'Ember Dragon', rarity: 'Legendary', hint: 'Flying', worldIndex: 1, worldLevel: 13 },
  { num: 29, name: 'Lava Houndmaster', rarity: 'Epic', hint: 'Summoner', worldIndex: 1, worldLevel: 14 },
  { num: 30, name: 'Infernal Titan', rarity: 'Mythic', hint: 'Boss Killer', worldIndex: 1, worldLevel: 15 },
  { num: 31, name: 'Magma Spirit', rarity: 'Rare', hint: 'Utility', worldIndex: 1, worldLevel: 15 },
  { num: 32, name: 'Pyro Shaman', rarity: 'Epic', hint: 'Support', worldIndex: 1, worldLevel: 16 },

  // World 3 — Frostfang Kingdom (worldIndex=2)
  { num: 33, name: 'Ice Valkyrie', rarity: 'Rare', hint: 'Melee', worldIndex: 2, worldLevel: 16 },
  { num: 34, name: 'Snow Archer', rarity: 'Common', hint: 'Ranged', worldIndex: 2, worldLevel: 17 },
  { num: 35, name: 'Blizzard Giant', rarity: 'Epic', hint: 'Tank', worldIndex: 2, worldLevel: 17 },
  { num: 36, name: 'Frost Wyvern', rarity: 'Legendary', hint: 'Flying', worldIndex: 2, worldLevel: 18 },
  { num: 37, name: 'Ice Monk', rarity: 'Rare', hint: 'Support', worldIndex: 2, worldLevel: 18 },
  { num: 38, name: 'Frozen Sentinel', rarity: 'Common', hint: 'Defense', worldIndex: 2, worldLevel: 19 },
  { num: 39, name: 'Glacier Cannon', rarity: 'Epic', hint: 'Siege', worldIndex: 2, worldLevel: 19 },
  { num: 40, name: 'Polar Beast', rarity: 'Rare', hint: 'Tank', worldIndex: 2, worldLevel: 20 },
  { num: 41, name: 'Frost Sorcerer', rarity: 'Epic', hint: 'Magic', worldIndex: 2, worldLevel: 20 },
  { num: 42, name: 'Winter Queen', rarity: 'Legendary', hint: 'Control', worldIndex: 2, worldLevel: 21 },
  { num: 43, name: 'Snow Goblins', rarity: 'Common', hint: 'Swarm', worldIndex: 2, worldLevel: 21 },
  { num: 44, name: 'Avalanche Rider', rarity: 'Epic', hint: 'Charge', worldIndex: 2, worldLevel: 22 },

  // World 4 — Sandsprie Desert (worldIndex=3)
  { num: 45, name: 'Sand Raider', rarity: 'Common', hint: 'Melee', worldIndex: 3, worldLevel: 22 },
  { num: 46, name: 'Dune Sniper', rarity: 'Rare', hint: 'Ranged', worldIndex: 3, worldLevel: 23 },
  { num: 47, name: 'Scarab Swarm', rarity: 'Common', hint: 'Swarm', worldIndex: 3, worldLevel: 23 },
  { num: 48, name: 'Sandstorm Mage', rarity: 'Epic', hint: 'Magic', worldIndex: 3, worldLevel: 24 },
  { num: 49, name: 'Desert Colossus', rarity: 'Epic', hint: 'Tank', worldIndex: 3, worldLevel: 24 },
  { num: 50, name: 'Cobra Assassin', rarity: 'Rare', hint: 'Poison', worldIndex: 3, worldLevel: 25 },
  { num: 51, name: 'Mirage Spirit', rarity: 'Epic', hint: 'Illusion', worldIndex: 3, worldLevel: 25 },
  { num: 52, name: 'Sand Dragon', rarity: 'Legendary', hint: 'Flying', worldIndex: 3, worldLevel: 26 },
  { num: 53, name: 'Tomb Guardian', rarity: 'Rare', hint: 'Defense', worldIndex: 3, worldLevel: 26 },
  { num: 54, name: 'Pharaoh King', rarity: 'Mythic', hint: 'Summoner', worldIndex: 3, worldLevel: 27 },
  { num: 55, name: 'Dust Cannon', rarity: 'Rare', hint: 'Siege', worldIndex: 3, worldLevel: 27 },
  { num: 56, name: 'Ancient Mummy', rarity: 'Epic', hint: 'Revive', worldIndex: 3, worldLevel: 28 },

  // World 5 — Stormpeak Mountains (worldIndex=4)
  { num: 57, name: 'Thunder Knight', rarity: 'Rare', hint: 'Tank', worldIndex: 4, worldLevel: 28 },
  { num: 58, name: 'Lightning Archer', rarity: 'Common', hint: 'Ranged', worldIndex: 4, worldLevel: 29 },
  { num: 59, name: 'Storm Beast', rarity: 'Epic', hint: 'Charge', worldIndex: 4, worldLevel: 29 },
  { num: 60, name: 'Thunder Roc', rarity: 'Legendary', hint: 'Flying', worldIndex: 4, worldLevel: 30 },
  { num: 61, name: 'Shock Mage', rarity: 'Epic', hint: 'Magic', worldIndex: 4, worldLevel: 30 },
  { num: 62, name: 'Mountain Guardian', rarity: 'Rare', hint: 'Defense', worldIndex: 4, worldLevel: 31 },
  { num: 63, name: 'Tempest Samurai', rarity: 'Epic', hint: 'Assassin', worldIndex: 4, worldLevel: 31 },
  { num: 64, name: 'Stormcaller', rarity: 'Legendary', hint: 'Support', worldIndex: 4, worldLevel: 32 },
  { num: 65, name: 'Lightning Cannon', rarity: 'Rare', hint: 'Siege', worldIndex: 4, worldLevel: 32 },
  { num: 66, name: 'Thunder Titan', rarity: 'Mythic', hint: 'Tank', worldIndex: 4, worldLevel: 33 },
  { num: 67, name: 'Volt Spirits', rarity: 'Common', hint: 'Swarm', worldIndex: 4, worldLevel: 33 },
  { num: 68, name: 'Skybreaker Monk', rarity: 'Epic', hint: 'Control', worldIndex: 4, worldLevel: 34 },

  // World 6 — Shadow Realm (worldIndex=5)
  { num: 69, name: 'Shadow Rogue', rarity: 'Rare', hint: 'Assassin', worldIndex: 5, worldLevel: 34 },
  { num: 70, name: 'Dark Reaper', rarity: 'Epic', hint: 'Melee', worldIndex: 5, worldLevel: 35 },
  { num: 71, name: 'Phantom Archer', rarity: 'Rare', hint: 'Ranged', worldIndex: 5, worldLevel: 35 },
  { num: 72, name: 'Nightmare Beast', rarity: 'Epic', hint: 'Tank', worldIndex: 5, worldLevel: 36 },
  { num: 73, name: 'Soul Vampire', rarity: 'Legendary', hint: 'Lifesteal', worldIndex: 5, worldLevel: 36 },
  { num: 74, name: 'Shadow Dragon', rarity: 'Mythic', hint: 'Flying', worldIndex: 5, worldLevel: 37 },
  { num: 75, name: 'Necromancer Lord', rarity: 'Legendary', hint: 'Summoner', worldIndex: 5, worldLevel: 37 },
  { num: 76, name: 'Void Priest', rarity: 'Epic', hint: 'Support', worldIndex: 5, worldLevel: 38 },
  { num: 77, name: 'Curse Cannon', rarity: 'Rare', hint: 'Siege', worldIndex: 5, worldLevel: 38 },
  { num: 78, name: 'Wraith Swarm', rarity: 'Common', hint: 'Swarm', worldIndex: 5, worldLevel: 39 },
  { num: 79, name: 'Abyss Titan', rarity: 'Mythic', hint: 'Boss Killer', worldIndex: 5, worldLevel: 39 },
  { num: 80, name: 'Death Oracle', rarity: 'Legendary', hint: 'Control', worldIndex: 5, worldLevel: 40 },

  // World 7 — Crystal Sanctum (worldIndex=6)
  { num: 81, name: 'Crystal Knight', rarity: 'Rare', hint: 'Tank', worldIndex: 6, worldLevel: 40 },
  { num: 82, name: 'Prism Archer', rarity: 'Epic', hint: 'Ranged', worldIndex: 6, worldLevel: 41 },
  { num: 83, name: 'Crystal Phoenix', rarity: 'Legendary', hint: 'Flying', worldIndex: 6, worldLevel: 41 },
  { num: 84, name: 'Gem Golem', rarity: 'Epic', hint: 'Tank', worldIndex: 6, worldLevel: 42 },
  { num: 85, name: 'Arcane Shard Mage', rarity: 'Legendary', hint: 'Magic', worldIndex: 6, worldLevel: 42 },
  { num: 86, name: 'Crystal Monk', rarity: 'Rare', hint: 'Support', worldIndex: 6, worldLevel: 43 },
  { num: 87, name: 'Prism Assassin', rarity: 'Epic', hint: 'Burst', worldIndex: 6, worldLevel: 43 },
  { num: 88, name: 'Crystal Cannon', rarity: 'Rare', hint: 'Siege', worldIndex: 6, worldLevel: 44 },
  { num: 89, name: 'Shardlings', rarity: 'Common', hint: 'Swarm', worldIndex: 6, worldLevel: 44 },
  { num: 90, name: 'Crystal Emperor', rarity: 'Mythic', hint: 'Hero', worldIndex: 6, worldLevel: 45 },
  { num: 91, name: 'Arcane Fairy', rarity: 'Rare', hint: 'Flying', worldIndex: 6, worldLevel: 45 },
  { num: 92, name: 'Reflection Spirit', rarity: 'Epic', hint: 'Clone', worldIndex: 6, worldLevel: 46 },

  // World 8 — Sky Citadel (worldIndex=7)
  { num: 93, name: 'Sky Paladin', rarity: 'Rare', hint: 'Tank', worldIndex: 7, worldLevel: 46 },
  { num: 94, name: 'Wind Ranger', rarity: 'Common', hint: 'Ranged', worldIndex: 7, worldLevel: 47 },
  { num: 95, name: 'Celestial Dragon', rarity: 'Legendary', hint: 'Flying', worldIndex: 7, worldLevel: 47 },
  { num: 96, name: 'Cloud Monk', rarity: 'Rare', hint: 'Support', worldIndex: 7, worldLevel: 48 },
  { num: 97, name: 'Skybreaker Cannon', rarity: 'Epic', hint: 'Siege', worldIndex: 7, worldLevel: 48 },
  { num: 98, name: 'Aero Assassin', rarity: 'Epic', hint: 'Speed', worldIndex: 7, worldLevel: 49 },
  { num: 99, name: 'Pegasus Rider', rarity: 'Legendary', hint: 'Charge', worldIndex: 7, worldLevel: 49 },
  { num: 100, name: 'Wind Spirit Swarm', rarity: 'Common', hint: 'Flying', worldIndex: 7, worldLevel: 50 },
  { num: 101, name: 'Hurricane Mage', rarity: 'Epic', hint: 'Control', worldIndex: 7, worldLevel: 50 },
  { num: 102, name: 'Sky Titan', rarity: 'Mythic', hint: 'Tank', worldIndex: 7, worldLevel: 51 },
  { num: 103, name: 'Divine Valkyrie', rarity: 'Legendary', hint: 'Holy', worldIndex: 7, worldLevel: 51 },
  { num: 104, name: 'Tempest Emperor', rarity: 'Ancient', hint: 'Hero', worldIndex: 7, worldLevel: 52 },

  // World 9 — Mech Dominion (worldIndex=8)
  { num: 105, name: 'Steel Guardian', rarity: 'Rare', hint: 'Tank', worldIndex: 8, worldLevel: 52 },
  { num: 106, name: 'Plasma Shooter', rarity: 'Epic', hint: 'Ranged', worldIndex: 8, worldLevel: 53 },
  { num: 107, name: 'Drone Swarm', rarity: 'Common', hint: 'Flying', worldIndex: 8, worldLevel: 53 },
  { num: 108, name: 'Mecha Titan', rarity: 'Mythic', hint: 'Tank', worldIndex: 8, worldLevel: 54 },
  { num: 109, name: 'Laser Cannon', rarity: 'Epic', hint: 'Siege', worldIndex: 8, worldLevel: 54 },
  { num: 110, name: 'Cyber Assassin', rarity: 'Legendary', hint: 'Stealth', worldIndex: 8, worldLevel: 55 },
  { num: 111, name: 'Repair Engineer', rarity: 'Rare', hint: 'Support', worldIndex: 8, worldLevel: 55 },
  { num: 112, name: 'Rocket Walker', rarity: 'Epic', hint: 'Charge', worldIndex: 8, worldLevel: 56 },
  { num: 113, name: 'AI Commander', rarity: 'Legendary', hint: 'Summoner', worldIndex: 8, worldLevel: 56 },
  { num: 114, name: 'Nano Mage', rarity: 'Epic', hint: 'Arcane', worldIndex: 8, worldLevel: 57 },
  { num: 115, name: 'Shock Drone', rarity: 'Rare', hint: 'Flying', worldIndex: 8, worldLevel: 57 },
  { num: 116, name: 'Omega Machine', rarity: 'Ancient', hint: 'Boss Killer', worldIndex: 8, worldLevel: 58 },

  // World 10 — Void Dimension (worldIndex=9)
  { num: 117, name: 'Void Knight', rarity: 'Epic', hint: 'Tank', worldIndex: 9, worldLevel: 58 },
  { num: 118, name: 'Rift Archer', rarity: 'Rare', hint: 'Ranged', worldIndex: 9, worldLevel: 59 },
  { num: 119, name: 'Chaos Beast', rarity: 'Mythic', hint: 'Melee', worldIndex: 9, worldLevel: 59 },
  { num: 120, name: 'Void Dragon Emperor', rarity: 'Divine', hint: 'Flying', worldIndex: 9, worldLevel: 60 },
  { num: 121, name: 'Rift Sorcerer', rarity: 'Legendary', hint: 'Magic', worldIndex: 9, worldLevel: 60 },
  { num: 122, name: 'Cosmic Reaper', rarity: 'Mythic', hint: 'Assassin', worldIndex: 9, worldLevel: 61 },
  { num: 123, name: 'Singularity Titan', rarity: 'Ancient', hint: 'Tank', worldIndex: 9, worldLevel: 61 },
  { num: 124, name: 'Astral Priestess', rarity: 'Legendary', hint: 'Support', worldIndex: 9, worldLevel: 62 },
  { num: 125, name: 'Eternal Void King', rarity: 'Divine', hint: 'Final Hero', worldIndex: 9, worldLevel: 63 },
];

