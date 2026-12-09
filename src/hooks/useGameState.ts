import { useCallback, useEffect, useState } from 'react';
import { sfx } from '../audio/sfx';
import {
  DEFAULT_SAVE_DATA,
  DUPLICATE_SHARDS_BY_RARITY,
  HEROES,
  HERO_MAP,
  RARITY_PULL_RATES,
  SHARDS_PER_RANK,
  getExpForNextLevel,
  getLevelUpGoldCost,
} from '../data/gameData';
import { HeroDefinition, PlayerSaveData, Rarity, SummonPullResult } from '../types/game';

const STORAGE_KEY = 'pixel_hero_arena_save_v1';

function loadInitialSave(): PlayerSaveData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_SAVE_DATA;
    const parsed = JSON.parse(raw) as Partial<PlayerSaveData>;
    return {
      gems: typeof parsed.gems === 'number' ? parsed.gems : DEFAULT_SAVE_DATA.gems,
      gold: typeof parsed.gold === 'number' ? parsed.gold : DEFAULT_SAVE_DATA.gold,
      ownedHeroes: parsed.ownedHeroes && Object.keys(parsed.ownedHeroes).length >= 3
        ? parsed.ownedHeroes
        : DEFAULT_SAVE_DATA.ownedHeroes,
      teamIds: Array.isArray(parsed.teamIds) && parsed.teamIds.length === 3
        ? (parsed.teamIds as [string, string, string])
        : DEFAULT_SAVE_DATA.teamIds,
      highestUnlockedStage: typeof parsed.highestUnlockedStage === 'number'
        ? Math.min(20, Math.max(1, parsed.highestUnlockedStage))
        : 1,
      clearedStages: Array.isArray(parsed.clearedStages) ? parsed.clearedStages : [],
      muted: Boolean(parsed.muted),
    };
  } catch {
    return DEFAULT_SAVE_DATA;
  }
}

function rollRarity(forceSrOrHigher = false): Rarity {
  const r = Math.random();
  if (forceSrOrHigher) {
    const ssrShare = RARITY_PULL_RATES.SSR / (RARITY_PULL_RATES.SSR + RARITY_PULL_RATES.SR);
    return r < ssrShare ? 'SSR' : 'SR';
  }
  if (r < RARITY_PULL_RATES.SSR) return 'SSR';
  if (r < RARITY_PULL_RATES.SSR + RARITY_PULL_RATES.SR) return 'SR';
  return 'R';
}

function pickHeroByRarity(rarity: Rarity): HeroDefinition {
  const pool = HEROES.filter((h) => h.rarity === rarity);
  return pool[Math.floor(Math.random() * pool.length)];
}

