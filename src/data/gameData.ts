import {
  ChapterTheme,
  ElementType,
  EnemyDefinition,
  HeroDefinition,
  PlayerSaveData,
  Rarity,
  StageDefinition,
} from '../types/game';

export const HEROES: HeroDefinition[] = [
  // === SSR HEROES (4) ===
  {
    id: 'blazeia',
    name: 'Blazeia',
    title: 'Ember Valkyrie',
    role: 'Pyro Striker',
    rarity: 'SSR',
    element: 'Fire',
    baseHp: 980,
    baseAtk: 178,
    baseDef: 84,
    baseSpd: 118,
    hairColor: '#ff4d6d',
    accentColor: '#fbbf24',
    outfitColor: '#9f1239',
    skinTone: '#ffe5d9',
    weaponType: 'lance',
    hairStyle: 'twin_tails',
    skill1: {
      name: 'Cinder Thrust',
      description: 'Deals 100% ATK Fire slash to one foe and restores +1 SP.',
      targetType: 'single_enemy',
      vfxType: 'slash',
      powerMultiplier: 1.0,
      spGain: 1,
      energyGain: 25,
    },
    skill2: {
      name: 'Solar Flare Nova',
      description: 'Launches pixel fireballs at all foes for 125% ATK Fire damage (1 SP).',
      targetType: 'all_enemies',
      vfxType: 'fireball',
      powerMultiplier: 1.25,
      spCost: 1,
      energyGain: 35,
    },
    skill3: {
      name: 'Cataclysmic Phoenix',
      description: 'Massive 215% ATK AoE Fire explosion + boosts own ATK for 2 turns!',
      targetType: 'all_enemies',
      vfxType: 'fireball',
      powerMultiplier: 2.15,
      applyBuff: 'atk_up',
    },
  },
  {
    id: 'aurelia',
    name: 'Aurelia',
    title: 'Blossom Archsage',
    role: 'Verdant Healer',
    rarity: 'SSR',
    element: 'Nature',
    baseHp: 1140,
    baseAtk: 145,
    baseDef: 96,
    baseSpd: 114,
    hairColor: '#34d399',
    accentColor: '#fde047',
    outfitColor: '#065f46',
    skinTone: '#fff0e6',
    weaponType: 'staff',
    hairStyle: 'long',
    skill1: {
      name: 'Petal Bolt',
      description: 'Deals 95% ATK Nature damage to one foe and restores +1 SP.',
      targetType: 'single_enemy',
      vfxType: 'nature',
      powerMultiplier: 0.95,
      spGain: 1,
      energyGain: 25,
    },
    skill2: {
      name: 'Verdant Sanctuary',
      description: 'Heals all allies for 120% ATK and grants a Shield (1 SP).',
      targetType: 'all_allies',
      vfxType: 'heal',
      powerMultiplier: 1.2,
      shieldMultiplier: 0.85,
      spCost: 1,
      energyGain: 35,
    },
    skill3: {
      name: "World Tree's Blessing",
      description: 'Massive 200% ATK Party Heal, strong Shield, and +2 SP!',
      targetType: 'all_allies',
      vfxType: 'heal',
      powerMultiplier: 2.0,
      shieldMultiplier: 1.35,
      bonusSpGain: 2,
    },
  },
  {
    id: 'kaito',
    name: 'Kaito',
    title: 'Tidal Shogun',
    role: 'Abyssal Breaker',
    rarity: 'SSR',
    element: 'Water',
    baseHp: 1050,
    baseAtk: 168,
    baseDef: 92,
    baseSpd: 124,
    hairColor: '#38bdf8',
    accentColor: '#e0f2fe',
    outfitColor: '#1e3a8a',
    skinTone: '#fde8dc',
    weaponType: 'katana',
    hairStyle: 'spiky',
    skill1: {
      name: 'Wave Slash',
      description: 'Deals 105% ATK Water slash to one foe and restores +1 SP.',
      targetType: 'single_enemy',
      vfxType: 'slash',
      powerMultiplier: 1.05,
      spGain: 1,
      energyGain: 25,
    },
    skill2: {
      name: 'Riptide Sever',
      description: '2-hit Water wave (175% ATK) + Defense Break for 2 turns (1 SP).',
      targetType: 'single_enemy',
      vfxType: 'water',
      hits: 2,
      powerMultiplier: 1.75,
      spCost: 1,
      energyGain: 35,
      applyDebuff: 'def_down',
      debuffChance: 1.0,
    },
    skill3: {
      name: 'Abyssal Tsunami',
      description: 'Crushes all enemies with tidal waves (195% ATK) & 75% Stun chance!',
      targetType: 'all_enemies',
      vfxType: 'water',
      powerMultiplier: 1.95,
      applyDebuff: 'stun',
      debuffChance: 0.75,
    },
  },
  {
    id: 'vesper',
    name: 'Vesper',
    title: 'Starforge Gunner',
    role: 'Blast Tactician',
    rarity: 'SSR',
    element: 'Fire',
    baseHp: 940,
    baseAtk: 184,
    baseDef: 78,
    baseSpd: 121,
    hairColor: '#fb923c',
    accentColor: '#fef08a',
    outfitColor: '#4c1d95',
    skinTone: '#ffe5d9',
    weaponType: 'cannon',
    hairStyle: 'braids',
    skill1: {
      name: 'Spark Shot',
      description: 'Fires an ember shot for 105% ATK Fire damage and restores +1 SP.',
      targetType: 'single_enemy',
      vfxType: 'fireball',
      powerMultiplier: 1.05,
      spGain: 1,
      energyGain: 25,
    },
    skill2: {
      name: 'Thunder Shell',
      description: 'Drops lightning for 160% ATK Fire damage + 100% Stun (1 SP).',
      targetType: 'single_enemy',
      vfxType: 'lightning',
      powerMultiplier: 1.6,
      spCost: 1,
      energyGain: 35,
      applyDebuff: 'stun',
      debuffChance: 1.0,
    },
    skill3: {
      name: 'Orbital Supernova',
      description: '3-hit starforge laser storm for 290% ATK + Defense Break!',
      targetType: 'single_enemy',
      vfxType: 'lightning',
      hits: 3,
      powerMultiplier: 2.9,
      applyDebuff: 'def_down',
      debuffChance: 1.0,
    },
  },

  // === SR HEROES (4) ===
  {
    id: 'bram',
    name: 'Bram',
    title: 'Oakheart Knight',
    role: 'Bastion Guard',
    rarity: 'SR',
    element: 'Nature',
    baseHp: 1220,
    baseAtk: 126,
    baseDef: 112,
    baseSpd: 96,
    hairColor: '#84cc16',
    accentColor: '#fef3c7',
    outfitColor: '#3f6212',
    skinTone: '#f5d0c5',
    weaponType: 'shield',
    hairStyle: 'helm',
    skill1: {
      name: 'Oak Bash',
      description: 'Strikes one foe for 95% ATK Nature damage and restores +1 SP.',
      targetType: 'single_enemy',
      vfxType: 'slash',
      powerMultiplier: 0.95,
      spGain: 1,
      energyGain: 25,
    },
    skill2: {
      name: 'Briar Aegis',
      description: 'Grants entire party a sturdy Shield (120% ATK) & light Heal (1 SP).',
      targetType: 'all_allies',
      vfxType: 'shield',
      powerMultiplier: 0.55,
      shieldMultiplier: 1.2,
      spCost: 1,
      energyGain: 35,
    },
    skill3: {
      name: 'Gaia Earthshatter',
      description: 'Thunderous Nature slam on all foes (165% ATK) with 65% Stun!',
      targetType: 'all_enemies',
      vfxType: 'lightning',
      powerMultiplier: 1.65,
      applyDebuff: 'stun',
      debuffChance: 0.65,
    },
  },
  {
    id: 'lyra',
    name: 'Lyra',
    title: 'Dewdrop Minstrel',
    role: 'Tide Singer',
    rarity: 'SR',
    element: 'Water',
    baseHp: 1020,
    baseAtk: 138,
    baseDef: 88,
    baseSpd: 116,
    hairColor: '#93c5fd',
    accentColor: '#f9a8d4',
    outfitColor: '#0369a1',
    skinTone: '#fff1eb',
    weaponType: 'harp',
    hairStyle: 'bob',
    skill1: {
      name: 'Ripple Chord',
      description: 'Deals 95% ATK Water damage to one foe and restores +1 SP.',
      targetType: 'single_enemy',
      vfxType: 'water',
      powerMultiplier: 0.95,
      spGain: 1,
      energyGain: 25,
    },
    skill2: {
      name: 'Mist Chorus',
      description: 'Heals all allies for 105% ATK + light Water Shield (1 SP).',
      targetType: 'all_allies',
      vfxType: 'heal',
      powerMultiplier: 1.05,
      shieldMultiplier: 0.55,
      spCost: 1,
      energyGain: 35,
    },
    skill3: {
      name: 'Glacial Symphony',
      description: 'Heals entire squad for 170% ATK and grants a strong Water Shield!',
      targetType: 'all_allies',
      vfxType: 'heal',
      powerMultiplier: 1.7,
      shieldMultiplier: 1.15,
    },
  },
  {
    id: 'kuro',
    name: 'Kuro',
    title: 'Ashblade Ninja',
    role: 'Crit Assassin',
    rarity: 'SR',
    element: 'Fire',
    baseHp: 890,
    baseAtk: 162,
    baseDef: 72,
    baseSpd: 129,
    hairColor: '#334155',
    accentColor: '#f43f5e',
    outfitColor: '#1e293b',
    skinTone: '#ffe5d9',
    weaponType: 'daggers',
    hairStyle: 'spiky',
    skill1: {
      name: 'Ember Kunai',
      description: 'Throws a flaming blade for 105% ATK Fire damage and gains +1 SP.',
      targetType: 'single_enemy',
      vfxType: 'slash',
      powerMultiplier: 1.05,
      spGain: 1,
      energyGain: 25,
    },
    skill2: {
      name: 'Flash Cinder',
      description: '2-hit Fire slash (155% ATK) with 85% Stun chance (1 SP).',
      targetType: 'single_enemy',
      vfxType: 'slash',
      hits: 2,
      powerMultiplier: 1.55,
      spCost: 1,
      energyGain: 35,
      applyDebuff: 'stun',
      debuffChance: 0.85,
    },
    skill3: {
      name: 'Inferno Mirage',
      description: '3-hit blazing combo (260% ATK) + Defense Break!',
      targetType: 'single_enemy',
      vfxType: 'fireball',
      hits: 3,
      powerMultiplier: 2.6,
      applyDebuff: 'def_down',
      debuffChance: 1.0,
    },
  },
  {
    id: 'faye',
    name: 'Faye',
    title: 'Fernwood Archer',
    role: 'Sylvan Ranger',
    rarity: 'SR',
    element: 'Nature',
    baseHp: 930,
    baseAtk: 156,
    baseDef: 79,
    baseSpd: 120,
    hairColor: '#4ade80',
    accentColor: '#fde047',
    outfitColor: '#166534',
    skinTone: '#fde8dc',
    weaponType: 'bow',
    hairStyle: 'ponytail',
    skill1: {
      name: 'Leaf Arrow',
      description: 'Fires an arrow for 100% ATK Nature damage and restores +1 SP.',
      targetType: 'single_enemy',
      vfxType: 'nature',
      powerMultiplier: 1.0,
      spGain: 1,
      energyGain: 25,
    },
    skill2: {
      name: 'Thorn Volley',
      description: '2-wave AoE arrows (105% ATK) with 75% Defense Break (1 SP).',
      targetType: 'all_enemies',
      vfxType: 'nature',
      hits: 2,
      powerMultiplier: 1.05,
      spCost: 1,
      energyGain: 35,
      applyDebuff: 'def_down',
      debuffChance: 0.75,
    },
    skill3: {
      name: 'Emerald Starfall',
      description: 'Piercing starlight arrow for 250% ATK + ATK Up!',
      targetType: 'single_enemy',
      vfxType: 'lightning',
      powerMultiplier: 2.5,
      applyBuff: 'atk_up',
    },
  },

  // === R HEROES (4) ===
  {
    id: 'pip',
    name: 'Pip',
    title: 'Hearth Squire',
    role: 'Brave Fighter',
    rarity: 'R',
    element: 'Fire',
    baseHp: 940,
    baseAtk: 136,
    baseDef: 82,
    baseSpd: 106,
    hairColor: '#f97316',
    accentColor: '#fde047',
    outfitColor: '#b91c1c',
    skinTone: '#ffe5d9',
    weaponType: 'sword',
    hairStyle: 'messy',
    skill1: {
      name: 'Spark Slash',
      description: 'Swings a blazing sword for 100% ATK Fire damage and gains +1 SP.',
      targetType: 'single_enemy',
      vfxType: 'slash',
      powerMultiplier: 1.0,
      spGain: 1,
      energyGain: 25,
    },
    skill2: {
      name: 'Flame Bash',
      description: 'Deals 155% ATK Fire damage and boosts own ATK (1 SP).',
      targetType: 'single_enemy',
      vfxType: 'fireball',
      powerMultiplier: 1.55,
      spCost: 1,
      energyGain: 35,
      applyBuff: 'atk_up',
    },
    skill3: {
      name: 'Brave Bonfire',
      description: '2-hit heroic Fire strike for 220% ATK!',
      targetType: 'single_enemy',
      vfxType: 'fireball',
      hits: 2,
      powerMultiplier: 2.2,
    },
  },
  {
    id: 'milo',
    name: 'Milo',
    title: 'Sprout Novice',
    role: 'Forest Mystic',
    rarity: 'R',
    element: 'Nature',
    baseHp: 990,
    baseAtk: 124,
    baseDef: 84,
    baseSpd: 104,
    hairColor: '#22c55e',
    accentColor: '#bef264',
    outfitColor: '#15803d',
    skinTone: '#fff0e6',
    weaponType: 'acorn',
    hairStyle: 'hood',
    skill1: {
      name: 'Acorn Tap',
      description: 'Deals 95% ATK Nature damage to one foe and restores +1 SP.',
      targetType: 'single_enemy',
      vfxType: 'nature',
      powerMultiplier: 0.95,
      spGain: 1,
      energyGain: 25,
    },
    skill2: {
      name: 'Dewdrop Balm',
      description: 'Heals lowest HP ally (165% ATK) and grants Shield (1 SP).',
      targetType: 'lowest_ally',
      vfxType: 'heal',
      powerMultiplier: 1.65,
      shieldMultiplier: 0.9,
      spCost: 1,
      energyGain: 35,
    },
    skill3: {
      name: 'Forest Sprout',
      description: 'Heals the entire party for 145% ATK + light Shield!',
      targetType: 'all_allies',
      vfxType: 'heal',
      powerMultiplier: 1.45,
      shieldMultiplier: 0.55,
    },
  },
  {
    id: 'sora',
    name: 'Sora',
    title: 'Brook Lancer',
    role: 'Tide Vanguard',
    rarity: 'R',
    element: 'Water',
    baseHp: 960,
    baseAtk: 134,
    baseDef: 85,
    baseSpd: 110,
    hairColor: '#2dd4bf',
    accentColor: '#bae6fd',
    outfitColor: '#0284c7',
    skinTone: '#ffe5d9',
    weaponType: 'trident',
    hairStyle: 'ponytail',
    skill1: {
      name: 'Brook Jab',
      description: 'Strikes for 100% ATK Water damage and restores +1 SP.',
      targetType: 'single_enemy',
      vfxType: 'slash',
      powerMultiplier: 1.0,
      spGain: 1,
      energyGain: 25,
    },
    skill2: {
      name: 'Jet Thrust',
      description: 'Deals 145% ATK Water damage and applies Defense Break (1 SP).',
      targetType: 'single_enemy',
      vfxType: 'water',
      powerMultiplier: 1.45,
      spCost: 1,
      energyGain: 35,
      applyDebuff: 'def_down',
      debuffChance: 1.0,
    },
    skill3: {
      name: 'Geyser Surge',
      description: '2-hit water pillar for 215% ATK single-target Water damage!',
      targetType: 'single_enemy',
      vfxType: 'water',
      hits: 2,
      powerMultiplier: 2.15,
    },
  },
  {
    id: 'nami',
    name: 'Nami',
    title: 'Bubble Apprentice',
    role: 'Coral Caster',
    rarity: 'R',
    element: 'Water',
    baseHp: 880,
    baseAtk: 140,
    baseDef: 76,
    baseSpd: 108,
    hairColor: '#67e8f9',
    accentColor: '#f472b6',
    outfitColor: '#0e7490',
    skinTone: '#fff0e6',
    weaponType: 'wand',
    hairStyle: 'curly',
    skill1: {
      name: 'Bubble Pop',
      description: 'Deals 95% ATK Water damage to one foe and restores +1 SP.',
      targetType: 'single_enemy',
      vfxType: 'water',
      powerMultiplier: 0.95,
      spGain: 1,
      energyGain: 25,
    },
    skill2: {
      name: 'Splash Burst',
      description: 'Hits all enemies with foaming waves for 100% ATK (1 SP).',
      targetType: 'all_enemies',
      vfxType: 'water',
      powerMultiplier: 1.0,
      spCost: 1,
      energyGain: 35,
    },
    skill3: {
      name: 'Tidal Bubble Storm',
      description: 'Deals 155% ATK AoE Water damage to all enemies!',
      targetType: 'all_enemies',
      vfxType: 'water',
      powerMultiplier: 1.55,
    },
  },
];

