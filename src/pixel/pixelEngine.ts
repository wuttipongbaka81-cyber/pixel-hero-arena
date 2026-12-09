import { ElementType, EnemyDefinition, HeroDefinition } from '../types/game';

const OUTLINE = '#0a0814';

const ELEMENT_PALETTE: Record<ElementType, { aura: string; spark: string }> = {
  Fire: { aura: '#f43f5e', spark: '#fde047' },
  Nature: { aura: '#10b981', spark: '#bef264' },
  Water: { aura: '#0ea5e9', spark: '#bae6fd' },
};

function p(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string,
  ox: number,
  oy: number,
  px: number
) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(ox + x * px), Math.round(oy + y * px), Math.ceil(w * px), Math.ceil(h * px));
}

export function drawHeroPixelSprite(
  ctx: CanvasRenderingContext2D,
  hero: HeroDefinition,
  centerX: number,
  bottomY: number,
  pixelSize: number,
  options?: {
    tick?: number;
    hurtFlash?: boolean;
    dead?: boolean;
    flipped?: boolean;
    shielded?: boolean;
  }
) {
  ctx.save();
  ctx.imageSmoothingEnabled = false;

  const tick = options?.tick ?? 0;
  const bobY = options?.dead ? 3 : Math.floor(tick / 18) % 2; // 1-pixel retro breathing
  const ox = Math.round(centerX - 10 * pixelSize);
  const oy = Math.round(bottomY - 20 * pixelSize + bobY * pixelSize);

  if (options?.dead) {
    ctx.globalAlpha = 0.32;
  }

  // Ground shadow & elemental pixel aura
  const elem = ELEMENT_PALETTE[hero.element];
  ctx.fillStyle = 'rgba(8, 6, 18, 0.55)';
  ctx.fillRect(
    Math.round(centerX - 7 * pixelSize),
    Math.round(bottomY - 1 * pixelSize),
    Math.round(14 * pixelSize),
    Math.round(2 * pixelSize)
  );

  if (!options?.dead) {
    ctx.fillStyle = elem.aura;
    ctx.globalAlpha = 0.55;
    ctx.fillRect(
      Math.round(centerX - 6 * pixelSize),
      Math.round(bottomY - 1.5 * pixelSize),
      Math.round(12 * pixelSize),
      Math.round(1.5 * pixelSize)
    );
    ctx.globalAlpha = 1;
    // Floating pixel sparkles for SSR / SR
    if (hero.rarity !== 'R') {
      const spOffset = Math.floor(tick / 10) % 4;
      p(ctx, 2, 13 - spOffset, 1, 1, elem.spark, ox, oy, pixelSize);
      p(ctx, 17, 10 - ((spOffset + 2) % 4), 1, 1, elem.spark, ox, oy, pixelSize);
      if (hero.rarity === 'SSR') {
        p(ctx, 4, 4 + (spOffset % 2), 1, 1, '#fde047', ox, oy, pixelSize);
      }
    }
  }

  if (options?.flipped) {
    ctx.translate(centerX * 2, 0);
    ctx.scale(-1, 1);
  }

  const paint = (x: number, y: number, w: number, h: number, color: string) => {
    p(ctx, x, y, w, h, options?.hurtFlash ? '#ffffff' : color, ox, oy, pixelSize);
  };

  // Cape / Back Hair
  if (hero.rarity === 'SSR' || hero.id === 'bram' || hero.id === 'faye') {
    paint(4, 12, 10, 6, OUTLINE);
    paint(5, 12, 8, 5, hero.outfitColor);
  }
  if (hero.hairStyle === 'twin_tails') {
    paint(2, 6, 3, 7, OUTLINE);
    paint(15, 6, 3, 7, OUTLINE);
    paint(3, 7, 2, 5, hero.hairColor);
    paint(15, 7, 2, 5, hero.hairColor);
  } else if (hero.hairStyle === 'long') {
    paint(3, 5, 14, 10, OUTLINE);
    paint(4, 6, 12, 8, hero.hairColor);
  } else if (hero.hairStyle === 'ponytail') {
    paint(2, 6, 3, 5, OUTLINE);
    paint(3, 7, 2, 3, hero.hairColor);
  } else if (hero.hairStyle === 'braids') {
    paint(3, 7, 2, 7, OUTLINE);
    paint(15, 7, 2, 7, OUTLINE);
    paint(3, 8, 1, 5, hero.hairColor);
    paint(16, 8, 1, 5, hero.hairColor);
  }

  // Boots & Legs
  paint(6, 16, 3, 3, OUTLINE);
  paint(11, 16, 3, 3, OUTLINE);
  paint(7, 16, 2, 2, '#1e293b');
  paint(11, 16, 2, 2, '#1e293b');
  paint(6, 18, 3, 1, hero.accentColor);
  paint(11, 18, 3, 1, hero.accentColor);

  // Body / Armor Tunic
  paint(5, 11, 10, 6, OUTLINE);
  paint(6, 12, 8, 4, hero.outfitColor);
  paint(8, 12, 4, 2, hero.accentColor);
  paint(9, 13, 2, 1, elem.aura);

  // Arms
  paint(4, 12, 2, 3, OUTLINE);
  paint(14, 12, 2, 3, OUTLINE);
  paint(4, 13, 1, 2, hero.skinTone);
  paint(15, 13, 1, 2, hero.skinTone);

  // Chibi Head Outline & Face
  paint(4, 3, 12, 9, OUTLINE);
  paint(5, 4, 10, 7, hero.skinTone);

  // Rosy Cheeks
  paint(6, 9, 1, 1, '#fb7185');
  paint(13, 9, 1, 1, '#fb7185');

  // Expressive 16-bit Pixel Eyes
  paint(7, 7, 2, 2, '#111827');
  paint(11, 7, 2, 2, '#111827');
  paint(7, 7, 1, 1, '#ffffff');
  paint(11, 7, 1, 1, '#ffffff');
  paint(8, 8, 1, 1, hero.accentColor);
  paint(12, 8, 1, 1, hero.accentColor);

  // Hair / Helmets / Hoods
  if (hero.hairStyle === 'helm') {
    paint(4, 2, 12, 4, OUTLINE);
    paint(5, 3, 10, 3, '#64748b');
    paint(8, 1, 4, 2, '#84cc16');
  } else if (hero.hairStyle === 'hood') {
    paint(4, 2, 12, 5, OUTLINE);
    paint(5, 3, 10, 3, '#15803d');
    paint(5, 5, 2, 2, '#15803d');
    paint(13, 5, 2, 2, '#15803d');
    paint(9, 1, 2, 2, '#bef264');
  } else {
    paint(4, 2, 12, 4, OUTLINE);
    paint(5, 3, 10, 3, hero.hairColor);
    paint(5, 5, 2, 2, hero.hairColor);
    paint(13, 5, 2, 2, hero.hairColor);
    if (hero.hairStyle === 'spiky') {
      paint(6, 1, 2, 2, hero.hairColor);
      paint(9, 0, 2, 3, hero.hairColor);
      paint(12, 1, 2, 2, hero.hairColor);
    } else if (hero.hairStyle === 'curly') {
      paint(4, 3, 2, 3, hero.hairColor);
      paint(14, 3, 2, 3, hero.hairColor);
      paint(7, 2, 6, 2, hero.hairColor);
    }
  }

  // Signature Accessories
  if (hero.id === 'blazeia') {
    paint(3, 2, 2, 2, '#fbbf24');
    paint(15, 2, 2, 2, '#fbbf24');
  } else if (hero.id === 'aurelia') {
    paint(7, 2, 2, 1, '#f472b6');
    paint(11, 2, 2, 1, '#fde047');
  } else if (hero.id === 'vesper') {
    paint(6, 4, 3, 2, '#38bdf8');
    paint(11, 4, 3, 2, '#38bdf8');
  }

  // Held Pixel Weapon (Right side, x = 15..19)
  switch (hero.weaponType) {
    case 'sword':
      paint(16, 6, 2, 8, OUTLINE);
      paint(16, 7, 1, 6, '#e2e8f0');
      paint(15, 12, 3, 1, hero.accentColor);
      paint(16, 13, 1, 2, '#78350f');
      break;
    case 'lance':
      paint(16, 2, 2, 16, OUTLINE);
      paint(16, 5, 1, 12, '#cbd5e1');
      paint(16, 2, 2, 3, '#fb7185');
      paint(15, 5, 3, 1, hero.accentColor);
      break;
    case 'katana':
      paint(16, 4, 2, 10, OUTLINE);
      paint(17, 4, 1, 8, '#bae6fd');
      paint(15, 11, 3, 1, hero.accentColor);
      paint(16, 12, 1, 3, '#1e293b');
      break;
    case 'staff':
      paint(16, 5, 2, 13, OUTLINE);
      paint(16, 8, 1, 9, '#92400e');
      paint(15, 4, 3, 3, '#34d399');
      paint(16, 5, 1, 1, '#fef08a');
      break;
    case 'cannon':
      paint(14, 10, 6, 4, OUTLINE);
      paint(15, 11, 4, 2, '#64748b');
      paint(18, 10, 2, 4, hero.accentColor);
      paint(16, 11, 1, 1, '#fb923c');
      break;
    case 'shield':
      paint(14, 10, 4, 6, OUTLINE);
      paint(15, 11, 2, 4, '#65a30d');
      paint(15, 12, 2, 1, '#fef08a');
      break;
    case 'harp':
      paint(15, 8, 4, 6, OUTLINE);
      paint(16, 9, 2, 4, '#fde047');
      paint(16, 10, 1, 2, '#bae6fd');
      break;
    case 'daggers':
      paint(16, 9, 2, 5, OUTLINE);
      paint(16, 9, 1, 3, '#f43f5e');
      paint(2, 10, 2, 4, '#f43f5e');
      break;
    case 'bow':
      paint(16, 7, 2, 9, OUTLINE);
      paint(17, 8, 1, 7, '#a16207');
      paint(15, 11, 3, 1, '#bef264');
      break;
    case 'acorn':
      paint(16, 7, 2, 10, OUTLINE);
      paint(16, 10, 1, 6, '#78350f');
      paint(15, 6, 3, 3, '#a16207');
      paint(15, 5, 3, 1, '#4d7c0f');
      break;
    case 'trident':
      paint(16, 4, 2, 14, OUTLINE);
      paint(16, 7, 1, 10, '#0284c7');
      paint(15, 4, 3, 2, '#bae6fd');
      break;
    case 'wand':
      paint(16, 8, 2, 7, OUTLINE);
      paint(16, 10, 1, 4, '#f472b6');
      paint(15, 6, 3, 3, '#67e8f9');
      break;
  }

  // Pixel Shield Overlay
  if (options?.shielded && !options?.dead) {
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = Math.max(2, Math.round(pixelSize * 0.6));
    ctx.strokeRect(
      Math.round(ox + 1 * pixelSize),
      Math.round(oy + 1 * pixelSize),
      Math.round(18 * pixelSize),
      Math.round(18 * pixelSize)
    );
  }

  ctx.restore();
}

