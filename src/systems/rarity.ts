import type { Rarity } from '@/types/card';

export interface RarityVisual {
  label: string;
  color: string;
  glow: string;
  border: string;
  particle: string;
  revealAnim: string;
  soundCue: string;
  order: number;
}

export const RARITY_VISUALS: Record<Rarity, RarityVisual> = {
  common: {
    label: 'Common',
    color: '#9aa8b8',
    glow: 'rgba(154,168,184,0.35)',
    border: 'linear-gradient(135deg, #6b7a8a 0%, #c5d0dc 50%, #6b7a8a 100%)',
    particle: 'dust_motes',
    revealAnim: 'reveal_common',
    soundCue: 'rarity_common',
    order: 0,
  },
  rare: {
    label: 'Rare',
    color: '#3d9eff',
    glow: 'rgba(61,158,255,0.45)',
    border: 'linear-gradient(135deg, #1a5fa8 0%, #6ec4ff 50%, #1a5fa8 100%)',
    particle: 'arc_sparks',
    revealAnim: 'reveal_rare',
    soundCue: 'rarity_rare',
    order: 1,
  },
  epic: {
    label: 'Epic',
    color: '#b44dff',
    glow: 'rgba(180,77,255,0.5)',
    border: 'linear-gradient(135deg, #6a1bb8 0%, #d98bff 50%, #6a1bb8 100%)',
    particle: 'void_shards',
    revealAnim: 'reveal_epic',
    soundCue: 'rarity_epic',
    order: 2,
  },
  legendary: {
    label: 'Legendary',
    color: '#ffb020',
    glow: 'rgba(255,176,32,0.55)',
    border: 'linear-gradient(135deg, #b87800 0%, #ffd56a 40%, #fff4c4 60%, #ffd56a 80%, #b87800 100%)',
    particle: 'solar_flares',
    revealAnim: 'reveal_legendary',
    soundCue: 'rarity_legendary',
    order: 3,
  },
  mythic: {
    label: 'Mythic',
    color: '#ff4d6d',
    glow: 'rgba(255,77,109,0.55)',
    border: 'linear-gradient(135deg, #8b1030 0%, #ff6b8a 50%, #8b1030 100%)',
    particle: 'crimson_wisps',
    revealAnim: 'reveal_mythic',
    soundCue: 'rarity_mythic',
    order: 4,
  },
  ancient: {
    label: 'Ancient',
    color: '#00e5c8',
    glow: 'rgba(0,229,200,0.5)',
    border: 'linear-gradient(135deg, #006b5c 0%, #5cffea 50%, #006b5c 100%)',
    particle: 'time_runes',
    revealAnim: 'reveal_ancient',
    soundCue: 'rarity_ancient',
    order: 5,
  },
  divine: {
    label: 'Divine',
    color: '#fff8e7',
    glow: 'rgba(255,248,231,0.65)',
    border: 'linear-gradient(135deg, #c9a227 0%, #fff 30%, #e8d5ff 50%, #fff 70%, #c9a227 100%)',
    particle: 'divine_rays',
    revealAnim: 'reveal_divine',
    soundCue: 'rarity_divine',
    order: 6,
  },
};

export function compareRarity(a: Rarity, b: Rarity): number {
  return RARITY_VISUALS[b].order - RARITY_VISUALS[a].order;
}
