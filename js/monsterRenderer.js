// Use the supplied PixelFX creatures, preserving their authored animation and shading.
// A small transparent texture is filtered by the HD Canvas renderer, like the spell layer.
import { createFrame, clearFrame, createFx, composite } from '../pixelfx/core/fx.js';
import * as slime from '../pixelfx/fx/critters/slime.js';
import * as skull from '../pixelfx/fx/critters/flying-skull.js';
import * as ghost from '../pixelfx/fx/critters/ghost.js';
import * as wisp from '../pixelfx/fx/critters/wisp.js';
import * as bat from '../pixelfx/fx/critters/bat.js';
import * as eyeball from '../pixelfx/fx/critters/eyeball.js';
import * as jellyfish from '../pixelfx/fx/critters/jellyfish.js';
import * as snake from '../pixelfx/fx/critters/snake.js';
import * as butterfly from '../pixelfx/fx/critters/butterfly.js';
import * as frog from '../pixelfx/fx/critters/frog.js';
import * as spiritFlame from '../pixelfx/fx/fire/spirit-flame.js';
import * as arcaneOrb from '../pixelfx/fx/arcane/arcane-orb.js';

const CREATURES = {slime, 'flying-skull': skull, ghost, wisp, bat, eyeball,
  jellyfish, snake, butterfly, frog, 'spirit-flame': spiritFlame, 'arcane-orb': arcaneOrb};
const WIDTH = 192, HEIGHT = 192, ANCHOR_X = 96, ANCHOR_Y = 156;
const FRAME_STEP = 1 / 24;

export function monsterLabelHeight(enemy) {
  const type = enemy.isBoss && enemy.name.includes('Cóc') ? 'frog' : enemy.fx;
  const heights = {slime: 40, 'flying-skull': 87, ghost: 62, wisp: 78, bat: 42,
    eyeball: 50, jellyfish: 65, snake: 34, butterfly: 45, frog: 48,
    'spirit-flame': 80, 'arcane-orb': 86};
  return (heights[type] || 62) * (enemy.isBoss ? 1.9 : 1.05);
}

export class MonsterRenderer {
  constructor() { this.textures = new WeakMap(); }

  draw(ctx, enemy, time) {
    const type = enemy.isBoss && enemy.name.includes('Cóc') ? 'frog' : enemy.fx;
    let sprite = this.textures.get(enemy);
    if (!sprite || sprite.type !== type) {
      const canvas = document.createElement('canvas');
      canvas.width = WIDTH; canvas.height = HEIGHT;
      const textureCtx = canvas.getContext('2d');
      const offset = ['bat', 'butterfly'].includes(type) ? -17 : type === 'jellyfish' ? -28 : 0;
      const options = { x: ANCHOR_X, y: ANCHOR_Y + offset, seed: enemy.seed,
        hover: 14, hop: 10, floor: false };
      // Bosses retain species-specific anatomy and get their own material palette.
      if (enemy.isBoss && type === 'slime') options.palette =
        ['#2b100d','#623017','#9c5319','#d68b28','#efb84d','#ffe298','#fff7d9'];
      sprite = { type, canvas, ctx: textureCtx,
        frame: createFrame(WIDTH, HEIGHT), image: textureCtx.createImageData(WIDTH, HEIGHT),
        fx: createFx(CREATURES[type] || ghost, options), lastTick: null, lastTime: time };
      sprite.fx.update((enemy.seed % 24) * FRAME_STEP);
      this.textures.set(enemy, sprite);
    }
    // The clock continues across offscreen time; cap simulation catch-up after a long absence.
    const elapsed = Math.max(0, Math.min(.12, time - sprite.lastTime));
    sprite.fx.update(elapsed);
    sprite.lastTime = time;
    const tick = Math.floor(time / FRAME_STEP);
    if (sprite.lastTick !== tick) {
      clearFrame(sprite.frame);
      sprite.fx.draw(sprite.frame);
      composite(sprite.frame, sprite.image.data, null);
      sprite.ctx.putImageData(sprite.image, 0, 0);
      sprite.lastTick = tick;
    }
    const scale = enemy.isBoss ? 1.9 : 1.05;
    ctx.save();
    ctx.translate(enemy.x, enemy.y);
    if (enemy.isBoss) {
      // The aura stays behind the body, leaving the boss and combat readable.
      const glow = ctx.createRadialGradient(0,-18,4,0,-18,43);
      glow.addColorStop(0,'#e7b55d22'); glow.addColorStop(1,'#e7b55d00');
      ctx.fillStyle=glow;ctx.fillRect(-44,-62,88,88);
      ctx.strokeStyle='#e8c57777';ctx.lineWidth=.8;
      ctx.beginPath();ctx.ellipse(0,1,27,5,0,0,Math.PI*2);ctx.stroke();
    }
    ctx.scale(enemy.flip ? -1 : 1, 1);
    ctx.imageSmoothingEnabled = false;
    ctx.imageSmoothingQuality = 'high';
    if (enemy.hitFlash > 0) ctx.filter = 'brightness(1.8)';
    ctx.drawImage(sprite.canvas, -ANCHOR_X * scale, -ANCHOR_Y * scale, WIDTH * scale, HEIGHT * scale);
    ctx.filter = 'none';
    if (enemy.slowTimer > 0) {
      ctx.strokeStyle='#b2f1ff99';ctx.lineWidth=1;
      ctx.beginPath();ctx.ellipse(0,-15,18*scale,22*scale,0,0,Math.PI*2);ctx.stroke();
    }
    ctx.restore();
  }
}
