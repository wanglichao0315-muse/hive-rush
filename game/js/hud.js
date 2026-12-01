// The HUD and the screens: score across the top, lives in the top-left corner,
// wave in the top-right, combo at the bottom, and the title / pause / game-over
// overlays. Everything is drawn on the canvas so screenshots show the whole game.
import { ARENA, FIELD, PLAYER, SCREENS } from './config.js';

function drawHeart(ctx, x, y, size, filled) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / 16, size / 16);
  ctx.beginPath();
  ctx.moveTo(0, 5);
  ctx.bezierCurveTo(-11, -4, -6, -12, 0, -6);
  ctx.bezierCurveTo(6, -12, 11, -4, 0, 5);
  ctx.closePath();
  ctx.fillStyle = filled ? '#ff5a3c' : 'rgba(255, 255, 255, 0.18)';
  ctx.fill();
  ctx.strokeStyle = filled ? '#7e1d0c' : 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.restore();
}

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(12, 22, 7, 0.72)';
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 10);
  ctx.fill();
  ctx.strokeStyle = 'rgba(245, 184, 30, 0.45)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
}

export function drawBackground(ctx, t) {
  const grad = ctx.createLinearGradient(0, 0, 0, FIELD.height);
  grad.addColorStop(0, '#1d3313');
  grad.addColorStop(1, '#0e1c09');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  // Honeycomb: faint hexagons drifting almost imperceptibly.
  ctx.strokeStyle = 'rgba(127, 176, 105, 0.10)';
  ctx.lineWidth = 1;
  const r = 46;
  const w = r * 1.732;
  for (let row = -1; row < 12; row += 1) {
    for (let col = -1; col < 17; col += 1) {
      const cx = col * w + (row % 2 ? w / 2 : 0) + Math.sin(t * 0.2 + row) * 2;
      const cy = row * r * 1.5 + 60;
      ctx.beginPath();
      for (let k = 0; k < 6; k += 1) {
        const a = (Math.PI / 3) * k + Math.PI / 6;
        const px = cx + Math.cos(a) * r;
        const py = cy + Math.sin(a) * r;
        if (k === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.stroke();
    }
  }
  // Arena edge.
  ctx.strokeStyle = 'rgba(245, 184, 30, 0.55)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(ARENA.x, ARENA.y, ARENA.width, ARENA.height, 14);
  ctx.stroke();
  // The hive: a small comb cluster in the bottom-left corner of the arena.
  ctx.save();
  ctx.translate(ARENA.x + 44, ARENA.y + ARENA.height - 44);
  ctx.fillStyle = '#d18a06';
  for (const [ox, oy, orr] of [[0, 0, 26], [24, -14, 20], [24, 16, 20], [-20, -16, 18]]) {
    ctx.beginPath();
    for (let k = 0; k < 6; k += 1) {
      const a = (Math.PI / 3) * k;
      const px = ox + Math.cos(a) * orr;
      const py = oy + Math.sin(a) * orr;
      if (k === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = '#f5b81e';
  ctx.beginPath();
  ctx.arc(4, -2, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawHud(ctx, state) {
  // Score, top centre.
  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#c9d6a3';
  ctx.font = 'bold 15px "Trebuchet MS", sans-serif';
  ctx.fillText('S C O R E', FIELD.width / 2, 26);
  ctx.fillStyle = '#fff3c4';
  ctx.font = 'bold 40px "Trebuchet MS", sans-serif';
  ctx.fillText(String(state.score).padStart(6, '0'), FIELD.width / 2, 64);
  // Lives, top-left corner.
  panel(ctx, 16, 12, 150, 56);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#c9d6a3';
  ctx.font = 'bold 13px "Trebuchet MS", sans-serif';
  ctx.fillText('LIVES', 30, 32);
  for (let i = 0; i < PLAYER.maxLives; i += 1) drawHeart(ctx, 44 + i * 36, 50, 22, i < state.lives);
  // Wave, top-right corner: raiders left on the top line, big wave number below.
  panel(ctx, FIELD.width - 216, 12, 200, 56);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#c9d6a3';
  ctx.font = 'bold 13px "Trebuchet MS", sans-serif';
  ctx.fillText(`${state.remaining} raiders left`, FIELD.width - 202, 32);
  ctx.textAlign = 'right';
  ctx.fillText('WAVE', FIELD.width - 30, 32);
  ctx.fillStyle = '#fff3c4';
  ctx.font = 'bold 26px "Trebuchet MS", sans-serif';
  ctx.fillText(`WAVE ${state.wave}`, FIELD.width - 30, 60);
  // Combo meter, bottom-centre, clear of the hive comb in the corner.
  if (state.combo > 0) {
    panel(ctx, FIELD.width / 2 - 105, FIELD.height - 52, 210, 36);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffe98a';
    ctx.font = 'bold 17px "Trebuchet MS", sans-serif';
    ctx.fillText(`COMBO x${state.multiplier}  ·  ${state.combo} pollen`, FIELD.width / 2, FIELD.height - 28);
  }
  ctx.restore();
}

function overlay(ctx, title, lines, accent) {
  ctx.save();
  ctx.fillStyle = 'rgba(8, 16, 5, 0.72)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = accent;
  ctx.font = 'bold 64px "Trebuchet MS", sans-serif';
  ctx.fillText(title, FIELD.width / 2, 300);
  ctx.fillStyle = '#fff3c4';
  ctx.font = '22px "Trebuchet MS", sans-serif';
  lines.forEach((line, i) => ctx.fillText(line, FIELD.width / 2, 360 + i * 36));
  ctx.restore();
}

export function drawTitle(ctx, best) {
  overlay(ctx, 'HIVE RUSH', [
    'Guard the amber hive. Raiders want the pollen — sting them first.',
    'WASD / arrows to fly · mouse to aim · hold click or Space to sting',
    'Catch pollen to build your combo — daring grabs beside a raider pay +25.',
    best > 0 ? `Best hive defence: ${best}` : 'First flight? The hive is counting on you.',
    'Click or press Enter to fly',
  ], '#f5b81e');
}

export function drawPause(ctx) {
  overlay(ctx, 'PAUSED', ['The hive waits. Press P or click to keep flying.'], '#c9d6a3');
}

export function drawGameOver(ctx, state) {
  overlay(ctx, 'THE HIVE FALLS', [
    `Final score  ${state.score}`,
    `You held the hive through wave ${state.wave} — ${state.kills} raiders stung.`,
    state.score >= state.best && state.score > 0 ? 'A new best defence!' : `Best defence: ${state.best}`,
    'Press R or click to fly again',
  ], '#ff5a3c');
}

export function drawWaveBanner(ctx, text, alpha) {
  if (alpha <= 0) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.textAlign = 'center';
  ctx.fillStyle = '#f5b81e';
  ctx.font = 'bold 52px "Trebuchet MS", sans-serif';
  ctx.strokeStyle = 'rgba(0,0,0,0.65)';
  ctx.lineWidth = 8;
  ctx.strokeText(text, FIELD.width / 2, 330);
  ctx.fillText(text, FIELD.width / 2, 330);
  ctx.restore();
}

export { SCREENS };