export function useGameState() {
  const [save, setSave] = useState<PlayerSaveData>(loadInitialSave);

  useEffect(() => {
    sfx.setMuted(save.muted);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(save));
    } catch {
      // Ignore storage quota errors
    }
  }, [save]);

  const toggleMute = useCallback(() => {
    setSave((prev) => {
      const nextMuted = !prev.muted;
      sfx.setMuted(nextMuted);
      if (!nextMuted) sfx.playUiClick();
      return { ...prev, muted: nextMuted };
    });
  }, []);

  const performSummon = useCallback((count: 1 | 10): SummonPullResult[] | null => {
    const cost = count === 1 ? 160 : 1600;
    if (save.gems < cost) return null;

    const pulledHeroes: HeroDefinition[] = [];
    for (let i = 0; i < count; i++) {
      const isTenthGuarantee = count === 10 && i === 9 && !pulledHeroes.some((h) => h.rarity === 'SR' || h.rarity === 'SSR');
      const rarity = rollRarity(isTenthGuarantee);
      pulledHeroes.push(pickHeroByRarity(rarity));
    }

    const results: SummonPullResult[] = [];
    const nextOwned = { ...save.ownedHeroes };
    let bonusGoldTotal = 0;

    for (const hero of pulledHeroes) {
      const existing = nextOwned[hero.id];
      if (!existing) {
        nextOwned[hero.id] = { level: 1, exp: 0, shards: 0, rank: 1 };
        results.push({ hero, isNew: true, shardsGained: 0, bonusGold: 0 });
      } else {
        const shardsGained = DUPLICATE_SHARDS_BY_RARITY[hero.rarity];
        let newShards = existing.shards + shardsGained;
        let newRank = existing.rank;
        let bonusGold = 0;

        while (newRank < 5 && newShards >= SHARDS_PER_RANK) {
          newShards -= SHARDS_PER_RANK;
          newRank += 1;
        }
        if (newRank >= 5 && newShards > 0) {
          bonusGold = newShards * 25;
          bonusGoldTotal += bonusGold;
          newShards = 0;
        }

        nextOwned[hero.id] = {
          ...existing,
          shards: newShards,
          rank: newRank,
        };
        results.push({ hero, isNew: false, shardsGained, bonusGold });
      }
    }

    setSave((prev) => ({
      ...prev,
      gems: prev.gems - cost,
      gold: prev.gold + bonusGoldTotal,
      ownedHeroes: nextOwned,
    }));

    return results;
  }, [save.gems, save.ownedHeroes]);

  const levelUpHeroWithGold = useCallback((heroId: string): boolean => {
    const state = save.ownedHeroes[heroId];
    if (!state || state.level >= 50) return false;
    const cost = getLevelUpGoldCost(state.level);
    if (save.gold < cost) return false;

    sfx.playHealSparkle();
    setSave((prev) => {
      const cur = prev.ownedHeroes[heroId];
      if (!cur || prev.gold < getLevelUpGoldCost(cur.level)) return prev;
      return {
        ...prev,
        gold: prev.gold - getLevelUpGoldCost(cur.level),
        ownedHeroes: {
          ...prev.ownedHeroes,
          [heroId]: {
            ...cur,
            level: cur.level + 1,
          },
        },
      };
    });
    return true;
  }, [save.gold, save.ownedHeroes]);

  const assignHeroToSlot = useCallback((slotIndex: 0 | 1 | 2, heroId: string) => {
    if (!save.ownedHeroes[heroId] || !HERO_MAP[heroId]) return;
    sfx.playUiClick();
    setSave((prev) => {
      const nextTeam: [string, string, string] = [...prev.teamIds] as [string, string, string];
      const existingSlot = nextTeam.indexOf(heroId);
      if (existingSlot !== -1) {
        const temp = nextTeam[slotIndex];
        nextTeam[slotIndex] = heroId;
        nextTeam[existingSlot] = temp;
      } else {
        nextTeam[slotIndex] = heroId;
      }
      return { ...prev, teamIds: nextTeam };
    });
  }, [save.ownedHeroes]);

  const grantBattleVictoryRewards = useCallback(
    (stageId: number, gems: number, gold: number, exp: number): Array<{ heroId: string; oldLevel: number; newLevel: number }> => {
      const levelUps: Array<{ heroId: string; oldLevel: number; newLevel: number }> = [];
      for (const heroId of save.teamIds) {
        const heroState = save.ownedHeroes[heroId];
        if (!heroState) continue;
        const oldLevel = heroState.level;
        let lvl = heroState.level;
        let curExp = heroState.exp + exp;
        while (lvl < 50 && curExp >= getExpForNextLevel(lvl)) {
          curExp -= getExpForNextLevel(lvl);
          lvl += 1;
        }
        if (lvl > oldLevel) {
          levelUps.push({ heroId, oldLevel, newLevel: lvl });
        }
      }

      setSave((prev) => {
        const nextOwned = { ...prev.ownedHeroes };
        for (const heroId of prev.teamIds) {
          const heroState = nextOwned[heroId];
          if (!heroState) continue;
          let lvl = heroState.level;
          let curExp = heroState.exp + exp;
          while (lvl < 50 && curExp >= getExpForNextLevel(lvl)) {
            curExp -= getExpForNextLevel(lvl);
            lvl += 1;
          }
          nextOwned[heroId] = { ...heroState, level: lvl, exp: curExp };
        }

        const alreadyCleared = prev.clearedStages.includes(stageId);
        const nextCleared = alreadyCleared ? prev.clearedStages : [...prev.clearedStages, stageId];
        const nextHighest = Math.max(prev.highestUnlockedStage, Math.min(20, stageId + 1));

        return {
          ...prev,
          gems: prev.gems + gems,
          gold: prev.gold + gold,
          ownedHeroes: nextOwned,
          clearedStages: nextCleared,
          highestUnlockedStage: nextHighest,
        };
      });

      return levelUps;
    },
    [save.ownedHeroes, save.teamIds]
  );

  const resetProgress = useCallback(() => {
    sfx.playUiClick();
    setSave(DEFAULT_SAVE_DATA);
  }, []);

  return {
    save,
    toggleMute,
    performSummon,
    levelUpHeroWithGold,
    assignHeroToSlot,
    grantBattleVictoryRewards,
    resetProgress,
  };
}