export const HERO_MAP: Record<string, HeroDefinition> = Object.fromEntries(
  HEROES.map((h) => [h.id, h])
);

export const ELEMENT_INFO: Record<
  ElementType,
  { label: string; beats: ElementType; weakTo: ElementType; textColor: string; hex: string }
> = {
  Fire: {
    label: 'Fire',
    beats: 'Nature',
    weakTo: 'Water',
    textColor: 'text-rose-400',
    hex: '#fb7185',
  },
  Nature: {
    label: 'Nature',
    beats: 'Water',
    weakTo: 'Fire',
    textColor: 'text-emerald-400',
    hex: '#34d399',
  },
  Water: {
    label: 'Water',
    beats: 'Fire',
    weakTo: 'Nature',
    textColor: 'text-sky-400',
    hex: '#38bdf8',
  },
};

export function getElementMultiplier(attacker: ElementType, defender: ElementType): {
  mult: number;
  relation: 'weak' | 'resist' | 'neutral';
} {
  if (ELEMENT_INFO[attacker].beats === defender) {
    return { mult: 1.35, relation: 'weak' };
  }
  if (ELEMENT_INFO[attacker].weakTo === defender) {
    return { mult: 0.78, relation: 'resist' };
  }
  return { mult: 1.0, relation: 'neutral' };
}

