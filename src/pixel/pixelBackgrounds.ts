import { ChapterTheme } from '../types/game';

export function drawChapterPixelBackground(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  theme: ChapterTheme,
  tick: number
) {
  ctx.save();
  ctx.imageSmoothingEnabled = false;

  const px = 4; // Crisp 4px pixel grid blocks for retro scenic backdrop

  if (theme === 'forest') {
    // Emerald Forest: Twilight forest sky + misty canopy + mossy stone floor
    ctx.fillStyle = '#132a2e';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#1a3a3a';
    ctx.fillRect(0, 60, w, 140);
    // Distant pixel mountain / trees
    for (let x = 0; x < w; x += 48) {
      const treeH = 95 + ((x * 17) % 45);
      ctx.fillStyle = '#0f2924';
      ctx.fillRect(x, 220 - treeH, 40, treeH);
      ctx.fillStyle = '#14532d';
      ctx.fillRect(x - 6, 200 - treeH, 52, 44);
      ctx.fillStyle = '#22c55e';
      ctx.fillRect(x + 4, 204 - treeH, 24, 8);
    }
    // Grassy Arena Floor
    ctx.fillStyle = '#166534';
    ctx.fillRect(0, 250, w, h - 250);
    ctx.fillStyle = '#15803d';
    ctx.fillRect(0, 250, w, 12);
    // Stepping stone tiles
    ctx.fillStyle = '#334155';
    for (let i = 0; i < 6; i++) {
      ctx.fillRect(80 + i * 145, 315 + (i % 2) * 18, 64, 16);
    }
    // Floating firefly pixels
    for (let i = 0; i < 14; i++) {
      const fx = ((i * 73 + tick * 0.4) % w);
      const fy = 90 + ((i * 41) % 160) + Math.round(Math.sin(tick * 0.05 + i) * 6);
      ctx.fillStyle = i % 2 === 0 ? '#bef264' : '#fde047';
      ctx.fillRect(Math.round(fx / px) * px, Math.round(fy / px) * px, px, px);
    }
  } else if (theme === 'magma') {
    // Magma Cavern: Deep volcanic red sky, basalt pillars, lava river & obsidian floor
    ctx.fillStyle = '#1e0b14';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#3b0d1b';
    ctx.fillRect(0, 80, w, 160);
    // Stalactites & Lava Falls
    for (let x = 20; x < w; x += 110) {
      ctx.fillStyle = '#27121b';
      ctx.fillRect(x, 0, 36, 70 + (x % 30));
    }
    // Glowing Lava Falls in back
    const lavaPulse = Math.floor(tick / 8) % 2;
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(190, 40, 28, 210);
    ctx.fillRect(720, 30, 36, 220);
    ctx.fillStyle = lavaPulse ? '#f97316' : '#facc15';
    ctx.fillRect(198, 40 + lavaPulse * 12, 12, 195);
    ctx.fillRect(730, 30 + lavaPulse * 16, 14, 205);

    // Obsidian Stone Floor
    ctx.fillStyle = '#291a24';
    ctx.fillRect(0, 250, w, h - 250);
    ctx.fillStyle = '#991b1b';
    ctx.fillRect(0, 250, w, 8);
    // Rising ember pixels
    for (let i = 0; i < 18; i++) {
      const fx = (i * 59 + Math.round(Math.sin(tick * 0.04 + i) * 12)) % w;
      const fy = 260 - ((tick * 1.3 + i * 37) % 220);
      ctx.fillStyle = i % 3 === 0 ? '#fde047' : '#fb923c';
      ctx.fillRect(Math.round(fx / px) * px, Math.round(fy / px) * px, px, px);
    }
  } else if (theme === 'ruins') {
    // Sunken Ruins: Deep ocean teal gradient, broken pixel columns, rising bubbles
    ctx.fillStyle = '#071b2e';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#0b2942';
    ctx.fillRect(0, 70, w, 180);
    // Light shafts
    ctx.fillStyle = 'rgba(56, 189, 248, 0.08)';
    ctx.fillRect(140, 0, 70, 260);
    ctx.fillRect(460, 0, 90, 260);
    ctx.fillRect(760, 0, 65, 260);
    // Sunken Temple Pillars
    for (let x = 60; x < w; x += 180) {
      ctx.fillStyle = '#164e63';
      ctx.fillRect(x, 85, 36, 165);
      ctx.fillStyle = '#22d3ee';
      ctx.fillRect(x + 8, 115, 20, 6);
    }
    // Coral & Stone Floor
    ctx.fillStyle = '#0f344d';
    ctx.fillRect(0, 250, w, h - 250);
    ctx.fillStyle = '#0ea5e9';
    ctx.fillRect(0, 250, w, 8);
    // Bubbles
    for (let i = 0; i < 16; i++) {
      const fx = (i * 63) % w;
      const fy = 260 - ((tick * 0.9 + i * 44) % 240);
      ctx.fillStyle = '#bae6fd';
      ctx.fillRect(Math.round(fx / px) * px, Math.round(fy / px) * px, px * 1.5, px * 1.5);
    }
  } else {
    // Demon Citadel: Blood-moon violet sky, obsidian spires, glowing rune circle
    ctx.fillStyle = '#120824';
    ctx.fillRect(0, 0, w, h);
    // Pixel Blood Moon
    ctx.fillStyle = '#be123c';
    ctx.fillRect(w / 2 - 44, 34, 88, 88);
    ctx.fillStyle = '#fb7185';
    ctx.fillRect(w / 2 - 36, 42, 72, 72);
    // Distant Citadel Spires
    for (let x = 40; x < w; x += 130) {
      ctx.fillStyle = '#1e1038';
      ctx.fillRect(x, 120, 44, 130);
      ctx.fillRect(x + 12, 85, 20, 35);
      ctx.fillStyle = '#a855f7';
      ctx.fillRect(x + 18, 140, 8, 22);
    }
    // Citadel Obsidian Floor
    ctx.fillStyle = '#1b1130';
    ctx.fillRect(0, 250, w, h - 250);
    ctx.fillStyle = '#9333ea';
    ctx.fillRect(0, 250, w, 8);
    // Arcane Twinkling Stars
    for (let i = 0; i < 20; i++) {
      if ((Math.floor(tick / 12) + i) % 3 === 0) continue;
      const fx = (i * 53) % w;
      const fy = 18 + ((i * 29) % 140);
      ctx.fillStyle = i % 2 === 0 ? '#f0abfc' : '#fde047';
      ctx.fillRect(Math.round(fx / px) * px, Math.round(fy / px) * px, px, px);
    }
  }

  ctx.restore();
}
