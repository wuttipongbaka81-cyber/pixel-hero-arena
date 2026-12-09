import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  FastForward,
  Flag,
  Lock,
  Play,
  RotateCcw,
  Shield,
  Sparkles,
  Swords,
  Trophy,
  Zap,
} from 'lucide-react';
import { sfx } from '../audio/sfx';
import {
  ELEMENT_INFO,
  HERO_MAP,
  STAGES,
  getElementMultiplier,
  getHeroPower,
  getHeroStats,
} from '../data/gameData';
import { drawChapterPixelBackground } from '../pixel/pixelBackgrounds';
import { drawEnemyPixelSprite, drawHeroPixelSprite } from '../pixel/pixelEngine';
import {
  CombatUnit,
  HeroSkill,
  PlayerSaveData,
  SkillVfxType,
  StageDefinition,
} from '../types/game';
import { ElementIcon, getRarityTextClass } from './ElementIcon';
import { PixelSpriteCanvas } from './PixelSpriteCanvas';

interface BattleArenaProps {
  save: PlayerSaveData;
  onVictoryRewards: (
    stageId: number,
    gems: number,
    gold: number,
    exp: number
  ) => Array<{ heroId: string; oldLevel: number; newLevel: number }>;
  onNavigateTab: (tab: 'arena' | 'summon' | 'squad') => void;
}

type BattlePhase = 'LOBBY' | 'PLAYER_INPUT' | 'ANIMATING' | 'VICTORY' | 'DEFEAT';

interface ActionPreviewItem {
  uid: string;
  name: string;
  side: 'player' | 'enemy';
  element: CombatUnit['element'];
  sourceId: string;
  isCurrent: boolean;
}

interface PixelParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  life: number;
  maxLife: number;
  kind: 'square' | 'plus' | 'bolt' | 'slash';
}

interface PixelProjectile {
  x: number;
  y: number;
  tx: number;
  ty: number;
  progress: number;
  speed: number;
  color: string;
  trailColor: string;
  vfxType: SkillVfxType;
}

interface CanvasPopup {
  x: number;
  y: number;
  vy: number;
  text: string;
  color: string;
  scale: number;
  life: number;
  maxLife: number;
}

interface SlashEffect {
  x: number;
  y: number;
  color: string;
  life: number;
  maxLife: number;
  angle: number;
}

interface LightningBolt {
  x: number;
  y: number;
  color: string;
  life: number;
  maxLife: number;
}

const CANVAS_W = 920;
const CANVAS_H = 430;

function getUnitPosition(unit: CombatUnit): { x: number; y: number } {
  if (unit.side === 'player') {
    const coords = [
      { x: 185, y: 245 },
      { x: 255, y: 315 },
      { x: 175, y: 382 },
    ];
    return coords[unit.slotIndex % 3];
  }
  const coords = [
    { x: 735, y: 245 },
    { x: 665, y: 315 },
    { x: 745, y: 382 },
  ];
  return coords[unit.slotIndex % 3];
}

function buildInitialUnits(save: PlayerSaveData, stage: StageDefinition): {
  units: CombatUnit[];
  avs: Record<string, number>;
} {
  const players: CombatUnit[] = save.teamIds.map((heroId, idx) => {
    const hero = HERO_MAP[heroId] ?? HERO_MAP['pip'];
    const owned = save.ownedHeroes[hero.id] ?? { level: 1, exp: 0, shards: 0, rank: 1 };
    const stats = getHeroStats(hero, owned.level, owned.rank);
    return {
      uid: `p-${idx}-${hero.id}`,
      sourceId: hero.id,
      side: 'player',
      slotIndex: idx,
      name: hero.name,
      title: hero.title,
      element: hero.element,
      rarity: hero.rarity,
      level: owned.level,
      rank: owned.rank,
      maxHp: stats.hp,
      hp: stats.hp,
      atk: stats.atk,
      def: stats.def,
      spd: stats.spd,
      shield: 0,
      energy: 25,
      stunTurns: 0,
      defDownTurns: 0,
      atkUpTurns: 0,
      cooldownCounter: 0,
      heroDef: hero,
    };
  });

  const enemies: CombatUnit[] = stage.enemies.map((enemy, idx) => ({
    uid: `e-${idx}-${enemy.id}`,
    sourceId: enemy.id,
    side: 'enemy',
    slotIndex: idx,
    name: enemy.name,
    element: enemy.element,
    isBoss: enemy.isBoss,
    level: stage.id * 2 + 1,
    rank: 1,
    maxHp: enemy.hp,
    hp: enemy.hp,
    atk: enemy.atk,
    def: enemy.def,
    spd: enemy.spd,
    shield: 0,
    energy: 0,
    stunTurns: 0,
    defDownTurns: 0,
    atkUpTurns: 0,
    cooldownCounter: idx === 1 ? 1 : 0,
    enemyDef: enemy,
  }));

  const units = [...players, ...enemies];
  const avs: Record<string, number> = {};
  for (const u of units) {
    avs[u.uid] = 10000 / Math.max(40, u.spd);
  }
  return { units, avs };
}

function advanceToNextTurn(
  units: CombatUnit[],
  avs: Record<string, number>
): { activeUid: string; nextAvs: Record<string, number> } | null {
  const living = units.filter((u) => u.hp > 0);
  if (living.length === 0) return null;

  let minAv = Infinity;
  let activeUid = living[0].uid;
  for (const u of living) {
    const val = avs[u.uid] ?? 10000 / u.spd;
    if (val < minAv) {
      minAv = val;
      activeUid = u.uid;
    }
  }

  const nextAvs: Record<string, number> = { ...avs };
  for (const u of living) {
    nextAvs[u.uid] = Math.max(0, (avs[u.uid] ?? 10000 / u.spd) - minAv);
  }
  const activeUnit = living.find((u) => u.uid === activeUid)!;
  nextAvs[activeUid] = 10000 / Math.max(40, activeUnit.spd);

  return { activeUid, nextAvs };
}

function computeUpcomingTimeline(
  units: CombatUnit[],
  avs: Record<string, number>,
  currentUid: string | null,
  count = 7
): ActionPreviewItem[] {
  const living = units.filter((u) => u.hp > 0);
  if (living.length === 0) return [];

  const simAvs: Record<string, number> = { ...avs };
  const result: ActionPreviewItem[] = [];

  if (currentUid) {
    const cur = living.find((u) => u.uid === currentUid);
    if (cur) {
      result.push({
        uid: cur.uid,
        name: cur.name,
        side: cur.side,
        element: cur.element,
        sourceId: cur.sourceId,
        isCurrent: true,
      });
    }
  }

  while (result.length < count) {
    let minAv = Infinity;
    let pick = living[0];
    for (const u of living) {
      const av = simAvs[u.uid] ?? 10000 / u.spd;
      if (av < minAv) {
        minAv = av;
        pick = u;
      }
    }
    for (const u of living) {
      simAvs[u.uid] = Math.max(0, (simAvs[u.uid] ?? 10000 / u.spd) - minAv);
    }
    simAvs[pick.uid] = 10000 / Math.max(40, pick.spd);
    result.push({
      uid: pick.uid,
      name: pick.name,
      side: pick.side,
      element: pick.element,
      sourceId: pick.sourceId,
      isCurrent: false,
    });
  }

  return result;
}

