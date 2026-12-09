import React, { useEffect, useRef } from 'react';
import { drawEnemyPixelSprite, drawHeroPixelSprite } from '../pixel/pixelEngine';
import { EnemyDefinition, HeroDefinition } from '../types/game';

interface PixelSpriteCanvasProps {
  hero?: HeroDefinition;
  enemy?: EnemyDefinition;
  size?: number;
  animate?: boolean;
  flipped?: boolean;
}

export const PixelSpriteCanvas: React.FC<PixelSpriteCanvasProps> = ({
  hero,
  enemy,
  size = 80,
  animate = true,
  flipped = false,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let frameId = 0;
    let tick = 0;

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const pixelSize = Math.max(2, Math.floor(size / 22));
      const centerX = canvas.width / 2;
      const bottomY = canvas.height - Math.round(pixelSize * 1.2);

      if (hero) {
        drawHeroPixelSprite(ctx, hero, centerX, bottomY, pixelSize, {
          tick: animate ? tick : 0,
          flipped,
        });
      } else if (enemy) {
        drawEnemyPixelSprite(ctx, enemy, centerX, bottomY, pixelSize, {
          tick: animate ? tick : 0,
        });
      }

      if (animate) {
        tick += 1;
        frameId = window.requestAnimationFrame(render);
      }
    };

    render();
    return () => {
      if (frameId) window.cancelAnimationFrame(frameId);
    };
  }, [animate, enemy, flipped, hero, size]);

  return (
    <canvas
      ref={canvasRef}
      width={size}
      height={size}
      className="pixelated shrink-0"
      style={{ width: size, height: size }}
    />
  );
};
