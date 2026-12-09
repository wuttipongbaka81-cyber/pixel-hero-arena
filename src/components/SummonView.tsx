import React, { useEffect, useRef, useState } from 'react';
import { Sparkles, Star } from 'lucide-react';
import { sfx } from '../audio/sfx';
import { HEROES } from '../data/gameData';
import { PlayerSaveData, Rarity, SummonPullResult } from '../types/game';
import { ElementIcon, getRarityBorderClass, getRarityTextClass } from './ElementIcon';
import { PixelSpriteCanvas } from './PixelSpriteCanvas';

interface SummonViewProps {
  save: PlayerSaveData;
  onSummon: (count: 1 | 10) => SummonPullResult[] | null;
  onGoToArena: () => void;
}

type SummonStage = 'IDLE' | 'METEOR' | 'REVEALING_ONE' | 'SUMMARY';

function getHighestRarity(results: SummonPullResult[]): Rarity {
  if (results.some((r) => r.hero.rarity === 'SSR')) return 'SSR';
  if (results.some((r) => r.hero.rarity === 'SR')) return 'SR';
  return 'R';
}

export const SummonView: React.FC<SummonViewProps> = ({
  save,
  onSummon,
  onGoToArena,
}) => {
  const [stage, setStage] = useState<SummonStage>('IDLE');
  const [results, setResults] = useState<SummonPullResult[]>([]);
  const [revealIndex, setRevealIndex] = useState<number>(0);
  const [highestRarity, setHighestRarity] = useState<Rarity>('R');
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  const ssrHeroes = HEROES.filter((h) => h.rarity === 'SSR');

  const triggerSummon = (count: 1 | 10) => {
    if (stage !== 'IDLE') return;
    const pulled = onSummon(count);
    if (!pulled) return;

    const topRarity = getHighestRarity(pulled);
    setResults(pulled);
    setHighestRarity(topRarity);
    setRevealIndex(0);
    setStage('METEOR');
    sfx.playSummonWhoosh(topRarity);

    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      setStage('REVEALING_ONE');
      sfx.playSummonReveal(pulled[0].hero.rarity);
    }, 1250);
  };

  const handleNextReveal = () => {
    if (revealIndex + 1 < results.length) {
      const nextIdx = revealIndex + 1;
      setRevealIndex(nextIdx);
      sfx.playSummonReveal(results[nextIdx].hero.rarity);
    } else {
      sfx.playUiClick();
      setStage('SUMMARY');
    }
  };

  const handleSkipAll = () => {
    if (timerRef.current) window.clearTimeout(timerRef.current);
    sfx.playSummonReveal(highestRarity);
    setStage('SUMMARY');
  };

  const closeResults = () => {
    sfx.playUiClick();
    setStage('IDLE');
    setResults([]);
  };

  const currentPull = results[revealIndex];

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6">
      {/* Banner Showcase */}
      <section className="pixel-panel relative overflow-hidden rounded-xl bg-gradient-to-br from-[#231542] via-[#17142b] to-[#10203e] p-6 sm:p-8">
        <div className="grid items-center gap-8 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-6">
            <div className="font-pixel text-[10px] text-amber-300">
              CELESTIAL PIXEL BANNER
            </div>
            <h1 className="font-pixel text-xl leading-relaxed text-white sm:text-2xl">
              SUMMON PIXEL HEROES
            </h1>
            <p className="font-vt text-xl leading-snug text-slate-200">
              Summon across 12 elemental heroes! Duplicates grant Awakening Shards to unlock Star Ranks and boost all stats.
            </p>

            <div className="flex flex-wrap gap-x-4 gap-y-1 font-pixel text-[10px]">
              <span className="text-amber-300">SSR 8%</span>
              <span className="text-slate-400">·</span>
              <span className="text-purple-300">SR 27%</span>
              <span className="text-slate-400">·</span>
              <span className="text-sky-300">R 65%</span>
              <span className="text-slate-400">·</span>
              <span className="text-emerald-300">10x SR+ GUARANTEED</span>
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <button
                disabled={save.gems < 160 || stage !== 'IDLE'}
                onClick={() => triggerSummon(1)}
                className="pixel-btn flex flex-col items-center rounded-lg bg-sky-400 px-6 py-3 text-slate-950 hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-45"
              >
                <span className="font-pixel text-xs">1x PULL</span>
                <span className="mt-1 font-pixel text-[10px] tabular-nums">160 GEMS</span>
              </button>

              <button
                disabled={save.gems < 1600 || stage !== 'IDLE'}
                onClick={() => triggerSummon(10)}
                className="pixel-btn flex flex-col items-center rounded-lg bg-gradient-to-r from-amber-400 to-rose-400 px-7 py-3 text-slate-950 hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-45"
              >
                <span className="inline-flex items-center gap-1.5 font-pixel text-xs">
                  <Sparkles className="h-4 w-4" />
                  10x PULL
                </span>
                <span className="mt-1 font-pixel text-[10px] tabular-nums">1,600 GEMS</span>
              </button>
            </div>

            {save.gems < 160 && (
              <div className="flex items-center gap-3 pt-1 text-xs text-amber-200">
                <span>Need Gems? Clear or farm stages in Battle Arena!</span>
                <button
                  onClick={() => {
                    sfx.playUiClick();
                    onGoToArena();
                  }}
                  className="font-extrabold underline hover:text-white"
                >
                  Battle Arena
                </button>
              </div>
            )}
          </div>

          {/* Featured SSR Pixel Showcase */}
          <div className="grid grid-cols-2 gap-3 lg:col-span-6">
            {ssrHeroes.map((hero) => (
              <div key={hero.id} className={`${getRarityBorderClass('SSR')} rounded-xl`}>
                <div className="flex items-center gap-2 rounded-[10px] bg-[#141129] p-2.5">
                  <PixelSpriteCanvas hero={hero} size={64} />
                  <div className="min-w-0">
                    <div className="flex items-center gap-1 font-pixel text-[9px] text-amber-300">
                      <span>SSR</span>
                      <ElementIcon element={hero.element} size={12} />
                    </div>
                    <div className="mt-1 truncate text-sm font-extrabold text-white">
                      {hero.name}
                    </div>
                    <div className="truncate text-[11px] text-slate-300">{hero.title}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Full Roster Preview */}
      <section className="space-y-3">
        <h2 className="font-pixel text-sm text-white">
          HERO POOL ({HEROES.length} PIXEL HEROES)
        </h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          {HEROES.map((h) => {
            const owned = Boolean(save.ownedHeroes[h.id]);
            return (
              <div key={h.id} className={`${getRarityBorderClass(h.rarity)} rounded-xl`}>
                <div className="flex flex-col items-center rounded-[10px] bg-[#16132b] p-3 text-center">
                  <div className="flex w-full items-center justify-between font-pixel text-[9px]">
                    <span className={getRarityTextClass(h.rarity)}>{h.rarity}</span>
                    <ElementIcon element={h.element} size={13} />
                  </div>
                  <div className="my-1">
                    <PixelSpriteCanvas hero={h} size={68} animate={false} />
                  </div>
                  <div className="text-sm font-extrabold text-white">{h.name}</div>
                  <div className="text-[11px] text-slate-400">
                    {owned ? 'Unlocked' : 'Locked'}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* === PIXEL METEOR & CARD FLIP OVERLAY === */}
      {stage !== 'IDLE' && (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#070612]/95 p-4">
          {stage !== 'SUMMARY' && (
            <button
              onClick={handleSkipAll}
              className="pixel-btn absolute top-5 right-5 rounded-lg bg-[#252047] px-4 py-2 font-pixel text-[10px] text-white"
            >
              SKIP ALL
            </button>
          )}

          {stage === 'METEOR' && (
            <div className="relative flex flex-col items-center justify-center">
              <svg
                width="240"
                height="240"
                viewBox="0 0 200 200"
                className="animate-magic-circle pixelated"
                aria-hidden="true"
              >
                <rect
                  x="20"
                  y="20"
                  width="160"
                  height="160"
                  fill="none"
                  stroke={
                    highestRarity === 'SSR'
                      ? '#fbbf24'
                      : highestRarity === 'SR'
                        ? '#c084fc'
                        : '#38bdf8'
                  }
                  strokeWidth="6"
                  strokeDasharray="12 8"
                />
                <circle
                  cx="100"
                  cy="100"
                  r="62"
                  fill="none"
                  stroke={
                    highestRarity === 'SSR'
                      ? '#f472b6'
                      : highestRarity === 'SR'
                        ? '#a855f7'
                        : '#60a5fa'
                  }
                  strokeWidth="4"
                />
              </svg>

              <div
                className={`animate-meteor-drop absolute h-14 w-14 border-4 border-white ${
                  highestRarity === 'SSR'
                    ? 'bg-amber-300 shadow-[0_0_48px_#fbbf24]'
                    : highestRarity === 'SR'
                      ? 'bg-purple-400 shadow-[0_0_40px_#c084fc]'
                      : 'bg-sky-400 shadow-[0_0_32px_#38bdf8]'
                }`}
              />
              <div className="mt-6 font-pixel text-sm text-white">
                SUMMONING STARLIGHT...
              </div>
            </div>
          )}

          {stage === 'REVEALING_ONE' && currentPull && (
            <div
              key={revealIndex}
              className="animate-card-pop flex w-full max-w-sm flex-col items-center text-center"
            >
              <div className="mb-3 font-pixel text-[10px] text-slate-300 tabular-nums">
                CARD {revealIndex + 1} / {results.length}
              </div>

              <button
                type="button"
                onClick={handleNextReveal}
                className={`${getRarityBorderClass(currentPull.hero.rarity)} w-full rounded-xl transition hover:scale-[1.02]`}
              >
                <div className="flex flex-col items-center rounded-[10px] bg-[#1a1636] px-6 py-8">
                  <div className="flex w-full items-center justify-between font-pixel text-xs">
                    <span className={getRarityTextClass(currentPull.hero.rarity)}>
                      {currentPull.hero.rarity}
                    </span>
                    {currentPull.isNew ? (
                      <span className="text-amber-300">NEW!</span>
                    ) : (
                      <span className="text-sky-300">+{currentPull.shardsGained} SHARDS</span>
                    )}
                  </div>

                  <div className="my-5">
                    <PixelSpriteCanvas hero={currentPull.hero} size={132} />
                  </div>

                  <div className="flex items-center gap-2">
                    <ElementIcon element={currentPull.hero.element} size={18} />
                    <h3 className="font-pixel text-base text-white">{currentPull.hero.name}</h3>
                  </div>
                  <p className="mt-2 font-vt text-xl text-slate-300">
                    {currentPull.hero.title} · {currentPull.hero.role}
                  </p>
                  {currentPull.bonusGold > 0 && (
                    <p className="mt-2 text-xs font-bold text-amber-300">
                      Max Rank Bonus: +{currentPull.bonusGold} Gold
                    </p>
                  )}
                </div>
              </button>

              <button
                onClick={handleNextReveal}
                className="pixel-btn mt-6 rounded-lg bg-amber-400 px-8 py-3 font-pixel text-xs text-slate-950"
              >
                {revealIndex + 1 < results.length ? 'NEXT CARD' : 'VIEW ALL'}
              </button>
            </div>
          )}

          {stage === 'SUMMARY' && (
            <div className="w-full max-w-4xl space-y-6 text-center">
              <h2 className="font-pixel text-lg text-white">SUMMON RESULTS</h2>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
                {results.map((r, i) => (
                  <div
                    key={`${r.hero.id}-${i}`}
                    className={`${getRarityBorderClass(r.hero.rarity)} rounded-xl`}
                  >
                    <div className="flex flex-col items-center rounded-[10px] bg-[#17142b] p-3">
                      <div className="flex w-full items-center justify-between font-pixel text-[9px]">
                        <span className={getRarityTextClass(r.hero.rarity)}>
                          {r.hero.rarity}
                        </span>
                        {r.isNew ? (
                          <span className="text-amber-300">NEW!</span>
                        ) : (
                          <span className="text-sky-300">+{r.shardsGained}</span>
                        )}
                      </div>
                      <PixelSpriteCanvas hero={r.hero} size={68} animate={false} />
                      <div className="mt-1 flex items-center gap-1 text-sm font-extrabold text-white">
                        <ElementIcon element={r.hero.element} size={13} />
                        <span>{r.hero.name}</span>
                      </div>
                      <div className="flex items-center gap-0.5 text-amber-300">
                        {Array.from({
                          length: r.hero.rarity === 'SSR' ? 3 : r.hero.rarity === 'SR' ? 2 : 1,
                        }).map((_, idx) => (
                          <Star key={idx} className="h-3 w-3 fill-current" />
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <button
                onClick={closeResults}
                className="pixel-btn rounded-lg bg-sky-400 px-8 py-3 font-pixel text-xs text-slate-950"
              >
                CONFIRM
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