export const BattleArena: React.FC<BattleArenaProps> = ({
  save,
  onVictoryRewards,
  onNavigateTab,
}) => {
  const [phase, setPhase] = useState<BattlePhase>('LOBBY');
  const [selectedChapter, setSelectedChapter] = useState<number>(
    Math.ceil(save.highestUnlockedStage / 5)
  );
  const [activeStage, setActiveStage] = useState<StageDefinition>(STAGES[0]);
  const [units, setUnits] = useState<CombatUnit[]>([]);
  const [avs, setAvs] = useState<Record<string, number>>({});
  const [activeUid, setActiveUid] = useState<string | null>(null);
  const [selectedEnemyUid, setSelectedEnemyUid] = useState<string | null>(null);
  const [sp, setSp] = useState<number>(3);
  const [speedMult, setSpeedMult] = useState<1 | 2>(1);
  const [autoBattle, setAutoBattle] = useState<boolean>(false);
  const [battleLog, setBattleLog] = useState<string>('Click any enemy to target, then choose a skill!');
  const [cutInHero, setCutInHero] = useState<{
    heroId: string;
    skillName: string;
    element: CombatUnit['element'];
  } | null>(null);
  const [levelUpSummary, setLevelUpSummary] = useState<
    Array<{ heroId: string; oldLevel: number; newLevel: number }>
  >([]);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const battleTokenRef = useRef<number>(0);
  const phaseRef = useRef<BattlePhase>(phase);
  phaseRef.current = phase;
  const speedRef = useRef<1 | 2>(speedMult);
  speedRef.current = speedMult;
  const autoRef = useRef<boolean>(autoBattle);
  autoRef.current = autoBattle;

  // Imperative VFX & Animation refs for crisp 60fps Canvas loop
  const vfxRef = useRef<{
    particles: PixelParticle[];
    projectiles: PixelProjectile[];
    popups: CanvasPopup[];
    slashes: SlashEffect[];
    bolts: LightningBolt[];
    dashOffsets: Record<string, number>;
    hurtTimers: Record<string, number>;
    shakeX: number;
    shakeY: number;
    shakeMag: number;
    hitStopFrames: number;
    vignetteAlpha: number;
  }>({
    particles: [],
    projectiles: [],
    popups: [],
    slashes: [],
    bolts: [],
    dashOffsets: {},
    hurtTimers: {},
    shakeX: 0,
    shakeY: 0,
    shakeMag: 0,
    hitStopFrames: 0,
    vignetteAlpha: 0,
  });

  const stateRef = useRef({
    units,
    avs,
    activeUid,
    selectedEnemyUid,
    sp,
    activeStage,
    phase,
  });
  stateRef.current = { units, avs, activeUid, selectedEnemyUid, sp, activeStage, phase };

  useEffect(() => {
    return () => {
      battleTokenRef.current += 1;
    };
  }, []);

  // === VFX SPAWN HELPERS ===
  const spawnBurstParticles = useCallback(
    (x: number, y: number, color: string, count: number, kind: PixelParticle['kind'] = 'square') => {
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 1.6 + Math.random() * 4.2;
        vfxRef.current.particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: kind === 'plus' ? -1.4 - Math.random() * 1.8 : Math.sin(angle) * speed - 1.2,
          size: kind === 'plus' ? 6 : 4 + Math.floor(Math.random() * 4),
          color,
          life: 24 + Math.floor(Math.random() * 16),
          maxLife: 40,
          kind,
        });
      }
    },
    []
  );

  const spawnCanvasPopup = useCallback(
    (x: number, y: number, text: string, color: string, scale = 1) => {
      vfxRef.current.popups.push({
        x,
        y: y - 54,
        vy: -1.45,
        text,
        color,
        scale,
        life: 54,
        maxLife: 54,
      });
    },
    []
  );

  const triggerSkillVfx = useCallback(
    (
      attacker: CombatUnit,
      targets: CombatUnit[],
      vfxType: SkillVfxType,
      isHeavy = false
    ) => {
      const aPos = getUnitPosition(attacker);
      vfxRef.current.dashOffsets[attacker.uid] = attacker.side === 'player' ? 38 : -38;

      if (isHeavy) {
        vfxRef.current.hitStopFrames = 5;
        vfxRef.current.shakeMag = 10;
      } else {
        vfxRef.current.shakeMag = 4;
      }

      targets.forEach((t) => {
        const tPos = getUnitPosition(t);
        if (vfxType === 'fireball') {
          vfxRef.current.projectiles.push({
            x: aPos.x,
            y: aPos.y - 24,
            tx: tPos.x,
            ty: tPos.y - 24,
            progress: 0,
            speed: 0.12 * speedRef.current,
            color: '#fb923c',
            trailColor: '#fde047',
            vfxType: 'fireball',
          });
        } else if (vfxType === 'lightning') {
          vfxRef.current.bolts.push({
            x: tPos.x,
            y: tPos.y - 20,
            color: '#fde047',
            life: 20,
            maxLife: 20,
          });
          spawnBurstParticles(tPos.x, tPos.y - 22, '#fef08a', 14);
        } else if (vfxType === 'water') {
          vfxRef.current.projectiles.push({
            x: aPos.x,
            y: aPos.y - 22,
            tx: tPos.x,
            ty: tPos.y - 22,
            progress: 0,
            speed: 0.13 * speedRef.current,
            color: '#38bdf8',
            trailColor: '#bae6fd',
            vfxType: 'water',
          });
        } else if (vfxType === 'nature') {
          vfxRef.current.projectiles.push({
            x: aPos.x,
            y: aPos.y - 24,
            tx: tPos.x,
            ty: tPos.y - 24,
            progress: 0,
            speed: 0.13 * speedRef.current,
            color: '#34d399',
            trailColor: '#bef264',
            vfxType: 'nature',
          });
        } else if (vfxType === 'heal') {
          spawnBurstParticles(tPos.x, tPos.y - 16, '#4ade80', 10, 'plus');
          spawnBurstParticles(tPos.x, tPos.y - 24, '#fde047', 8, 'square');
        } else if (vfxType === 'shield') {
          spawnBurstParticles(tPos.x, tPos.y - 22, '#38bdf8', 14, 'square');
        } else {
          // Slash
          vfxRef.current.slashes.push({
            x: tPos.x,
            y: tPos.y - 24,
            color: ELEMENT_INFO[attacker.element].hex,
            life: 14,
            maxLife: 14,
            angle: attacker.side === 'player' ? -0.6 : 0.6,
          });
          spawnBurstParticles(tPos.x, tPos.y - 24, '#ffffff', 10);
        }
      });
    },
    [spawnBurstParticles]
  );

  // === MAIN 60FPS CANVAS RENDER LOOP ===
  useEffect(() => {
    if (phase === 'LOBBY') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let tick = 0;

    const renderFrame = () => {
      const vfx = vfxRef.current;

      if (vfx.hitStopFrames > 0) {
        vfx.hitStopFrames -= 1;
        rafId = window.requestAnimationFrame(renderFrame);
        return;
      }

      tick += 1;
      const {
        units: curUnits,
        activeUid: curActiveUid,
        selectedEnemyUid: curSelUid,
        activeStage: curStage,
        phase: curPhase,
      } = stateRef.current;

      // Update screen shake
      if (vfx.shakeMag > 0.2) {
        vfx.shakeX = (Math.random() - 0.5) * vfx.shakeMag * 2;
        vfx.shakeY = (Math.random() - 0.5) * vfx.shakeMag * 2;
        vfx.shakeMag *= 0.82;
      } else {
        vfx.shakeX = 0;
        vfx.shakeY = 0;
        vfx.shakeMag = 0;
      }

      ctx.save();
      ctx.imageSmoothingEnabled = false;
      ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
      ctx.translate(Math.round(vfx.shakeX), Math.round(vfx.shakeY));

      // 1. Chapter Pixel Background
      drawChapterPixelBackground(ctx, CANVAS_W, CANVAS_H, curStage.theme, tick);

      // 2. Dark Vignette during Ultimate
      if (vfx.vignetteAlpha > 0.01) {
        ctx.fillStyle = `rgba(5, 3, 15, ${vfx.vignetteAlpha})`;
        ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
        vfx.vignetteAlpha *= 0.94;
      }

      // 3. Draw Units sorted by Y for clean depth overlap
      const sortedUnits = [...curUnits].sort((a, b) => getUnitPosition(a).y - getUnitPosition(b).y);

      for (const u of sortedUnits) {
        const basePos = getUnitPosition(u);
        const dash = vfx.dashOffsets[u.uid] ?? 0;
        if (Math.abs(dash) > 0.5) {
          vfx.dashOffsets[u.uid] = dash * 0.78;
        } else {
          vfx.dashOffsets[u.uid] = 0;
        }

        const hurtTicks = vfx.hurtTimers[u.uid] ?? 0;
        if (hurtTicks > 0) vfx.hurtTimers[u.uid] = hurtTicks - 1;

        const ux = Math.round(basePos.x + dash);
        const uy = Math.round(basePos.y);
        const isDead = u.hp <= 0;

        // Active Turn Indicator Arrow
        if (u.uid === curActiveUid && !isDead && curPhase === 'PLAYER_INPUT') {
          const bounce = Math.round(Math.sin(tick * 0.15) * 4);
          ctx.fillStyle = '#fbbf24';
          ctx.fillRect(ux - 6, uy - 96 + bounce, 12, 4);
          ctx.fillRect(ux - 4, uy - 92 + bounce, 8, 4);
          ctx.fillRect(ux - 2, uy - 88 + bounce, 4, 4);
        }

        // Target Reticle around Selected Enemy
        if (u.side === 'enemy' && u.uid === curSelUid && !isDead) {
          const pulse = Math.floor(tick / 12) % 2 === 0 ? 0 : 3;
          const rSize = u.isBoss ? 46 : 38;
          ctx.fillStyle = '#fb7185';
          // 4 pixel corner brackets
          ctx.fillRect(ux - rSize - pulse, uy - 78 - pulse, 10, 4);
          ctx.fillRect(ux - rSize - pulse, uy - 78 - pulse, 4, 10);
          ctx.fillRect(ux + rSize - 10 + pulse, uy - 78 - pulse, 10, 4);
          ctx.fillRect(ux + rSize - 4 + pulse, uy - 78 - pulse, 4, 10);
          ctx.fillRect(ux - rSize - pulse, uy + 2 + pulse, 10, 4);
          ctx.fillRect(ux - rSize - pulse, uy - 4 + pulse, 4, 10);
          ctx.fillRect(ux + rSize - 10 + pulse, uy + 2 + pulse, 10, 4);
          ctx.fillRect(ux + rSize - 4 + pulse, uy - 4 + pulse, 4, 10);
        }

        if (u.side === 'player' && u.heroDef) {
          drawHeroPixelSprite(ctx, u.heroDef, ux, uy, 3.2, {
            tick,
            hurtFlash: hurtTicks > 0,
            dead: isDead,
            flipped: true,
            shielded: u.shield > 0,
          });
        } else if (u.side === 'enemy' && u.enemyDef) {
          drawEnemyPixelSprite(ctx, u.enemyDef, ux, uy, 3.2, {
            tick,
            hurtFlash: hurtTicks > 0,
            dead: isDead,
          });
        }

        // Pixel HP & Energy Bars under unit
        if (!isDead) {
          const barW = u.isBoss ? 86 : 68;
          const barX = Math.round(ux - barW / 2);
          const barY = uy + 6;
          const hpRatio = Math.max(0, Math.min(1, u.hp / u.maxHp));

          ctx.fillStyle = '#090714';
          ctx.fillRect(barX - 2, barY - 2, barW + 4, 11);
          ctx.fillStyle = '#1e293b';
          ctx.fillRect(barX, barY, barW, 7);
          ctx.fillStyle = u.side === 'player' ? '#4ade80' : '#fb7185';
          ctx.fillRect(barX, barY, Math.round(barW * hpRatio), 7);

          // Shield overlay stripe
          if (u.shield > 0) {
            const shieldRatio = Math.min(1, u.shield / u.maxHp);
            ctx.fillStyle = '#38bdf8';
            ctx.fillRect(barX, barY, Math.round(barW * shieldRatio), 3);
          }

          // Player Energy Bar
          if (u.side === 'player') {
            ctx.fillStyle = '#090714';
            ctx.fillRect(barX - 1, barY + 8, barW + 2, 5);
            ctx.fillStyle = u.energy >= 100 ? '#fde047' : '#38bdf8';
            ctx.fillRect(barX, barY + 9, Math.round((barW * u.energy) / 100), 3);
          }

          // Name & Status Text
          ctx.font = 'bold 11px "Press Start 2P", monospace';
          ctx.textAlign = 'center';
          ctx.fillStyle = '#090714';
          ctx.fillText(u.name, ux + 1, barY - 68);
          ctx.fillStyle = u.isBoss ? '#fde047' : '#f8fafc';
          ctx.fillText(u.name, ux, barY - 69);

          if (u.stunTurns > 0 || u.defDownTurns > 0 || u.atkUpTurns > 0) {
            const tags: string[] = [];
            if (u.stunTurns > 0) tags.push('STUN');
            if (u.defDownTurns > 0) tags.push('DEF-');
            if (u.atkUpTurns > 0) tags.push('ATK+');
            ctx.font = 'bold 9px "Press Start 2P", monospace';
            ctx.fillStyle = '#fde047';
            ctx.fillText(tags.join(' '), ux, barY + 23);
          }
        }
      }

      // 4. Update & Draw Projectiles (Fireballs, Water Waves, Nature Bolts)
      for (let i = vfx.projectiles.length - 1; i >= 0; i--) {
        const pr = vfx.projectiles[i];
        pr.progress += pr.speed;
        const cx = pr.x + (pr.tx - pr.x) * pr.progress;
        const cy = pr.y + (pr.ty - pr.y) * pr.progress - Math.sin(pr.progress * Math.PI) * 32;

        // Spawn trail pixels
        vfx.particles.push({
          x: cx + (Math.random() - 0.5) * 8,
          y: cy + (Math.random() - 0.5) * 8,
          vx: (Math.random() - 0.5) * 1.4,
          vy: (Math.random() - 0.5) * 1.4,
          size: 5,
          color: pr.trailColor,
          life: 14,
          maxLife: 14,
          kind: 'square',
        });

        ctx.fillStyle = '#090714';
        ctx.fillRect(Math.round(cx - 10), Math.round(cy - 10), 20, 20);
        ctx.fillStyle = pr.color;
        ctx.fillRect(Math.round(cx - 8), Math.round(cy - 8), 16, 16);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(Math.round(cx - 3), Math.round(cy - 3), 6, 6);

        if (pr.progress >= 1) {
          spawnBurstParticles(pr.tx, pr.ty, pr.color, 16);
          spawnBurstParticles(pr.tx, pr.ty, pr.trailColor, 8);
          vfx.projectiles.splice(i, 1);
        }
      }

      // 5. Draw Pixel Slashes
      for (let i = vfx.slashes.length - 1; i >= 0; i--) {
        const s = vfx.slashes[i];
        ctx.save();
        ctx.translate(s.x, s.y);
        ctx.rotate(s.angle);
        const w = 56 * (s.life / s.maxLife);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(-w / 2, -4, w, 8);
        ctx.fillStyle = s.color;
        ctx.fillRect(-w / 2 - 4, -2, w + 8, 4);
        ctx.restore();
        s.life -= 1;
        if (s.life <= 0) vfx.slashes.splice(i, 1);
      }

      // 6. Draw Descending Pixel Lightning Bolts
      for (let i = vfx.bolts.length - 1; i >= 0; i--) {
        const b = vfx.bolts[i];
        ctx.fillStyle = b.life % 2 === 0 ? '#ffffff' : b.color;
        let bx = b.x;
        for (let segY = 0; segY < b.y; segY += 24) {
          const nextBx = b.x + (Math.random() - 0.5) * 26;
          ctx.fillRect(Math.round(bx - 5), segY, 10, 26);
          bx = nextBx;
        }
        b.life -= 1;
        if (b.life <= 0) vfx.bolts.splice(i, 1);
      }

      // 7. Update & Draw Pixel Particles
      for (let i = vfx.particles.length - 1; i >= 0; i--) {
        const pt = vfx.particles[i];
        pt.x += pt.vx;
        pt.y += pt.vy;
        if (pt.kind !== 'plus') pt.vy += 0.14;
        pt.life -= 1;

        ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
        ctx.fillStyle = pt.color;
        if (pt.kind === 'plus') {
          ctx.fillRect(Math.round(pt.x - 2), Math.round(pt.y - 6), 4, 12);
          ctx.fillRect(Math.round(pt.x - 6), Math.round(pt.y - 2), 12, 4);
        } else {
          ctx.fillRect(Math.round(pt.x), Math.round(pt.y), pt.size, pt.size);
        }
        ctx.globalAlpha = 1;
        if (pt.life <= 0) vfx.particles.splice(i, 1);
      }

      // 8. Update & Draw Floating Pixel Damage Numbers
      for (let i = vfx.popups.length - 1; i >= 0; i--) {
        const pop = vfx.popups[i];
        pop.y += pop.vy;
        pop.vy *= 0.94;
        pop.life -= 1;

        ctx.save();
        ctx.globalAlpha = Math.min(1, pop.life / 16);
        const fontSize = Math.round(14 * pop.scale);
        ctx.font = `bold ${fontSize}px "Press Start 2P", monospace`;
        ctx.textAlign = 'center';
        ctx.fillStyle = '#090714';
        ctx.fillText(pop.text, Math.round(pop.x + 2), Math.round(pop.y + 2));
        ctx.fillStyle = pop.color;
        ctx.fillText(pop.text, Math.round(pop.x), Math.round(pop.y));
        ctx.restore();

        if (pop.life <= 0) vfx.popups.splice(i, 1);
      }

      ctx.restore();
      rafId = window.requestAnimationFrame(renderFrame);
    };

    rafId = window.requestAnimationFrame(renderFrame);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [phase, spawnBurstParticles]);

  const squadPower = useMemo(() => {
    return save.teamIds.reduce((acc, id) => {
      const hero = HERO_MAP[id];
      const st = save.ownedHeroes[id];
      if (!hero || !st) return acc;
      return acc + getHeroPower(hero, st.level, st.rank);
    }, 0);
  }, [save.ownedHeroes, save.teamIds]);

  const wait = useCallback((ms: number) => {
    return new Promise<void>((resolve) => {
      window.setTimeout(resolve, Math.round(ms / speedRef.current));
    });
  }, []);

  const applyDamageToUnit = (
    attacker: CombatUnit,
    defender: CombatUnit,
    multiplier: number
  ): {
    updatedDefender: CombatUnit;
    hpDamage: number;
    isCrit: boolean;
    relation: 'weak' | 'resist' | 'neutral';
  } => {
    const atkEff = attacker.atk * (attacker.atkUpTurns > 0 ? 1.3 : 1.0);
    const defEff = defender.def * (defender.defDownTurns > 0 ? 0.65 : 1.0);
    const { mult: elemMult, relation } = getElementMultiplier(attacker.element, defender.element);
    const isCrit = Math.random() < (attacker.side === 'player' ? 0.22 : 0.1);
    const critMult = isCrit ? 1.5 : 1.0;
    const variance = 0.94 + Math.random() * 0.12;

    const mitigation = 100 / (100 + defEff * 0.85);
    const rawDamage = Math.max(
      18,
      Math.round(atkEff * multiplier * mitigation * elemMult * critMult * variance)
    );

    const shieldAbsorbed = Math.min(defender.shield, rawDamage);
    const remainingDmg = rawDamage - shieldAbsorbed;
    const newHp = Math.max(0, defender.hp - remainingDmg);

    return {
      updatedDefender: {
        ...defender,
        shield: defender.shield - shieldAbsorbed,
        hp: newHp,
      },
      hpDamage: remainingDmg,
      isCrit,
      relation,
    };
  };

  const resolveNextTurn = useCallback(
    async (
      updatedUnits: CombatUnit[],
      currentAvs: Record<string, number>,
      token: number
    ) => {
      if (token !== battleTokenRef.current) return;

      const livingEnemies = updatedUnits.filter((u) => u.side === 'enemy' && u.hp > 0);
      const livingPlayers = updatedUnits.filter((u) => u.side === 'player' && u.hp > 0);

      if (livingEnemies.length === 0) {
        sfx.playVictory();
        const stage = stateRef.current.activeStage;
        const ups = onVictoryRewards(
          stage.id,
          stage.rewards.gems,
          stage.rewards.gold,
          stage.rewards.exp
        );
        setLevelUpSummary(ups);
        setPhase('VICTORY');
        setBattleLog(`Victory! Cleared ${stage.name}!`);
        return;
      }

      if (livingPlayers.length === 0) {
        sfx.playDefeat();
        setPhase('DEFEAT');
        setBattleLog('Your squad fainted! Level up heroes or summon stronger allies.');
        return;
      }

      if (!livingEnemies.some((e) => e.uid === stateRef.current.selectedEnemyUid)) {
        setSelectedEnemyUid(livingEnemies[0].uid);
      }

      const nextTurn = advanceToNextTurn(updatedUnits, currentAvs);
      if (!nextTurn) return;

      setAvs(nextTurn.nextAvs);
      setActiveUid(nextTurn.activeUid);

      const actingUnit = updatedUnits.find((u) => u.uid === nextTurn.activeUid)!;
      let workingUnits = updatedUnits.map((u) =>
        u.uid === actingUnit.uid
          ? {
              ...u,
              defDownTurns: Math.max(0, u.defDownTurns - 1),
              atkUpTurns: Math.max(0, u.atkUpTurns - 1),
            }
          : u
      );

      if (actingUnit.stunTurns > 0) {
        workingUnits = workingUnits.map((u) =>
          u.uid === actingUnit.uid ? { ...u, stunTurns: u.stunTurns - 1 } : u
        );
        setUnits(workingUnits);
        setPhase('ANIMATING');
        setBattleLog(`${actingUnit.name} is Stunned and skips their turn!`);
        const pos = getUnitPosition(actingUnit);
        spawnCanvasPopup(pos.x, pos.y, 'STUNNED!', '#e879f9', 0.95);
        await wait(600);
        if (token !== battleTokenRef.current) return;
        await resolveNextTurn(workingUnits, nextTurn.nextAvs, token);
        return;
      }

      setUnits(workingUnits);
      if (actingUnit.side === 'player') {
        setBattleLog(`${actingUnit.name}'s turn!`);
        setPhase('PLAYER_INPUT');
      } else {
        setPhase('ANIMATING');
        await executeEnemyTurn(actingUnit, workingUnits, nextTurn.nextAvs, token);
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [onVictoryRewards, spawnCanvasPopup, wait]
  );

  const executeEnemyTurn = async (
    enemy: CombatUnit,
    currentUnits: CombatUnit[],
    currentAvs: Record<string, number>,
    token: number
  ) => {
    if (token !== battleTokenRef.current) return;
    await wait(340);
    if (token !== battleTokenRef.current) return;

    const livingPlayers = currentUnits.filter((u) => u.side === 'player' && u.hp > 0);
    if (livingPlayers.length === 0) {
      await resolveNextTurn(currentUnits, currentAvs, token);
      return;
    }

    const useSpecial = enemy.cooldownCounter >= 2;
    const enemyDef = enemy.enemyDef!;
    const sortedTargets = [...livingPlayers].sort((a, b) => {
      const aWeak = getElementMultiplier(enemy.element, a.element).relation === 'weak' ? -0.35 : 0;
      const bWeak = getElementMultiplier(enemy.element, b.element).relation === 'weak' ? -0.35 : 0;
      return a.hp / a.maxHp + aWeak - (b.hp / b.maxHp + bWeak);
    });
    const primaryTarget = sortedTargets[0];

    let nextUnits = currentUnits.map((u) =>
      u.uid === enemy.uid
        ? { ...u, cooldownCounter: useSpecial ? 0 : u.cooldownCounter + 1 }
        : u
    );

    if (useSpecial && enemyDef.skillType === 'aoe') {
      sfx.playMagicExplosion();
      setBattleLog(`${enemy.name} unleashes ${enemyDef.skillName}!`);
      const vfxKind: SkillVfxType =
        enemy.element === 'Fire' ? 'fireball' : enemy.element === 'Water' ? 'water' : 'nature';
      triggerSkillVfx(enemy, livingPlayers, vfxKind, true);
      await wait(240);
      nextUnits = nextUnits.map((u) => {
        if (u.side !== 'player' || u.hp <= 0) return u;
        vfxRef.current.hurtTimers[u.uid] = 10;
        const res = applyDamageToUnit(enemy, u, 0.85);
        const pos = getUnitPosition(u);
        spawnCanvasPopup(
          pos.x,
          pos.y,
          res.hpDamage > 0 ? (res.isCrit ? `CRIT -${res.hpDamage}` : `-${res.hpDamage}`) : 'BLOCKED',
          res.isCrit ? '#fde047' : res.hpDamage === 0 ? '#38bdf8' : '#fb7185',
          res.isCrit ? 1.2 : 1
        );
        return { ...res.updatedDefender, energy: Math.min(100, res.updatedDefender.energy + 12) };
      });
      setUnits(nextUnits);
      await wait(340);
    } else {
      const hits = useSpecial && enemyDef.skillType === 'multi_hit' ? 2 : 1;
      const mult = useSpecial ? (hits === 2 ? 0.68 : 1.25) : 0.95;
      setBattleLog(
        useSpecial
          ? `${enemy.name} uses ${enemyDef.skillName} on ${primaryTarget.name}!`
          : `${enemy.name} strikes ${primaryTarget.name}!`
      );

      let updatedTarget = primaryTarget;
      for (let h = 0; h < hits; h++) {
        if (updatedTarget.hp <= 0) break;
        sfx.playAttackSlash();
        triggerSkillVfx(enemy, [updatedTarget], 'slash', useSpecial);
        await wait(140);
        vfxRef.current.hurtTimers[updatedTarget.uid] = 9;
        const res = applyDamageToUnit(enemy, updatedTarget, mult);
        updatedTarget = {
          ...res.updatedDefender,
          energy: Math.min(100, res.updatedDefender.energy + 12),
        };
        const pos = getUnitPosition(updatedTarget);
        spawnCanvasPopup(
          pos.x + h * 14,
          pos.y - h * 12,
          res.hpDamage > 0 ? (res.isCrit ? `CRIT -${res.hpDamage}` : `-${res.hpDamage}`) : 'SHIELD!',
          res.isCrit ? '#fde047' : res.hpDamage === 0 ? '#38bdf8' : '#ffffff',
          res.isCrit ? 1.2 : 1
        );
        nextUnits = nextUnits.map((u) => (u.uid === updatedTarget.uid ? updatedTarget : u));
        setUnits(nextUnits);
        await wait(180);
      }

      if (useSpecial && updatedTarget.hp > 0) {
        const pos = getUnitPosition(updatedTarget);
        if (enemyDef.skillType === 'heavy_stun' && Math.random() < 0.55) {
          updatedTarget = { ...updatedTarget, stunTurns: 1 };
          spawnCanvasPopup(pos.x, pos.y - 20, 'STUN!', '#e879f9', 0.95);
        } else if (enemyDef.skillType === 'def_break') {
          updatedTarget = { ...updatedTarget, defDownTurns: 2 };
          spawnCanvasPopup(pos.x, pos.y - 20, 'DEF DOWN', '#fb923c', 0.9);
        }
        nextUnits = nextUnits.map((u) => (u.uid === updatedTarget.uid ? updatedTarget : u));
        setUnits(nextUnits);
      }
    }

    if (token !== battleTokenRef.current) return;
    await wait(240);
    await resolveNextTurn(nextUnits, currentAvs, token);
  };

  const executePlayerSkill = useCallback(
    async (slot: 1 | 2 | 3) => {
      if (phaseRef.current !== 'PLAYER_INPUT') return;
      const {
        units: curUnits,
        avs: curAvs,
        activeUid: curUid,
        selectedEnemyUid: selEnemy,
        sp: curSp,
      } = stateRef.current;

      const actor = curUnits.find((u) => u.uid === curUid);
      if (!actor || !actor.heroDef || actor.side !== 'player') return;

      const skill: HeroSkill =
        slot === 1 ? actor.heroDef.skill1 : slot === 2 ? actor.heroDef.skill2 : actor.heroDef.skill3;

      if (slot === 2 && curSp < (skill.spCost ?? 1)) return;
      if (slot === 3 && actor.energy < 100) return;

      const token = battleTokenRef.current;
      setPhase('ANIMATING');

      let nextSp = curSp;
      if (skill.spCost) nextSp = Math.max(0, nextSp - skill.spCost);
      if (skill.spGain) nextSp = Math.min(5, nextSp + skill.spGain);
      if (skill.bonusSpGain) nextSp = Math.min(5, nextSp + skill.bonusSpGain);
      setSp(nextSp);

      let nextUnits = curUnits.map((u) => {
        if (u.uid !== actor.uid) return u;
        const nextEnergy =
          slot === 3 ? 0 : Math.min(100, u.energy + (skill.energyGain ?? 0));
        return {
          ...u,
          energy: nextEnergy,
          atkUpTurns: skill.applyBuff === 'atk_up' ? 2 : u.atkUpTurns,
        };
      });

      if (skill.applyBuff === 'atk_up') {
        const pos = getUnitPosition(actor);
        spawnCanvasPopup(pos.x, pos.y - 18, 'ATK UP!', '#fde047', 0.95);
      }

      // Dramatic Ultimate Cut-in + Vignette + Hit-stop
      if (slot === 3) {
        sfx.playUltimateTrigger();
        vfxRef.current.vignetteAlpha = 0.65;
        setCutInHero({
          heroId: actor.sourceId,
          skillName: skill.name,
          element: actor.element,
        });
        setBattleLog(`${actor.name} activates ULTIMATE: ${skill.name}!`);
        await wait(1150);
        if (token !== battleTokenRef.current) return;
        setCutInHero(null);
      } else {
        setBattleLog(`${actor.name} uses ${skill.name}!`);
      }

      const livingEnemies = nextUnits.filter((u) => u.side === 'enemy' && u.hp > 0);
      const primaryEnemy =
        livingEnemies.find((e) => e.uid === selEnemy) ?? livingEnemies[0];

      if (skill.targetType === 'all_allies' || skill.targetType === 'lowest_ally') {
        if (skill.vfxType === 'shield') sfx.playShieldBuff();
        else sfx.playHealSparkle();

        const livingAllies = nextUnits.filter((u) => u.side === 'player' && u.hp > 0);
        const lowestAlly = [...livingAllies].sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)[0];
        const affectedAllies =
          skill.targetType === 'lowest_ally' ? [lowestAlly] : livingAllies;

        triggerSkillVfx(actor, affectedAllies, skill.vfxType, slot === 3);
        await wait(240);

        nextUnits = nextUnits.map((u) => {
          if (u.side !== 'player' || u.hp <= 0) return u;
          if (skill.targetType === 'lowest_ally' && u.uid !== lowestAlly.uid) return u;
          const healAmt = Math.round(actor.atk * skill.powerMultiplier);
          const shieldAmt = skill.shieldMultiplier
            ? Math.round(actor.atk * skill.shieldMultiplier)
            : 0;
          const pos = getUnitPosition(u);
          if (healAmt > 0) spawnCanvasPopup(pos.x, pos.y, `+${healAmt}`, '#4ade80', 1.05);
          if (shieldAmt > 0) {
            spawnCanvasPopup(pos.x, pos.y - 20, `SHIELD +${shieldAmt}`, '#38bdf8', 0.85);
          }
          return {
            ...u,
            hp: Math.min(u.maxHp, u.hp + healAmt),
            shield: Math.max(u.shield, shieldAmt),
          };
        });
        setUnits(nextUnits);
        await wait(340);
      } else if (skill.targetType === 'all_enemies') {
        const hitCount = skill.hits ?? 1;
        for (let h = 0; h < hitCount; h++) {
          const aliveNow = nextUnits.filter((u) => u.side === 'enemy' && u.hp > 0);
          if (aliveNow.length === 0) break;

          if (skill.vfxType === 'lightning') sfx.playLightningZap();
          else sfx.playMagicExplosion();

          triggerSkillVfx(actor, aliveNow, skill.vfxType, slot === 3 || h === hitCount - 1);
          await wait(240);

          nextUnits = nextUnits.map((u) => {
            if (u.side !== 'enemy' || u.hp <= 0) return u;
            vfxRef.current.hurtTimers[u.uid] = 10;
            const res = applyDamageToUnit(actor, u, skill.powerMultiplier / hitCount);
            let updated = res.updatedDefender;
            const pos = getUnitPosition(u);
            if (
              h === hitCount - 1 &&
              updated.hp > 0 &&
              skill.applyDebuff &&
              Math.random() <= (skill.debuffChance ?? 1)
            ) {
              if (skill.applyDebuff === 'stun') {
                updated = { ...updated, stunTurns: 1 };
                spawnCanvasPopup(pos.x, pos.y - 22, 'STUN!', '#e879f9', 0.95);
              } else if (skill.applyDebuff === 'def_down') {
                updated = { ...updated, defDownTurns: 2 };
                spawnCanvasPopup(pos.x, pos.y - 22, 'DEF DOWN', '#fb923c', 0.9);
              }
            }
            const label = res.isCrit
              ? `CRIT! -${res.hpDamage}`
              : res.relation === 'weak'
                ? `WEAK -${res.hpDamage}`
                : `-${res.hpDamage}`;
            spawnCanvasPopup(
              pos.x + h * 10,
              pos.y - h * 10,
              label,
              res.isCrit ? '#fde047' : res.relation === 'weak' ? '#fb923c' : '#ffffff',
              res.isCrit ? 1.25 : 1.0
            );
            return updated;
          });
          setUnits(nextUnits);
          await wait(260);
        }
      } else if (primaryEnemy) {
        const hitCount = skill.hits ?? 1;
        let updated = primaryEnemy;
        for (let h = 0; h < hitCount; h++) {
          if (updated.hp <= 0) break;
          if (skill.vfxType === 'lightning') sfx.playLightningZap();
          else if (skill.vfxType === 'slash') sfx.playAttackSlash();
          else sfx.playMagicExplosion();

          triggerSkillVfx(actor, [updated], skill.vfxType, slot === 3 || h === hitCount - 1);
          await wait(210);

          vfxRef.current.hurtTimers[updated.uid] = 10;
          const res = applyDamageToUnit(actor, updated, skill.powerMultiplier / hitCount);
          updated = res.updatedDefender;
          const pos = getUnitPosition(updated);
          const label = res.isCrit
            ? `CRIT! -${res.hpDamage}`
            : res.relation === 'weak'
              ? `WEAK -${res.hpDamage}`
              : `-${res.hpDamage}`;
          spawnCanvasPopup(
            pos.x + h * 14,
            pos.y - h * 14,
            label,
            res.isCrit ? '#fde047' : res.relation === 'weak' ? '#fb923c' : '#ffffff',
            res.isCrit ? 1.28 : 1.0
          );

          if (
            h === hitCount - 1 &&
            updated.hp > 0 &&
            skill.applyDebuff &&
            Math.random() <= (skill.debuffChance ?? 1)
          ) {
            if (skill.applyDebuff === 'stun') {
              updated = { ...updated, stunTurns: 1 };
              spawnCanvasPopup(pos.x, pos.y - 24, 'STUN!', '#e879f9', 0.95);
            } else if (skill.applyDebuff === 'def_down') {
              updated = { ...updated, defDownTurns: 2 };
              spawnCanvasPopup(pos.x, pos.y - 24, 'DEF DOWN', '#fb923c', 0.9);
            }
          }

          nextUnits = nextUnits.map((u) => (u.uid === updated.uid ? updated : u));
          setUnits(nextUnits);
          await wait(190);
        }
      }

      if (token !== battleTokenRef.current) return;
      await wait(220);
      await resolveNextTurn(nextUnits, curAvs, token);
    },
    [resolveNextTurn, spawnCanvasPopup, triggerSkillVfx, wait]
  );

  const startStage = useCallback(
    (stage: StageDefinition) => {
      sfx.playUiClick();
      battleTokenRef.current += 1;
      vfxRef.current = {
        particles: [],
        projectiles: [],
        popups: [],
        slashes: [],
        bolts: [],
        dashOffsets: {},
        hurtTimers: {},
        shakeX: 0,
        shakeY: 0,
        shakeMag: 0,
        hitStopFrames: 0,
        vignetteAlpha: 0,
      };
      const { units: initUnits, avs: initAvs } = buildInitialUnits(save, stage);
      const firstTurn = advanceToNextTurn(initUnits, initAvs);
      const firstEnemy = initUnits.find((u) => u.side === 'enemy');

      setActiveStage(stage);
      setUnits(initUnits);
      setSp(3);
      setCutInHero(null);
      setLevelUpSummary([]);
      setSelectedEnemyUid(firstEnemy ? firstEnemy.uid : null);

      if (firstTurn) {
        setAvs(firstTurn.nextAvs);
        setActiveUid(firstTurn.activeUid);
        const firstUnit = initUnits.find((u) => u.uid === firstTurn.activeUid);
        setBattleLog(`${firstUnit?.name ?? 'Hero'} opens the battle!`);
        if (firstUnit?.side === 'player') {
          setPhase('PLAYER_INPUT');
        } else if (firstUnit) {
          setPhase('ANIMATING');
          const token = battleTokenRef.current;
          window.setTimeout(() => {
            if (token === battleTokenRef.current) {
              executeEnemyTurn(firstUnit, initUnits, firstTurn.nextAvs, token);
            }
          }, 350);
        }
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [save]
  );

  // Auto-Battle Hook
  useEffect(() => {
    if (phase !== 'PLAYER_INPUT' || !autoBattle) return;
    const actor = units.find((u) => u.uid === activeUid);
    if (!actor || !actor.heroDef) return;

    const timer = window.setTimeout(() => {
      if (!autoRef.current || phaseRef.current !== 'PLAYER_INPUT') return;
      if (actor.energy >= 100) {
        executePlayerSkill(3);
      } else {
        const isHealer =
          actor.heroDef!.skill2.targetType === 'all_allies' ||
          actor.heroDef!.skill2.targetType === 'lowest_ally';
        const injuredAlly = units.some((u) => u.side === 'player' && u.hp > 0 && u.hp < u.maxHp * 0.78);
        if (sp >= 1 && ((isHealer && injuredAlly) || (!isHealer && sp >= 2))) {
          executePlayerSkill(2);
        } else {
          executePlayerSkill(1);
        }
      }
    }, Math.round(380 / speedMult));

    return () => window.clearTimeout(timer);
  }, [activeUid, autoBattle, executePlayerSkill, phase, sp, speedMult, units]);

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const cx = ((e.clientX - rect.left) / rect.width) * CANVAS_W;
    const cy = ((e.clientY - rect.top) / rect.height) * CANVAS_H;

    const livingEnemies = units.filter((u) => u.side === 'enemy' && u.hp > 0);
    let closest: CombatUnit | null = null;
    let bestDist = 78;
    for (const enemy of livingEnemies) {
      const pos = getUnitPosition(enemy);
      const dist = Math.hypot(cx - pos.x, cy - (pos.y - 30));
      if (dist < bestDist) {
        bestDist = dist;
        closest = enemy;
      }
    }
    if (closest) {
      sfx.playTargetSelect();
      setSelectedEnemyUid(closest.uid);
    }
  };

  const timeline = useMemo(
    () => computeUpcomingTimeline(units, avs, activeUid, 7),
    [units, avs, activeUid]
  );

  const activeHeroUnit = units.find((u) => u.uid === activeUid && u.side === 'player');
  const chapterStages = STAGES.filter((s) => s.chapter === selectedChapter);

  // === STAGE SELECTOR (20 STAGES ACROSS 4 CHAPTERS) ===
  if (phase === 'LOBBY') {
    const chapterLabels = [
      { id: 1, title: 'Ch.1 Emerald Forest', badge: 'Stages 1–5' },
      { id: 2, title: 'Ch.2 Magma Cavern', badge: 'Stages 6–10' },
      { id: 3, title: 'Ch.3 Sunken Ruins', badge: 'Stages 11–15' },
      { id: 4, title: 'Ch.4 Demon Citadel', badge: 'Stages 16–20' },
    ];

    return (
      <div className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6">
        {/* Campaign Header */}
        <section className="pixel-panel flex flex-col justify-between gap-4 rounded-xl p-5 sm:flex-row sm:items-center">
          <div>
            <h1 className="font-pixel text-lg text-amber-300 sm:text-xl">
              20-STAGE PIXEL CAMPAIGN
            </h1>
            <p className="mt-2 font-vt text-xl text-slate-200">
              Element Advantage: <span className="text-rose-400">Fire</span> &gt;{' '}
              <span className="text-emerald-400">Nature</span> &gt;{' '}
              <span className="text-sky-400">Water</span> &gt;{' '}
              <span className="text-rose-400">Fire</span> (+35% DMG)
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <div className="text-right">
              <div className="font-pixel text-[10px] text-slate-400">SQUAD POWER</div>
              <div className="font-pixel text-lg text-amber-300 tabular-nums">
                {squadPower.toLocaleString()}
              </div>
            </div>
            <button
              onClick={() => {
                sfx.playUiClick();
                onNavigateTab('squad');
              }}
              className="pixel-btn rounded-lg bg-indigo-500 px-4 py-2.5 font-pixel text-[11px] text-white hover:brightness-110 whitespace-nowrap"
            >
              SQUAD
            </button>
          </div>
        </section>

        {/* Chapter Tabs */}
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {chapterLabels.map((ch) => {
            const firstStageOfChap = (ch.id - 1) * 5 + 1;
            const chapUnlocked = save.highestUnlockedStage >= firstStageOfChap;
            const active = selectedChapter === ch.id;
            return (
              <button
                key={ch.id}
                onClick={() => {
                  sfx.playUiClick();
                  setSelectedChapter(ch.id);
                }}
                className={`pixel-btn rounded-lg p-3 text-left transition ${
                  active
                    ? 'bg-amber-400 text-slate-950'
                    : chapUnlocked
                      ? 'bg-[#1c1836] text-slate-100 hover:bg-[#252047]'
                      : 'bg-[#131024] text-slate-400'
                }`}
              >
                <div className="font-pixel text-[10px] opacity-80">{ch.badge}</div>
                <div className="mt-1 text-sm font-extrabold">{ch.title}</div>
              </button>
            );
          })}
        </div>

        {/* Selected Chapter's 5 Stages */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {chapterStages.map((stage) => {
            const unlocked = stage.id <= save.highestUnlockedStage;
            const cleared = save.clearedStages.includes(stage.id);
            const featuredEnemy = stage.isBossStage ? stage.enemies[1] : stage.enemies[0];
            return (
              <div
                key={stage.id}
                className={`pixel-panel flex flex-col justify-between rounded-xl p-4 transition ${
                  !unlocked ? 'opacity-55' : ''
                } ${stage.isBossStage ? 'border-amber-400' : ''}`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 font-pixel text-[10px]">
                    <span className={stage.isBossStage ? 'text-amber-300' : 'text-sky-300'}>
                      {stage.isBossStage ? 'CHAPTER BOSS' : `STAGE ${stage.id}`}
                    </span>
                    <span className="text-slate-300 tabular-nums">
                      {cleared ? 'CLEARED' : `PWR ${stage.recommendedPower}`}
                    </span>
                  </div>

                  <div className="mt-3 flex items-center gap-3">
                    <div className="rounded-lg border-2 border-white/10 bg-[#0d0b1a] p-1">
                      <PixelSpriteCanvas enemy={featuredEnemy} size={60} animate={unlocked} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="text-base font-extrabold text-white">{stage.name}</h3>
                      <p className="mt-0.5 text-xs text-slate-300">{stage.subtitle}</p>
                    </div>
                  </div>

                  <div className="mt-3 flex items-center gap-2 text-xs text-slate-300">
                    <span className="font-bold text-slate-400">Enemies:</span>
                    {stage.enemies.map((e) => (
                      <span key={e.id} className="inline-flex items-center gap-1" title={e.name}>
                        <ElementIcon element={e.element} size={14} />
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-4 border-t border-white/10 pt-3">
                  <div className="font-vt text-lg text-amber-200 tabular-nums">
                    +{stage.rewards.gems} Gems · +{stage.rewards.gold} Gold · +{stage.rewards.exp} EXP
                  </div>
                  <button
                    disabled={!unlocked}
                    onClick={() => startStage(stage)}
                    className={`pixel-btn mt-2 flex w-full items-center justify-center gap-2 rounded-lg px-4 py-2.5 font-pixel text-[11px] ${
                      unlocked
                        ? stage.isBossStage
                          ? 'bg-gradient-to-r from-amber-400 to-rose-500 text-slate-950 hover:brightness-110'
                          : 'bg-sky-400 text-slate-950 hover:brightness-110'
                        : 'cursor-not-allowed bg-slate-800 text-slate-500'
                    }`}
                  >
                    {unlocked ? (
                      <>
                        <Play className="h-3.5 w-3.5 fill-current" />
                        <span>{cleared ? 'FARM STAGE' : 'BATTLE'}</span>
                      </>
                    ) : (
                      <>
                        <Lock className="h-3.5 w-3.5" />
                        <span>LOCKED</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // === ACTIVE HTML5 CANVAS 3V3 BATTLEFIELD ===
  return (
    <div className="mx-auto max-w-6xl space-y-3 px-3 py-4 sm:px-6">
      {/* Turn Order Timeline & Controls */}
      <div className="pixel-panel flex flex-col gap-3 rounded-xl p-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0">
          <span className="font-pixel shrink-0 text-[10px] text-amber-300">TURN</span>
          <div className="flex items-center gap-1.5">
            {timeline.map((item, idx) => (
              <div
                key={`${item.uid}-${idx}`}
                className={`flex shrink-0 items-center gap-1.5 rounded border-2 px-2 py-1 text-xs font-bold ${
                  item.isCurrent
                    ? 'border-amber-400 bg-amber-400/20 text-amber-200'
                    : item.side === 'player'
                      ? 'border-sky-400/40 bg-sky-500/15 text-sky-100'
                      : 'border-rose-400/40 bg-rose-500/15 text-rose-100'
                }`}
              >
                <ElementIcon element={item.element} size={13} />
                <span className="max-w-[74px] truncate">{item.name}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <button
            onClick={() => {
              sfx.playUiClick();
              setSpeedMult((s) => (s === 1 ? 2 : 1));
            }}
            className={`pixel-btn inline-flex items-center gap-1 rounded px-3 py-1.5 font-pixel text-[10px] ${
              speedMult === 2 ? 'bg-amber-400 text-slate-950' : 'bg-[#252047] text-slate-100'
            }`}
          >
            <FastForward className="h-3.5 w-3.5" />
            <span>{speedMult}x</span>
          </button>

          <button
            onClick={() => {
              sfx.playUiClick();
              setAutoBattle((a) => !a);
            }}
            className={`pixel-btn inline-flex items-center gap-1 rounded px-3 py-1.5 font-pixel text-[10px] ${
              autoBattle ? 'bg-emerald-400 text-slate-950' : 'bg-[#252047] text-slate-100'
            }`}
          >
            <Zap className="h-3.5 w-3.5" />
            <span>{autoBattle ? 'AUTO ON' : 'AUTO'}</span>
          </button>

          <button
            onClick={() => {
              sfx.playUiClick();
              battleTokenRef.current += 1;
              setAutoBattle(false);
              setPhase('LOBBY');
            }}
            className="pixel-btn inline-flex items-center gap-1 rounded bg-rose-500 px-3 py-1.5 font-pixel text-[10px] text-white"
          >
            <Flag className="h-3.5 w-3.5" />
            <span>EXIT</span>
          </button>
        </div>
      </div>

      {/* Main Pixel Battlefield Canvas */}
      <div className="pixel-panel relative overflow-hidden rounded-xl bg-[#090714]">
        <div className="flex items-center justify-between border-b-2 border-[#3c366b] bg-[#141127] px-4 py-1.5 text-xs">
          <span className="font-pixel text-[10px] text-amber-200">{activeStage.name}</span>
          <span className="font-vt text-base text-slate-300">
            Click an enemy on the battlefield to switch target
          </span>
        </div>

        <canvas
          ref={canvasRef}
          width={CANVAS_W}
          height={CANVAS_H}
          onClick={handleCanvasClick}
          className="pixelated block h-auto w-full cursor-crosshair select-none"
        />

        {/* Ultimate Pixel Cut-In Banner */}
        {cutInHero && HERO_MAP[cutInHero.heroId] && (
          <div className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center overflow-hidden bg-black/45">
            <div className="animate-cutin flex w-full items-center justify-center gap-6 border-y-4 border-amber-300 bg-gradient-to-r from-[#1a0f3d] via-[#4c1d95] to-[#7c2d12] px-6 py-4 shadow-2xl">
              <PixelSpriteCanvas hero={HERO_MAP[cutInHero.heroId]} size={96} animate={false} />
              <div>
                <div className="font-pixel text-[11px] text-amber-300">ULTIMATE BURST!</div>
                <div className="mt-1 font-pixel text-lg text-white sm:text-2xl">
                  {cutInHero.skillName}
                </div>
                <div className={`mt-1 text-sm font-bold ${ELEMENT_INFO[cutInHero.element].textColor}`}>
                  {HERO_MAP[cutInHero.heroId].name} — {HERO_MAP[cutInHero.heroId].title}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Action Deck: SP Gauge & 3 Skills */}
      <div className="pixel-panel grid gap-3 rounded-xl p-4 lg:grid-cols-12 lg:items-center">
        <div className="space-y-2 lg:col-span-5">
          <div className="font-vt text-xl text-amber-100">{battleLog}</div>
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2">
              <span className="font-pixel text-[10px] text-sky-300">SP</span>
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((i) => (
                  <span
                    key={i}
                    className={`flex h-5 w-5 items-center justify-center border-2 text-[10px] font-black ${
                      i <= sp
                        ? 'border-amber-200 bg-amber-400 text-slate-950'
                        : 'border-slate-700 bg-slate-900 text-slate-600'
                    }`}
                  >
                    ★
                  </span>
                ))}
              </div>
              <span className="font-pixel text-[10px] text-amber-300 tabular-nums">{sp}/5</span>
            </div>

            {activeHeroUnit && (
              <span className="font-pixel text-[10px] text-sky-200 tabular-nums">
                ENG {activeHeroUnit.energy}%
              </span>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3 lg:col-span-7">
          {activeHeroUnit && activeHeroUnit.heroDef ? (
            <>
              <button
                disabled={phase !== 'PLAYER_INPUT'}
                onClick={() => executePlayerSkill(1)}
                className="pixel-btn flex flex-col justify-between rounded-lg bg-[#1d2b4d] p-3 text-left hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-45"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-sm font-extrabold text-white">
                    <Swords className="h-4 w-4 text-sky-300" />
                    {activeHeroUnit.heroDef.skill1.name}
                  </span>
                  <span className="font-pixel text-[9px] text-emerald-300">+1 SP</span>
                </div>
                <p className="mt-1 line-clamp-2 text-[11px] text-slate-200">
                  {activeHeroUnit.heroDef.skill1.description}
                </p>
              </button>

              <button
                disabled={phase !== 'PLAYER_INPUT' || sp < 1}
                onClick={() => executePlayerSkill(2)}
                className="pixel-btn flex flex-col justify-between rounded-lg bg-[#352059] p-3 text-left hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-45"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-sm font-extrabold text-white">
                    <Shield className="h-4 w-4 text-purple-300" />
                    {activeHeroUnit.heroDef.skill2.name}
                  </span>
                  <span className="font-pixel text-[9px] text-amber-300">-1 SP</span>
                </div>
                <p className="mt-1 line-clamp-2 text-[11px] text-slate-200">
                  {activeHeroUnit.heroDef.skill2.description}
                </p>
              </button>

              <button
                disabled={phase !== 'PLAYER_INPUT' || activeHeroUnit.energy < 100}
                onClick={() => executePlayerSkill(3)}
                className={`pixel-btn flex flex-col justify-between rounded-lg p-3 text-left hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-45 ${
                  activeHeroUnit.energy >= 100
                    ? 'bg-gradient-to-br from-amber-500 to-rose-600 text-slate-950'
                    : 'bg-[#1c1a33] text-slate-200'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-sm font-extrabold">
                    <Sparkles className="h-4 w-4" />
                    {activeHeroUnit.heroDef.skill3.name}
                  </span>
                  <span className="font-pixel text-[9px] tabular-nums">
                    {activeHeroUnit.energy >= 100 ? 'READY!' : `${activeHeroUnit.energy}%`}
                  </span>
                </div>
                <p className="mt-1 line-clamp-2 text-[11px] opacity-90">
                  {activeHeroUnit.heroDef.skill3.description}
                </p>
              </button>
            </>
          ) : (
            <div className="col-span-3 flex items-center justify-center py-4 font-pixel text-[11px] text-slate-400">
              {phase === 'ANIMATING' ? 'EXECUTING ACTION...' : 'BATTLE ENDED'}
            </div>
          )}
        </div>
      </div>

      {/* Victory / Defeat Modal */}
      {(phase === 'VICTORY' || phase === 'DEFEAT') && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-4">
          <div className="pixel-panel w-full max-w-md rounded-xl p-6 text-center">
            <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-lg border-2 border-amber-300/40 bg-amber-400/20 text-amber-300">
              {phase === 'VICTORY' ? (
                <Trophy className="h-8 w-8" />
              ) : (
                <RotateCcw className="h-8 w-8 text-rose-400" />
              )}
            </div>
            <h2 className="font-pixel text-xl text-white">
              {phase === 'VICTORY' ? 'STAGE CLEARED!' : 'SQUAD DEFEATED'}
            </h2>
            <p className="mt-2 font-vt text-xl text-slate-300">{activeStage.name}</p>

            {phase === 'VICTORY' ? (
              <div className="mt-4 space-y-2 rounded-lg border-2 border-white/10 bg-[#0d0b1a] p-4 text-sm">
                <div className="flex justify-between font-bold tabular-nums">
                  <span className="text-slate-300">Gems</span>
                  <span className="text-sky-300">+{activeStage.rewards.gems}</span>
                </div>
                <div className="flex justify-between font-bold tabular-nums">
                  <span className="text-slate-300">Gold</span>
                  <span className="text-amber-300">+{activeStage.rewards.gold}</span>
                </div>
                <div className="flex justify-between font-bold tabular-nums">
                  <span className="text-slate-300">Hero EXP</span>
                  <span className="text-emerald-300">+{activeStage.rewards.exp}</span>
                </div>
                {levelUpSummary.length > 0 && (
                  <div className="border-t border-white/10 pt-2 text-left text-xs text-amber-200">
                    {levelUpSummary.map((lu) => {
                      const h = HERO_MAP[lu.heroId];
                      return (
                        <div key={lu.heroId} className="font-bold">
                          <span className={getRarityTextClass(h.rarity)}>{h.name}</span> Lv.{lu.oldLevel} → Lv.{lu.newLevel}!
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            ) : (
              <p className="mt-4 text-sm text-slate-300">
                Summon stronger heroes or spend Gold in Squad to power up!
              </p>
            )}

            <div className="mt-6 flex flex-wrap justify-center gap-3">
              {phase === 'VICTORY' &&
                STAGES.find((s) => s.id === activeStage.id + 1) && (
                  <button
                    onClick={() => {
                      const next = STAGES.find((s) => s.id === activeStage.id + 1)!;
                      setSelectedChapter(next.chapter);
                      startStage(next);
                    }}
                    className="pixel-btn rounded-lg bg-amber-400 px-5 py-2.5 font-pixel text-[11px] text-slate-950 hover:brightness-110 whitespace-nowrap"
                  >
                    NEXT STAGE
                  </button>
                )}
              <button
                onClick={() => startStage(activeStage)}
                className="pixel-btn rounded-lg bg-sky-400 px-4 py-2.5 font-pixel text-[11px] text-slate-950 hover:brightness-110 whitespace-nowrap"
              >
                RETRY
              </button>
              <button
                onClick={() => {
                  sfx.playUiClick();
                  setAutoBattle(false);
                  setPhase('LOBBY');
                }}
                className="pixel-btn rounded-lg bg-[#252047] px-4 py-2.5 font-pixel text-[11px] text-white hover:brightness-110 whitespace-nowrap"
              >
                STAGES
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