export function drawEnemyPixelSprite(
  ctx: CanvasRenderingContext2D,
  enemy: EnemyDefinition,
  centerX: number,
  bottomY: number,
  pixelSize: number,
  options?: {
    tick?: number;
    hurtFlash?: boolean;
    dead?: boolean;
  }
) {
  ctx.save();
  ctx.imageSmoothingEnabled = false;

  const scale = enemy.isBoss ? pixelSize * 1.25 : pixelSize;
  const tick = options?.tick ?? 0;
  const bobY = options?.dead ? 3 : Math.floor((tick + 8) / 18) % 2;
  const ox = Math.round(centerX - 10 * scale);
  const oy = Math.round(bottomY - 20 * scale + bobY * scale);

  if (options?.dead) {
    ctx.globalAlpha = 0.25;
  }

  const elem = ELEMENT_PALETTE[enemy.element];
  ctx.fillStyle = 'rgba(8, 6, 18, 0.6)';
  ctx.fillRect(
    Math.round(centerX - 8 * scale),
    Math.round(bottomY - 1 * scale),
    Math.round(16 * scale),
    Math.round(2 * scale)
  );
  if (!options?.dead) {
    ctx.fillStyle = elem.aura;
    ctx.globalAlpha = 0.5;
    ctx.fillRect(
      Math.round(centerX - 7 * scale),
      Math.round(bottomY - 1.5 * scale),
      Math.round(14 * scale),
      Math.round(1.5 * scale)
    );
    ctx.globalAlpha = 1;
  }

  const paint = (x: number, y: number, w: number, h: number, color: string) => {
    p(ctx, x, y, w, h, options?.hurtFlash ? '#ffffff' : color, ox, oy, scale);
  };

  if (enemy.species === 'slime') {
    paint(4, 9, 12, 9, OUTLINE);
    paint(5, 8, 10, 2, OUTLINE);
    paint(5, 10, 10, 7, enemy.colorPrimary);
    paint(6, 9, 8, 2, enemy.colorPrimary);
    paint(6, 10, 2, 2, '#ffffff');
    paint(7, 13, 2, 2, '#0f172a');
    paint(12, 13, 2, 2, '#0f172a');
  } else if (enemy.species === 'goblin') {
    paint(2, 6, 3, 2, enemy.colorPrimary);
    paint(15, 6, 3, 2, enemy.colorPrimary);
    paint(5, 5, 10, 7, OUTLINE);
    paint(6, 6, 8, 5, enemy.colorPrimary);
    paint(6, 12, 8, 6, enemy.colorSecondary);
    paint(7, 8, 2, 2, '#fef08a');
    paint(11, 8, 2, 2, '#fef08a');
    paint(2, 10, 2, 6, '#78350f');
  } else if (enemy.species === 'sprite') {
    paint(2, 8, 3, 4, elem.spark);
    paint(15, 8, 3, 4, elem.spark);
    paint(6, 5, 8, 11, OUTLINE);
    paint(7, 6, 6, 5, enemy.colorPrimary);
    paint(7, 11, 6, 5, enemy.colorSecondary);
    paint(8, 8, 1, 2, '#0f172a');
    paint(11, 8, 1, 2, '#0f172a');
  } else if (enemy.species === 'golem') {
    paint(3, 5, 14, 13, OUTLINE);
    paint(4, 6, 12, 11, enemy.colorSecondary);
    paint(5, 3, 10, 5, enemy.colorPrimary);
    paint(7, 5, 6, 2, '#0f172a');
    paint(8, 5, 1, 2, '#fde047');
    paint(11, 5, 1, 2, '#fde047');
    paint(8, 10, 4, 3, elem.aura);
  } else if (enemy.species === 'drake' || enemy.species === 'eclipse') {
    paint(1, 6, 4, 6, enemy.colorSecondary);
    paint(15, 6, 4, 6, enemy.colorSecondary);
    paint(5, 4, 10, 14, OUTLINE);
    paint(6, 5, 8, 6, enemy.colorPrimary);
    paint(6, 11, 8, 6, enemy.colorSecondary);
    paint(8, 12, 4, 4, enemy.species === 'eclipse' ? '#fde047' : '#fde68a');
    paint(7, 7, 2, 2, '#fde047');
    paint(11, 7, 2, 2, '#fde047');
    paint(5, 2, 2, 3, '#fbbf24');
    paint(13, 2, 2, 3, '#fbbf24');
  } else if (enemy.species === 'kraken') {
    paint(4, 4, 12, 11, OUTLINE);
    paint(5, 5, 10, 9, enemy.colorPrimary);
    paint(4, 15, 3, 3, enemy.colorSecondary);
    paint(8, 15, 4, 3, enemy.colorSecondary);
    paint(13, 15, 3, 3, enemy.colorSecondary);
    paint(7, 9, 2, 2, '#fef08a');
    paint(11, 9, 2, 2, '#fef08a');
  } else if (enemy.species === 'treant') {
    paint(3, 3, 14, 7, OUTLINE);
    paint(4, 4, 12, 5, enemy.colorPrimary);
    paint(5, 9, 10, 9, OUTLINE);
    paint(6, 10, 8, 7, enemy.colorSecondary);
    paint(7, 11, 2, 2, '#fde047');
    paint(11, 11, 2, 2, '#fde047');
    paint(2, 10, 3, 5, enemy.colorSecondary);
    paint(15, 10, 3, 5, enemy.colorSecondary);
  } else {
    // Hydra
    paint(2, 4, 4, 8, enemy.colorPrimary);
    paint(14, 4, 4, 8, enemy.colorPrimary);
    paint(5, 4, 10, 14, OUTLINE);
    paint(6, 5, 8, 12, enemy.colorSecondary);
    paint(7, 5, 6, 4, enemy.colorPrimary);
    paint(7, 7, 2, 1, '#fde047');
    paint(11, 7, 2, 1, '#fde047');
  }

  // Boss Golden Pixel Crown
  if (enemy.isBoss) {
    paint(6, 0, 8, 3, OUTLINE);
    paint(6, 1, 2, 2, '#fbbf24');
    paint(9, 0, 2, 3, '#fbbf24');
    paint(12, 1, 2, 2, '#fbbf24');
  }

  ctx.restore();
}
