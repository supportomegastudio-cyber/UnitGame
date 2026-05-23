import { create } from 'zustand';
import type { GeneratedLevel, PlayerCampaignState } from '@/types/level';
import { generateLevel } from '@/campaign/systems/level-generator';
import { getUnlockForCard, getCardsUnlockedAtOrBefore, STARTER_IDS } from '@/campaign/systems/card-unlock-scheduler';
import { WORLDS } from '@/campaign/content/worlds';

function emptyCampaign(): PlayerCampaignState {
  return {
    currentGlobalLevel: 1,
    starsByLevel: {},
    completedLevels: [],
    recentFamilies: [],
    recentArenas: [],
    recentHazards: [],
    streak: 0,
    lives: 5,
  };
}

interface CampaignStore {
  campaign: PlayerCampaignState;
  activeLevel: GeneratedLevel | null;
  selectedWorldId: string;
  winRate: number;
  setSelectedWorld: (id: string) => void;
  loadLevel: (globalIndex: number) => GeneratedLevel;
  completeLevel: (levelId: string, stars: number) => { cardUnlocked?: string; gold: number };
  getLevelPreview: (globalIndex: number) => GeneratedLevel;
  isLevelUnlocked: (globalIndex: number) => boolean;
}

export const useCampaignStore = create<CampaignStore>((set, get) => ({
  campaign: emptyCampaign(),
  activeLevel: null,
  selectedWorldId: WORLDS[0].id,
  winRate: 0.72,

  setSelectedWorld: (selectedWorldId) => set({ selectedWorldId }),

  loadLevel: (globalIndex) => {
    const { campaign, winRate } = get();
    const level = generateLevel(globalIndex, campaign, winRate);
    set({ activeLevel: level });
    return level;
  },

  getLevelPreview: (globalIndex) => {
    const { campaign, winRate } = get();
    return generateLevel(globalIndex, campaign, winRate);
  },

  isLevelUnlocked: (globalIndex) => {
    const { campaign } = get();
    return globalIndex <= campaign.currentGlobalLevel;
  },

  completeLevel: (levelId, stars) => {
    const { campaign, activeLevel } = get();
    const newCompleted = campaign.completedLevels.includes(levelId)
      ? campaign.completedLevels
      : [...campaign.completedLevels, levelId];
    const nextGlobal = Math.max(campaign.currentGlobalLevel, (activeLevel?.globalIndex ?? 0) + 1);
    const streak = stars >= 1 ? campaign.streak + 1 : 0;
    const cardUnlocked = activeLevel?.cardUnlockId;
    const gold = activeLevel?.rewards.gold ?? 0;

    set({
      campaign: {
        ...campaign,
        currentGlobalLevel: nextGlobal,
        completedLevels: newCompleted,
        starsByLevel: { ...campaign.starsByLevel, [levelId]: Math.max(stars, campaign.starsByLevel[levelId] ?? 0) },
        streak,
        lives: Math.min(5, campaign.lives + (stars === 3 ? 1 : 0)),
      },
    });

    return { cardUnlocked, gold };
  },
}));

export function syncCardUnlocksFromCampaign(
  globalLevel: number,
  unlockCard: (cardId: string) => void,
) {
  const ids = getCardsUnlockedAtOrBefore(globalLevel);
  for (const id of ids) {
    if (STARTER_IDS.includes(id) || globalLevel > 0) unlockCard(id);
  }
}

export function getCardUnlockHint(cardId: string): string {
  const m = getUnlockForCard(cardId);
  if (!m) return 'Unknown';
  if (m.trigger === 'starter') return 'Starter deck';
  return `Clear Level ${m.globalLevel} (${m.trigger.replace(/_/g, ' ')})`;
}
