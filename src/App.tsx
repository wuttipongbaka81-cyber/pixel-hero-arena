import { useState } from 'react';
import {
  Award,
  Coins,
  Gem,
  Sparkles,
  Swords,
  Users,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { sfx } from './audio/sfx';
import { BattleArena } from './components/BattleArena';
import { PixelSpriteCanvas } from './components/PixelSpriteCanvas';
import { SquadManager } from './components/SquadManager';
import { SummonView } from './components/SummonView';
import { HERO_MAP } from './data/gameData';
import { useGameState } from './hooks/useGameState';
import { NavTab } from './types/game';

export default function App() {
  const [activeTab, setActiveTab] = useState<NavTab>('arena');
  const [showCredits, setShowCredits] = useState(false);
  const {
    save,
    toggleMute,
    performSummon,
    levelUpHeroWithGold,
    assignHeroToSlot,
    grantBattleVictoryRewards,
  } = useGameState();

  const handleTabSwitch = (tab: NavTab) => {
    sfx.playUiClick();
    setActiveTab(tab);
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#0d0b1a] text-slate-100">
      {/* Top Pixel Header Bar with Mandatory Creator Credit Badge */}
      <header className="sticky top-0 z-40 border-b-4 border-[#3c366b] bg-[#141129]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
          <div className="flex items-center gap-3 shrink-0">
            <span className="font-pixel text-xs tracking-tight text-amber-300 whitespace-nowrap sm:text-sm">
              PIXEL HERO ARENA
            </span>
            <span className="font-thai rounded border-2 border-amber-400/60 bg-amber-400/15 px-2.5 py-0.5 text-xs font-extrabold text-amber-200 whitespace-nowrap shadow-[0_2px_0_#070510]">
              Created by น้องโจโจ้
            </span>
          </div>

          {/* Navigation Tabs */}
          <nav className="flex items-center gap-1 rounded-lg border-2 border-[#3c366b] bg-[#0b0917] p-1">
            <button
              onClick={() => handleTabSwitch('arena')}
              className={`inline-flex items-center gap-1.5 rounded px-3 py-1.5 font-pixel text-[10px] transition whitespace-nowrap shrink-0 ${
                activeTab === 'arena'
                  ? 'bg-sky-400 text-slate-950'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <Swords className="h-3.5 w-3.5" />
              <span>ARENA</span>
            </button>

            <button
              onClick={() => handleTabSwitch('summon')}
              className={`inline-flex items-center gap-1.5 rounded px-3 py-1.5 font-pixel text-[10px] transition whitespace-nowrap shrink-0 ${
                activeTab === 'summon'
                  ? 'bg-amber-400 text-slate-950'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>SUMMON</span>
            </button>

            <button
              onClick={() => handleTabSwitch('squad')}
              className={`inline-flex items-center gap-1.5 rounded px-3 py-1.5 font-pixel text-[10px] transition whitespace-nowrap shrink-0 ${
                activeTab === 'squad'
                  ? 'bg-emerald-400 text-slate-950'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <Users className="h-3.5 w-3.5" />
              <span>SQUAD</span>
            </button>
          </nav>

          {/* Currency, Credits & Audio */}
          <div className="flex items-center gap-3 shrink-0">
            <div className="flex items-center gap-1 font-pixel text-[10px] text-sky-300 tabular-nums">
              <Gem className="h-3.5 w-3.5" />
              <span>{save.gems.toLocaleString()}</span>
            </div>

            <div className="flex items-center gap-1 font-pixel text-[10px] text-amber-300 tabular-nums">
              <Coins className="h-3.5 w-3.5" />
              <span>{save.gold.toLocaleString()}</span>
            </div>

            <button
              onClick={() => {
                sfx.playUiClick();
                setShowCredits(true);
              }}
              className="pixel-btn inline-flex items-center gap-1 rounded bg-[#252047] px-2.5 py-1.5 font-pixel text-[9px] text-amber-200 hover:brightness-110"
            >
              <Award className="h-3.5 w-3.5" />
              <span>CREDITS</span>
            </button>

            <button
              onClick={toggleMute}
              aria-label={save.muted ? 'Unmute Sound Effects' : 'Mute Sound Effects'}
              className="pixel-btn flex h-8 w-8 items-center justify-center rounded bg-[#252047] text-slate-100"
            >
              {save.muted ? (
                <VolumeX className="h-4 w-4 text-rose-400" />
              ) : (
                <Volume2 className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 pb-6">
        {activeTab === 'arena' && (
          <BattleArena
            save={save}
            onVictoryRewards={grantBattleVictoryRewards}
            onNavigateTab={handleTabSwitch}
          />
        )}
        {activeTab === 'summon' && (
          <SummonView
            save={save}
            onSummon={performSummon}
            onGoToArena={() => handleTabSwitch('arena')}
          />
        )}
        {activeTab === 'squad' && (
          <SquadManager
            save={save}
            onAssignSlot={assignHeroToSlot}
            onLevelUpWithGold={levelUpHeroWithGold}
          />
        )}
      </main>

      {/* Main Screen Footer with Creator Credit & Credits Trigger */}
      <footer className="border-t-2 border-[#2a2550] bg-[#110e22] px-4 py-3 text-center">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-4 text-xs text-slate-300">
          <span className="font-thai font-bold text-amber-300">
            Pixel Hero Arena · Created by น้องโจโจ้
          </span>
          <button
            onClick={() => {
              sfx.playUiClick();
              setShowCredits(true);
            }}
            className="font-pixel text-[9px] text-sky-300 underline hover:text-white"
          >
            VIEW CREDITS
          </button>
        </div>
      </footer>

      {/* Dedicated Credits Modal */}
      {showCredits && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-4">
          <div className="pixel-panel relative w-full max-w-md rounded-xl p-6 text-center">
            <button
              onClick={() => {
                sfx.playUiClick();
                setShowCredits(false);
              }}
              aria-label="Close Credits"
              className="absolute top-3 right-3 rounded border border-white/20 bg-white/10 p-1.5 text-slate-200 hover:bg-white/20"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="font-pixel text-xs text-sky-300">GAME CREDITS</div>
            <h2 className="mt-2 font-pixel text-lg text-amber-300">PIXEL HERO ARENA</h2>

            <div className="mt-4 flex justify-center gap-3">
              <PixelSpriteCanvas hero={HERO_MAP['blazeia']} size={64} />
              <PixelSpriteCanvas hero={HERO_MAP['aurelia']} size={64} />
              <PixelSpriteCanvas hero={HERO_MAP['kaito']} size={64} />
            </div>

            <div className="mt-4 rounded-lg border-2 border-amber-400/50 bg-[#0d0b1a] p-4">
              <div className="font-pixel text-[10px] text-slate-400">CREATOR &amp; DESIGN</div>
              <div className="font-thai mt-2 text-xl font-extrabold text-amber-300">
                Created by น้องโจโจ้
              </div>
              <p className="mt-2 font-vt text-lg text-slate-300">
                100% Procedural Pixel Art Matrix, HTML5 Canvas Particle VFX Engine &amp; 8-Bit Web Audio Chiptunes.
              </p>
            </div>

            <button
              onClick={() => {
                sfx.playUiClick();
                setShowCredits(false);
              }}
              className="pixel-btn mt-5 rounded-lg bg-amber-400 px-6 py-2.5 font-pixel text-[10px] text-slate-950"
            >
              CLOSE
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