export function getHeroStats(hero: HeroDefinition, level: number, rank: number) {
  const lvlMult = 1 + (level - 1) * 0.11;
  const rankMult = 1 + (rank - 1) * 0.08;
  const total = lvlMult * rankMult;
  return {
    hp: Math.round(hero.baseHp * total),
    atk: Math.round(hero.baseAtk * total),
    def: Math.round(hero.baseDef * total),
    spd: Math.round(hero.baseSpd + Math.floor((level - 1) / 3) + (rank - 1) * 2),
  };
}

export function getHeroPower(hero: HeroDefinition, level: number, rank: number): number {
  const s = getHeroStats(hero, level, rank);
  return Math.round(s.hp * 0.45 + s.atk * 3.1 + s.def * 1.8 + s.spd * 2.2);
}

export function getLevelUpGoldCost(currentLevel: number): number {
  return currentLevel * 115;
}

export function getExpForNextLevel(currentLevel: number): number {
  return currentLevel * 95;
}

export const SHARDS_PER_RANK = 20;

export const RARITY_PULL_RATES: Record<Rarity, number> = {
  SSR: 0.08,
  SR: 0.27,
  R: 0.65,
};

export const DUPLICATE_SHARDS_BY_RARITY: Record<Rarity, number> = {
  R: 10,
  SR: 20,
  SSR: 40,
};

