export type ElementType = 'Fire' | 'Nature' | 'Water';
export type Rarity = 'R' | 'SR' | 'SSR';
export type NavTab = 'arena' | 'summon' | 'squad';
export type ChapterTheme = 'forest' | 'magma' | 'ruins' | 'citadel';

export type SkillTargetType = 'single_enemy' | 'all_enemies' | 'all_allies' | 'lowest_ally';
export type SkillVfxType = 'slash' | 'fireball' | 'lightning' | 'water' | 'nature' | 'heal' | 'shield';

export interface HeroSkill {
  name: string;
  description: string;
  targetType: SkillTargetType;
  vfxType: SkillVfxType;
  hits?: number; // Multi-hit support
  powerMultiplier: number;
  shieldMultiplier?: number;
  spCost?: number;
  spGain?: number;
  energyGain?: number;
  applyDebuff?: 'stun' | 'def_down';
  debuffChance?: number;
  applyBuff?: 'atk_up';
  bonusSpGain?: number;
}

export interface HeroDefinition {
  id: string;
  name: string;
  title: string;
  role: string;
  rarity: Rarity;
  element: ElementType;
  baseHp: number;
  baseAtk: number;
  baseDef: number;
  baseSpd: number;
  hairColor: string;
  accentColor: string;
  outfitColor: string;
  skinTone: string;
  weaponType:
    | 'lance'
    | 'staff'
    | 'katana'
    | 'cannon'
    | 'shield'
    | 'harp'
    | 'daggers'
    | 'bow'
    | 'sword'
    | 'acorn'
    | 'trident'
    | 'wand';
  hairStyle:
    | 'twin_tails'
    | 'spiky'
    | 'bob'
    | 'braids'
    | 'helm'
    | 'ponytail'
    | 'messy'
    | 'hood'
    | 'curly'
    | 'long';
  skill1: HeroSkill;
  skill2: HeroSkill;
  skill3: HeroSkill;
}

export interface OwnedHeroState {
  level: number;
  exp: number;
  shards: number;
  rank: number; // 1 to 5
}

export interface EnemyDefinition {
  id: string;
  name: string;
  species: 'slime' | 'goblin' | 'sprite' | 'golem' | 'drake' | 'kraken' | 'hydra' | 'treant' | 'eclipse';
  element: ElementType;
  isBoss?: boolean;
  hp: number;
  atk: number;
  def: number;
  spd: number;
  colorPrimary: string;
  colorSecondary: string;
  skillName: string;
  skillType: 'aoe' | 'heavy_stun' | 'def_break' | 'multi_hit';
}

export interface StageDefinition {
  id: number;
  chapter: number;
  world: string;
  theme: ChapterTheme;
  name: string;
  subtitle: string;
  isBossStage: boolean;
  recommendedPower: number;
  enemies: EnemyDefinition[];
  rewards: {
    gems: number;
    gold: number;
    exp: number;
  };
}

export interface CombatUnit {
  uid: string;
  sourceId: string;
  side: 'player' | 'enemy';
  slotIndex: number; // 0, 1, 2
  name: string;
  title?: string;
  element: ElementType;
  rarity?: Rarity;
  isBoss?: boolean;
  level: number;
  rank: number;
  maxHp: number;
  hp: number;
  atk: number;
  def: number;
  spd: number;
  shield: number;
  energy: number;
  stunTurns: number;
  defDownTurns: number;
  atkUpTurns: number;
  cooldownCounter: number;
  heroDef?: HeroDefinition;
  enemyDef?: EnemyDefinition;
}

export interface SummonPullResult {
  hero: HeroDefinition;
  isNew: boolean;
  shardsGained: number;
  bonusGold: number;
}

export interface PlayerSaveData {
  gems: number;
  gold: number;
  ownedHeroes: Record<string, OwnedHeroState>;
  teamIds: [string, string, string];
  highestUnlockedStage: number;
  clearedStages: number[];
  muted: boolean;
}
