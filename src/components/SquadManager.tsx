import React, { useMemo, useState } from 'react';
import { ArrowUpCircle, Check, Lock, Star } from 'lucide-react';
import { sfx } from '../audio/sfx';
import {
  HEROES,
  HERO_MAP,
  SHARDS_PER_RANK,
  getHeroPower,
  getHeroStats,
  getLevelUpGoldCost,
} from '../data/gameData';
import { ElementType, PlayerSaveData } from '../types/game';
import { ElementIcon, getRarityBorderClass, getRarityTextClass } from './ElementIcon';
import { PixelSpriteCanvas } from './PixelSpriteCanvas';

interface SquadManagerProps {
  save: PlayerSaveData;
  onAssignSlot: (slotIndex: 0 | 1 | 2, heroId: string) => void;
  onLevelUpWithGold: (heroId: string) => boolean;
}

export const SquadManager: React.FC<SquadManagerProps> = ({
  save,
  onAssignSlot,
  onLevelUpWithGold,
}) => {
  const [selectedSlot, setSelectedSlot] = useState<0 | 1 | 2>(0);
  const [elementFilter, setElementFilter] = useState<'ALL' | ElementType>('ALL');

  const squadPower = useMemo(() => {
    return save.teamIds.reduce((sum, id) => {
      const hero = HERO_MAP[id];
      const st = save.ownedHeroes[id];
      if (!hero || !st) return sum;
      return sum + getHeroPower(hero, st.level, st.rank);
    }, 0);
  }, [save.ownedHeroes, save.teamIds]);

  const sortedHeroes = useMemo(() => {
    const rarityOrder = { SSR: 3, SR: 2, R: 1 };
    return [...HEROES]
      .filter((h) => elementFilter === 'ALL' || h.element === elementFilter)
      .sort((a, b) => {
        const aOwned = Boolean(save.ownedHeroes[a.id]) ? 1 : 0;
        const bOwned = Boolean(save.ownedHeroes[b.id]) ? 1 : 0;
        if (aOwned !== bOwned) return bOwned - aOwned;
        return rarityOrder[b.rarity] - rarityOrder[a.rarity];
      });
  }, [elementFilter, save.ownedHeroes]);

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-6 sm:px-6">
      {/* Active 3-Hero Squad */}
      <section className="pixel-panel rounded-xl p-5 sm:p-6">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h1 className="font-pixel text-base text-amber-300 sm:text-lg">
              ACTIVE 3-HERO SQUAD
            </h1>
            <p className="mt-1 font-vt text-xl text-slate-300">
              Select a squad slot, then click any unlocked pixel hero below to equip them.
            </p>
          </div>
          <div className="text-left sm:text-right">
            <div className="font-pixel text-[10px] text-slate-400">SQUAD POWER</div>
            <div className="font-pixel text-xl text-amber-300 tabular-nums">
              {squadPower.toLocaleString()}
            </div>
          </div>
        </div>

        <div className="mt-5 grid gap-4 md:grid-cols-3">
          {([0, 1, 2] as const).map((slotIdx) => {
            const heroId = save.teamIds[slotIdx];
            const hero = HERO_MAP[heroId] ?? HERO_MAP['pip'];
            const owned = save.ownedHeroes[hero.id] ?? { level: 1, exp: 0, shards: 0, rank: 1 };
            const stats = getHeroStats(hero, owned.level, owned.rank);
            const isSelected = selectedSlot === slotIdx;

            return (
              <button
                key={slotIdx}
                type="button"
                onClick={() => {
                  sfx.playUiClick();
                  setSelectedSlot(slotIdx);
                }}
                className={`flex items-center gap-3 rounded-xl border-2 p-3 text-left transition ${
                  isSelected
                    ? 'border-amber-400 bg-amber-400/12'
                    : 'border-white/15 bg-[#100e20] hover:border-white/30'
                }`}
              >
                <PixelSpriteCanvas hero={hero} size={76} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between font-pixel text-[9px]">
                    <span className="text-sky-300">SLOT {slotIdx + 1}</span>
                    <span className={getRarityTextClass(hero.rarity)}>{hero.rarity}</span>
                  </div>
                  <div className="mt-1 flex items-center gap-1.5 text-base font-extrabold text-white">
                    <ElementIcon element={hero.element} size={15} />
                    <span className="truncate">{hero.name}</span>
                  </div>
                  <div className="mt-1 font-vt text-lg text-slate-300 tabular-nums">
                    Lv.{owned.level} · HP {stats.hp} · ATK {stats.atk} · SPD {stats.spd}
                  </div>
                  {isSelected && (
                    <div className="font-pixel text-[8px] text-amber-300">
                      READY TO ASSIGN
                    </div>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Hero Collection & Leveling */}
      <section className="space-y-4">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <h2 className="font-pixel text-sm text-white">
            PIXEL HEROES ({Object.keys(save.ownedHeroes).length}/{HEROES.length})
          </h2>

          <div className="flex items-center gap-1 rounded-lg border-2 border-[#3c366b] bg-[#141127] p-1">
            {(['ALL', 'Fire', 'Nature', 'Water'] as const).map((el) => (
              <button
                key={el}
                onClick={() => {
                  sfx.playUiClick();
                  setElementFilter(el);
                }}
                className={`rounded px-3 py-1.5 font-pixel text-[9px] transition whitespace-nowrap ${
                  elementFilter === el
                    ? 'bg-amber-400 text-slate-950'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                {el === 'ALL' ? 'ALL' : el.toUpperCase()}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {sortedHeroes.map((hero) => {
            const owned = save.ownedHeroes[hero.id];
            const inTeamSlot = save.teamIds.indexOf(hero.id);
            const isAssigned = inTeamSlot !== -1;

            if (!owned) {
              return (
                <div
                  key={hero.id}
                  className="pixel-panel flex flex-col justify-between rounded-xl p-4 opacity-65"
                >
                  <div className="flex items-center gap-4">
                    <div className="grayscale brightness-50">
                      <PixelSpriteCanvas hero={hero} size={74} animate={false} />
                    </div>
                    <div>
                      <div className="flex items-center gap-2 font-pixel text-[10px]">
                        <span className={getRarityTextClass(hero.rarity)}>{hero.rarity}</span>
                        <ElementIcon element={hero.element} size={14} />
                      </div>
                      <h3 className="mt-1 text-base font-extrabold text-slate-200">{hero.name}</h3>
                      <p className="text-xs text-slate-400">{hero.title}</p>
                    </div>
                  </div>
                  <div className="mt-4 flex items-center justify-center gap-1.5 rounded bg-slate-800 py-2 font-pixel text-[9px] text-slate-400">
                    <Lock className="h-3.5 w-3.5" />
                    <span>SUMMON TO UNLOCK</span>
                  </div>
                </div>
              );
            }

            const stats = getHeroStats(hero, owned.level, owned.rank);
            const power = getHeroPower(hero, owned.level, owned.rank);
            const goldCost = getLevelUpGoldCost(owned.level);
            const canAfford = save.gold >= goldCost && owned.level < 50;

            return (
              <div key={hero.id} className={`${getRarityBorderClass(hero.rarity)} rounded-xl`}>
                <div className="flex h-full flex-col justify-between rounded-[10px] bg-[#17142b] p-4">
                  <div>
                    <div className="flex items-start gap-3">
                      <PixelSpriteCanvas hero={hero} size={78} />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2 font-pixel text-[9px]">
                          <span className={getRarityTextClass(hero.rarity)}>{hero.rarity}</span>
                          <span className="text-amber-300 tabular-nums">PWR {power}</span>
                        </div>
                        <div className="mt-1 flex items-center gap-1.5 text-base font-extrabold text-white">
                          <ElementIcon element={hero.element} size={15} />
                          <span className="truncate">{hero.name}</span>
                        </div>
                        <div className="flex items-center gap-2 text-xs text-slate-300 tabular-nums">
                          <span className="font-bold text-white">Lv.{owned.level}</span>
                          <span className="inline-flex items-center gap-0.5 text-amber-300">
                            {Array.from({ length: owned.rank }).map((_, i) => (
                              <Star key={i} className="h-3 w-3 fill-current" />
                            ))}
                          </span>
                          {owned.rank < 5 && (
                            <span className="text-slate-400">
                              ({owned.shards}/{SHARDS_PER_RANK})
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="mt-3 grid grid-cols-4 gap-1 rounded bg-[#0d0b1a] px-2 py-2 text-center text-xs tabular-nums">
                      <div>
                        <div className="font-pixel text-[8px] text-slate-400">HP</div>
                        <div className="mt-0.5 font-extrabold text-emerald-300">{stats.hp}</div>
                      </div>
                      <div>
                        <div className="font-pixel text-[8px] text-slate-400">ATK</div>
                        <div className="mt-0.5 font-extrabold text-rose-300">{stats.atk}</div>
                      </div>
                      <div>
                        <div className="font-pixel text-[8px] text-slate-400">DEF</div>
                        <div className="mt-0.5 font-extrabold text-sky-300">{stats.def}</div>
                      </div>
                      <div>
                        <div className="font-pixel text-[8px] text-slate-400">SPD</div>
                        <div className="mt-0.5 font-extrabold text-amber-300">{stats.spd}</div>
                      </div>
                    </div>

                    <div className="mt-3 space-y-1 text-[11px] leading-snug text-slate-300">
                      <div>
                        <span className="font-bold text-purple-300">Skill:</span>{' '}
                        {hero.skill2.name} — {hero.skill2.description}
                      </div>
                      <div>
                        <span className="font-bold text-amber-300">Ultimate:</span>{' '}
                        {hero.skill3.name} — {hero.skill3.description}
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-2">
                    <button
                      disabled={!canAfford}
                      onClick={() => onLevelUpWithGold(hero.id)}
                      className="pixel-btn inline-flex items-center justify-center gap-1 rounded-lg bg-amber-400 px-2 py-2 font-pixel text-[9px] text-slate-950 hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-45 tabular-nums whitespace-nowrap"
                    >
                      <ArrowUpCircle className="h-3.5 w-3.5" />
                      <span>{owned.level >= 50 ? 'MAX' : `LVL UP ${goldCost}G`}</span>
                    </button>

                    <button
                      onClick={() => onAssignSlot(selectedSlot, hero.id)}
                      className={`pixel-btn inline-flex items-center justify-center gap-1 rounded-lg px-2 py-2 font-pixel text-[9px] whitespace-nowrap ${
                        isAssigned
                          ? 'bg-emerald-500 text-slate-950'
                          : 'bg-sky-500 text-slate-950'
                      }`}
                    >
                      {isAssigned ? (
                        <>
                          <Check className="h-3.5 w-3.5" />
                          <span>SLOT {inTeamSlot + 1}</span>
                        </>
                      ) : (
                        <span>SET SLOT {selectedSlot + 1}</span>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