// Helper to build 20 balanced progressive stages across 4 themed chapters
function makeEnemy(
  id: string,
  name: string,
  species: EnemyDefinition['species'],
  element: ElementType,
  stageNum: number,
  roleScale: { hp?: number; atk?: number; def?: number; spd?: number },
  skillName: string,
  skillType: EnemyDefinition['skillType'],
  isBoss = false
): EnemyDefinition {
  const scale = 1 + (stageNum - 1) * 0.22;
  const paletteByElem: Record<ElementType, [string, string]> = {
    Fire: ['#fb7185', '#9f1239'],
    Nature: ['#4ade80', '#166534'],
    Water: ['#38bdf8', '#1e3a8a'],
  };
  const [c1, c2] =
    species === 'eclipse'
      ? ['#a855f7', '#3b0764']
      : species === 'treant'
        ? ['#22c55e', '#78350f']
        : paletteByElem[element];

  return {
    id: `${id}_${stageNum}`,
    name,
    species,
    element,
    isBoss,
    hp: Math.round((isBoss ? 1150 : 470) * scale * (roleScale.hp ?? 1)),
    atk: Math.round((isBoss ? 112 : 76) * (1 + (stageNum - 1) * 0.14) * (roleScale.atk ?? 1)),
    def: Math.round((isBoss ? 68 : 42) * (1 + (stageNum - 1) * 0.13) * (roleScale.def ?? 1)),
    spd: Math.round((isBoss ? 108 : 96) + stageNum * 1.4 + (roleScale.spd ?? 0)),
    colorPrimary: c1,
    colorSecondary: c2,
    skillName,
    skillType,
  };
}

