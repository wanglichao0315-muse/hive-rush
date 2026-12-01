// Pollen orbs, the combo, floating score text and burst particles.
// Orbs are the risk dial: they drift, they expire, and grabbing one beside a
// live raider pays the DARING bonus. The combo multiplies kill score.
import { ARENA, POLLEN, comboMultiplier } from './config.js';

export function makePickups(rng) {
  const orbs = [];
  const texts = [];
  const sparks = [];
  let combo = 0;
  let comboTimer = 0;

  return {
    orbs,
    texts,
    sparks,
    get combo() { return combo; },
    get multiplier() { return comboMultiplier(combo); },
    clear() {
      orbs.length = 0;
      texts.length = 0;
      sparks.length = 0;
      combo = 0;
      comboTimer = 0;
    },
    drop(x, y) {
      if (rng() > POLLEN.dropChance) return;
      orbs.push({
        x: x + (rng() - 0.5) * 30,
        y: y + (rng() - 0.5) * 30,
        vx: (rng() - 0.5) * 40,
        vy: (rng() - 0.5) * 40,
        life: POLLEN.lifeSeconds,
        phase: rng() * Math.PI * 2,
      });
    },
    burst(x, y, color, count = 14, speed = 260) {
      for (let i = 0; i < count; i += 1) {
        const a = rng() * Math.PI * 2;
        const s = speed * (0.3 + rng() * 0.7);
        sparks.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 0.45 + rng() * 0.3, max: 0.75, color, size: 2 + rng() * 3 });
      }
    },
    floatText(x, y, text, color = '#fff3c4', size = 20) {
      texts.push({ x, y, text, color, size, life: 1.1 });
    },
    update(dt, player, enemies) {
      if (comboTimer > 0) {
        comboTimer -= dt;
        if (comboTimer <= 0) combo = 0;
      }
      for (let i = orbs.length - 1; i >= 0; i -= 1) {
        const o = orbs[i];
        o.phase += dt * 3;
        o.life -= dt;
        o.x += o.vx * dt;
        o.y += o.vy * dt;
        o.vx *= 0.98;
        o.vy *= 0.98;
        if (o.life <= 0) { orbs.splice(i, 1); continue; }
        const dx = player.x - o.x;
        const dy = player.y - o.y;
        if (Math.hypot(dx, dy) < 20 + POLLEN.radius) {
          orbs.splice(i, 1);
          combo += 1;
          comboTimer = POLLEN.comboWindowSeconds;
          let gain = POLLEN.value;
          let label = `+${gain}`;
          let daring = false;
          for (const e of enemies) {
            if (Math.hypot(e.x - o.x, e.y - o.y) < POLLEN.daringRadius) { daring = true; break; }
          }
          if (daring) {
            gain += POLLEN.daringBonus;
            label = `DARING +${gain}`;
          }
          this.floatText(o.x, o.y - 14, label, daring ? '#ff9d00' : '#ffe98a', daring ? 24 : 19);
          return { gain, daring, combo };
        }
      }
      for (let i = texts.length - 1; i >= 0; i -= 1) {
        const t = texts[i];
        t.life -= dt;
        t.y -= 34 * dt;
        if (t.life <= 0) texts.splice(i, 1);
      }
      for (let i = sparks.length - 1; i >= 0; i -= 1) {
        const s = sparks[i];
        s.life -= dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.vx *= 0.94;
        s.vy *= 0.94;
        if (s.life <= 0) sparks.splice(i, 1);
      }
      return null;
    },
    draw(ctx) {
      for (const o of orbs) {
        const blink = o.life < 2 ? (Math.floor(o.life * 6) % 2 === 0 ? 0.35 : 1) : 1;
        ctx.save();
        ctx.globalAlpha = blink;
        ctx.translate(o.x, o.y + Math.sin(o.phase) * 3);
        ctx.fillStyle = '#ffe98a';
        ctx.beginPath();
        ctx.arc(0, 0, POLLEN.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#f5b81e';
        ctx.beginPath();
        ctx.arc(0, 0, POLLEN.radius * 0.55, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(255, 233, 138, 0.5)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, POLLEN.radius + 5, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      for (const s of sparks) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, s.life / s.max);
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      for (const t of texts) {
        ctx.save();
        ctx.globalAlpha = Math.min(1, t.life * 1.6);
        ctx.font = `bold ${t.size}px "Trebuchet MS", sans-serif`;
        ctx.textAlign = 'center';
        ctx.fillStyle = t.color;
        ctx.strokeStyle = 'rgba(0,0,0,0.6)';
        ctx.lineWidth = 4;
        ctx.strokeText(t.text, t.x, t.y);
        ctx.fillText(t.text, t.x, t.y);
        ctx.restore();
      }
    },
  };
}