const CHAPTER_META: Array<{
  chapter: number;
  world: string;
  theme: ChapterTheme;
  stages: Array<{ name: string; sub: string; enemies: (s: number) => EnemyDefinition[]; boss?: boolean }>;
}> = [
  {
    chapter: 1,
    world: 'Ch.1 Emerald Forest',
    theme: 'forest',
    stages: [
      {
        name: '1-1 Mossy Trail',
        sub: 'Bouncy meadow slimes block the forest entrance.',
        enemies: (s) => [
          makeEnemy('s1', 'Moss Slime', 'slime', 'Nature', s, {}, 'Goo Splash', 'aoe'),
          makeEnemy('s2', 'Dew Slime', 'slime', 'Water', s, { hp: 1.08 }, 'Bubble Bump', 'def_break'),
          makeEnemy('s3', 'Spark Slime', 'slime', 'Fire', s, { atk: 1.05 }, 'Ember Pop', 'aoe'),
        ],
      },
      {
        name: '1-2 Woodland Camp',
        sub: 'Forest goblins ambush travelers near the bridge.',
        enemies: (s) => [
          makeEnemy('g1', 'Goblin Scout', 'goblin', 'Nature', s, { spd: 8 }, 'Club Bonk', 'heavy_stun'),
          makeEnemy('sp1', 'Leaf Sprite', 'sprite', 'Nature', s, {}, 'Razor Leaf', 'aoe'),
          makeEnemy('g2', 'Torch Goblin', 'goblin', 'Fire', s, { atk: 1.08 }, 'Torch Toss', 'def_break'),
        ],
      },
      {
        name: '1-3 Whispering Glade',
        sub: 'Swift sprites weave illusions beneath ancient oaks.',
        enemies: (s) => [
          makeEnemy('sp2', 'Brook Sprite', 'sprite', 'Water', s, { spd: 10 }, 'Mist Bolt', 'def_break'),
          makeEnemy('go1', 'Oak Golem', 'golem', 'Nature', s, { hp: 1.28, def: 1.2 }, 'Bark Slam', 'heavy_stun'),
          makeEnemy('sp3', 'Briar Sprite', 'sprite', 'Nature', s, {}, 'Thorn Storm', 'aoe'),
        ],
      },
      {
        name: '1-4 Elder Grove',
        sub: 'Guardians of the canopy brace for an assault.',
        enemies: (s) => [
          makeEnemy('go2', 'Moss Guardian', 'golem', 'Nature', s, { hp: 1.25 }, 'Quake Fist', 'heavy_stun'),
          makeEnemy('hy1', 'Vine Hydra', 'hydra', 'Nature', s, { hp: 1.15, atk: 1.1 }, 'Twin Bite', 'multi_hit'),
          makeEnemy('s4', 'Sap Slime', 'slime', 'Water', s, {}, 'Acid Goo', 'def_break'),
        ],
      },
      {
        name: '1-5 Boss: Elder Treant King',
        sub: 'Chapter 1 Boss! Defeat the towering heartwood monarch.',
        boss: true,
        enemies: (s) => [
          makeEnemy('sp4', 'Canopy Pixie', 'sprite', 'Nature', s, {}, 'Pollen Burst', 'def_break'),
          makeEnemy('boss1', 'Elder Treant King', 'treant', 'Nature', s, { hp: 1.22, atk: 1.1 }, 'Root Apocalypse', 'aoe', true),
          makeEnemy('s5', 'Amber Slime', 'slime', 'Fire', s, {}, 'Sap Splash', 'heavy_stun'),
        ],
      },
    ],
  },
  {
    chapter: 2,
    world: 'Ch.2 Magma Cavern',
    theme: 'magma',
    stages: [
      {
        name: '2-1 Ash Tunnels',
        sub: 'Volcanic heat rises from deep beneath the mountain.',
        enemies: (s) => [
          makeEnemy('m1', 'Cinder Slime', 'slime', 'Fire', s, {}, 'Magma Spit', 'aoe'),
          makeEnemy('m2', 'Pyre Goblin', 'goblin', 'Fire', s, { atk: 1.1 }, 'Flame Cleaver', 'def_break'),
          makeEnemy('m3', 'Basalt Imp', 'sprite', 'Fire', s, { spd: 8 }, 'Ash Spark', 'heavy_stun'),
        ],
      },
      {
        name: '2-2 Basalt Bridge',
        sub: 'Armored lava golems guard the molten crossing.',
        enemies: (s) => [
          makeEnemy('m4', 'Lava Golem', 'golem', 'Fire', s, { hp: 1.3, def: 1.25 }, 'Molten Smash', 'heavy_stun'),
          makeEnemy('m5', 'Pyre Drake', 'drake', 'Fire', s, { atk: 1.12 }, 'Cinder Breath', 'aoe'),
          makeEnemy('m6', 'Steam Slime', 'slime', 'Water', s, {}, 'Boil Burst', 'def_break'),
        ],
      },
      {
        name: '2-3 Forge of Sparks',
        sub: 'Drakes nest atop glowing obsidian pillars.',
        enemies: (s) => [
          makeEnemy('m7', 'Ember Wyvern', 'drake', 'Fire', s, { spd: 10 }, 'Wing Flare', 'multi_hit'),
          makeEnemy('m8', 'Obsidian Titan', 'golem', 'Fire', s, { hp: 1.25 }, 'Crater Stomp', 'heavy_stun'),
          makeEnemy('m9', 'Sulfur Sprite', 'sprite', 'Nature', s, {}, 'Toxic Cloud', 'def_break'),
        ],
      },
      {
        name: '2-4 Caldera Gate',
        sub: 'The Magma King’s elite drakes bar the throne.',
        enemies: (s) => [
          makeEnemy('m10', 'Blaze Hydra', 'hydra', 'Fire', s, { atk: 1.15 }, 'Triple Fang', 'multi_hit'),
          makeEnemy('m11', 'Scorch Golem', 'golem', 'Fire', s, { hp: 1.28 }, 'Volcanic Fist', 'heavy_stun'),
          makeEnemy('m12', 'Flare Sprite', 'sprite', 'Fire', s, {}, 'Solar Spark', 'aoe'),
        ],
      },
      {
        name: '2-5 Boss: Inferno Magma King',
        sub: 'Chapter 2 Boss! Survive his blazing Hellfire Eruption.',
        boss: true,
        enemies: (s) => [
          makeEnemy('m13', 'Cinder Guard', 'golem', 'Fire', s, {}, 'Shield Slam', 'heavy_stun'),
          makeEnemy('boss2', 'Inferno Magma King', 'drake', 'Fire', s, { hp: 1.28, atk: 1.15 }, 'Hellfire Eruption', 'aoe', true),
          makeEnemy('m14', 'Obsidian Imp', 'goblin', 'Fire', s, {}, 'Armor Melt', 'def_break'),
        ],
      },
    ],
  },
  {
    chapter: 3,
    world: 'Ch.3 Sunken Ruins',
    theme: 'ruins',
    stages: [
      {
        name: '3-1 Coral Steps',
        sub: 'Descend into the luminous underwater citadel.',
        enemies: (s) => [
          makeEnemy('r1', 'Tide Slime', 'slime', 'Water', s, {}, 'Tidal Pop', 'aoe'),
          makeEnemy('r2', 'Coral Sentinel', 'golem', 'Water', s, { hp: 1.25 }, 'Reef Crush', 'heavy_stun'),
          makeEnemy('r3', 'Frost Wisp', 'sprite', 'Water', s, { spd: 10 }, 'Ice Shard', 'def_break'),
        ],
      },
      {
        name: '3-2 Pearl Atrium',
        sub: 'Ancient sea spirits patrol the flooded halls.',
        enemies: (s) => [
          makeEnemy('r4', 'Sea Kraken', 'kraken', 'Water', s, { atk: 1.12 }, 'Tentacle Whip', 'multi_hit'),
          makeEnemy('r5', 'Kelp Hydra', 'hydra', 'Nature', s, { hp: 1.18 }, 'Tangle Bite', 'def_break'),
          makeEnemy('r6', 'Bubble Sprite', 'sprite', 'Water', s, {}, 'Foam Wave', 'aoe'),
        ],
      },
      {
        name: '3-3 Trench Archway',
        sub: 'Crushing pressure empowers the abyssal beasts.',
        enemies: (s) => [
          makeEnemy('r7', 'Abyssal Drake', 'drake', 'Water', s, { atk: 1.14 }, 'Riptide Breath', 'aoe'),
          makeEnemy('r8', 'Shell Titan', 'golem', 'Water', s, { hp: 1.32, def: 1.2 }, 'Anchor Slam', 'heavy_stun'),
          makeEnemy('r9', 'Ink Squid', 'kraken', 'Water', s, { spd: 9 }, 'Ink Jet', 'def_break'),
        ],
      },
      {
        name: '3-4 Trident Vault',
        sub: 'Only the Leviathan’s royal guard remains.',
        enemies: (s) => [
          makeEnemy('r10', 'Glacial Hydra', 'hydra', 'Water', s, { hp: 1.2 }, 'Frost Barrage', 'multi_hit'),
          makeEnemy('r11', 'Pearl Guardian', 'golem', 'Nature', s, { hp: 1.26 }, 'Crystal Bash', 'heavy_stun'),
          makeEnemy('r12', 'Tide Wyvern', 'drake', 'Water', s, {}, 'Surge Bolt', 'def_break'),
        ],
      },
      {
        name: '3-5 Boss: Abyssal Leviathan',
        sub: 'Chapter 3 Boss! Master the waves against the Kraken King.',
        boss: true,
        enemies: (s) => [
          makeEnemy('r13', 'Pearl Sprite', 'sprite', 'Water', s, {}, 'Sea Spray', 'def_break'),
          makeEnemy('boss3', 'Abyssal Leviathan', 'kraken', 'Water', s, { hp: 1.32, atk: 1.16 }, 'Maelstrom Crush', 'aoe', true),
          makeEnemy('r14', 'Coral Golem', 'golem', 'Nature', s, {}, 'Shell Tackle', 'heavy_stun'),
        ],
      },
    ],
  },
  {
    chapter: 4,
    world: 'Ch.4 Demon Citadel',
    theme: 'citadel',
    stages: [
      {
        name: '4-1 Bloodmoon Gate',
        sub: 'Cross the obsidian threshold into the Demon Citadel.',
        enemies: (s) => [
          makeEnemy('d1', 'Shadow Goblin', 'goblin', 'Fire', s, { atk: 1.14 }, 'Hex Slash', 'def_break'),
          makeEnemy('d2', 'Void Slime', 'slime', 'Water', s, { hp: 1.2 }, 'Dark Surge', 'aoe'),
          makeEnemy('d3', 'Cursed Sprite', 'sprite', 'Nature', s, { spd: 12 }, 'Blight Bolt', 'heavy_stun'),
        ],
      },
      {
        name: '4-2 Obsidian Spire',
        sub: 'Corrupted dragons circle the crimson moon.',
        enemies: (s) => [
          makeEnemy('d4', 'Dread Wyvern', 'drake', 'Fire', s, { atk: 1.18 }, 'Shadow Flame', 'aoe'),
          makeEnemy('d5', 'Rune Golem', 'golem', 'Nature', s, { hp: 1.32 }, 'Sigil Smash', 'heavy_stun'),
          makeEnemy('d6', 'Abyss Squid', 'kraken', 'Water', s, {}, 'Void Lash', 'multi_hit'),
        ],
      },
      {
        name: '4-3 Hall of Shadows',
        sub: 'Three-headed hydras guard the inner sanctum.',
        enemies: (s) => [
          makeEnemy('d7', 'Chaos Hydra', 'hydra', 'Fire', s, { atk: 1.18 }, 'Infernal Bite', 'multi_hit'),
          makeEnemy('d8', 'Tide Demon', 'kraken', 'Water', s, { hp: 1.25 }, 'Abyssal Wave', 'def_break'),
          makeEnemy('d9', 'Blight Treant', 'treant', 'Nature', s, { hp: 1.3 }, 'Curse Roots', 'heavy_stun'),
        ],
      },
      {
        name: '4-4 Throne Approach',
        sub: 'The Overlord’s champions make their final stand.',
        enemies: (s) => [
          makeEnemy('d10', 'Eclipse Drake', 'drake', 'Fire', s, { atk: 1.2 }, 'Meteor Wing', 'aoe'),
          makeEnemy('d11', 'Citadel Colossus', 'golem', 'Water', s, { hp: 1.35 }, 'Iron Crusher', 'heavy_stun'),
          makeEnemy('d12', 'Nether Hydra', 'hydra', 'Nature', s, { atk: 1.16 }, 'Venom Volley', 'def_break'),
        ],
      },
      {
        name: '4-5 Final Boss: Demon Lord Eclipse',
        sub: 'Final Chapter Boss! Vanquish the celestial dragon of the Blood Moon.',
        boss: true,
        enemies: (s) => [
          makeEnemy('d13', 'Starlight Kraken', 'kraken', 'Water', s, {}, 'Astral Ink', 'def_break'),
          makeEnemy('boss4', 'Demon Lord Eclipse', 'eclipse', 'Fire', s, { hp: 1.45, atk: 1.22 }, 'Starfall Apocalypse', 'aoe', true),
          makeEnemy('d14', 'Doom Hydra', 'hydra', 'Nature', s, {}, 'Shadow Bind', 'heavy_stun'),
        ],
      },
    ],
  },
];

export const STAGES: StageDefinition[] = CHAPTER_META.flatMap((chap) =>
  chap.stages.map((st, idx) => {
    const id = (chap.chapter - 1) * 5 + idx + 1;
    const isBoss = Boolean(st.boss);
    return {
      id,
      chapter: chap.chapter,
      world: chap.world,
      theme: chap.theme,
      name: st.name,
      subtitle: st.sub,
      isBossStage: isBoss,
      recommendedPower: Math.round(2400 + (id - 1) * 620 + (isBoss ? 450 : 0)),
      enemies: st.enemies(id),
      rewards: {
        gems: isBoss ? 320 + chap.chapter * 120 : 120 + id * 15,
        gold: isBoss ? 900 + chap.chapter * 450 : 400 + id * 95,
        exp: isBoss ? 220 + chap.chapter * 130 : 100 + id * 32,
      },
    };
  })
);

export const DEFAULT_SAVE_DATA: PlayerSaveData = {
  gems: 1600,
  gold: 2500,
  ownedHeroes: {
    pip: { level: 3, exp: 0, shards: 0, rank: 1 },
    milo: { level: 3, exp: 0, shards: 0, rank: 1 },
    sora: { level: 3, exp: 0, shards: 0, rank: 1 },
  },
  teamIds: ['pip', 'milo', 'sora'],
  highestUnlockedStage: 1,
  clearedStages: [],
  muted: false,
};
