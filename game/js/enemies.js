// The raiders: dustmites dart, gloomwasps hunt, hornbeetles bulldoze and split.
// Spawning trickles a wave's roster in from the arena edges; the roster and the
// pace come from wavePlan() in config.js.
import { ARENA, ENEMY, wavePlan } from './config.js';
import { edgePoint } from './random.js';

export function makeEnemies(rng) {
  const list = [];
  let queue = [];
  let spawnTimer = 0;
  let spawnGap = 1;

  function makeOne(kind, x, y, speedScale) {
    const spec = ENEMY[kind];
    return {
      kind,
      x,
      y,
      vx: 0,
      vy: 0,
      radius: spec.radius,
      hp: spec.hp,
      maxHp: spec.hp,
      speed: spec.speed * speedScale,
      score: spec.score,
      phase: rng() * Math.PI * 2,
      chargeTimer: 1.5 + rng() * 2,
      charging: 0,
    };
  }

  function buildQueue(n) {
    const plan = wavePlan(n);
    const kinds = [];
    for (let i = 0; i < plan.mites; i += 1) kinds.push('mite');
    for (let i = 0; i < plan.wasps; i += 1) kinds.push('wasp');
    for (let i = 0; i < plan.beetles; i += 1) kinds.push('beetle');
    // Shuffle so the wave never arrives in one predictable clump.
    for (let i = kinds.length - 1; i > 0; i -= 1) {
      const j = Math.floor(rng() * (i + 1));
      [kinds[i], kinds[j]] = [kinds[j], kinds[i]];
    }
    return { kinds, plan };
  }

  return {
    list,
    get remaining() { return list.length + queue.length; },
    get active() { return list.length; },
    startWave(n) {
      const built = buildQueue(n);
      queue = built.kinds;
      spawnGap = built.plan.spawnGap;
      spawnTimer = 0.4;
      this.speedScale = built.plan.speedScale;
      list.length = 0;
    },
    clear() { list.length = 0; queue = []; },
    update(dt, player) {
      if (queue.length > 0) {
        spawnTimer -= dt;
        if (spawnTimer <= 0) {
          spawnTimer = spawnGap;
          const kind = queue.shift();
          const p = edgePoint(rng, ARENA);
          list.push(makeOne(kind, p.x, p.y, this.speedScale ?? 1));
        }
      }
      for (const e of list) {
        e.phase += dt;
        const dx = player.x - e.x;
        const dy = player.y - e.y;
        const dist = Math.hypot(dx, dy) || 1;
        if (e.kind === 'mite') {
          // Darts: sine wobble across the chase line, fast and twitchy.
          const wob = Math.sin(e.phase * 6) * 0.7;
          const nx = dx / dist;
          const ny = dy / dist;
          e.vx = (nx - ny * wob) * e.speed;
          e.vy = (ny + nx * wob) * e.speed;
        } else if (e.kind === 'wasp') {
          // Steady hunt, with a short lunge every few seconds.
          e.chargeTimer -= dt;
          let s = e.speed;
          if (e.chargeTimer <= 0) {
            e.charging = 0.45;
            e.chargeTimer = 2.5 + rng() * 1.5;
          }
          if (e.charging > 0) { e.charging -= dt; s *= 2.1; }
          e.vx = (dx / dist) * s;
          e.vy = (dy / dist) * s;
        } else {
          // Beetle: slow push, then a telegraphed straight charge.
          e.chargeTimer -= dt;
          if (e.chargeTimer <= 0 && e.charging <= 0) {
            e.charging = 0.9;
            e.chargeTimer = 3 + rng() * 2;
            e.vx = (dx / dist) * e.speed * 3.4;
            e.vy = (dy / dist) * e.speed * 3.4;
          }
          if (e.charging > 0) {
            e.charging -= dt;
          } else {
            e.vx = (dx / dist) * e.speed;
            e.vy = (dy / dist) * e.speed;
          }
        }
        e.x += e.vx * dt;
        e.y += e.vy * dt;
        e.x = Math.min(ARENA.x + ARENA.width + 40, Math.max(ARENA.x - 40, e.x));
        e.y = Math.min(ARENA.y + ARENA.height + 40, Math.max(ARENA.y - 40, e.y));
      }
    },
    // A beetle that dies on wave 4+ splits into two mites.
    splitOnDeath(e, wave) {
      if (e.kind !== 'beetle' || wave < 4) return [];
      return [0, 1].map((i) => makeOne('mite', e.x + (i === 0 ? -14 : 14), e.y, this.speedScale ?? 1));
    },
    draw(ctx) {
      for (const e of list) {
        const spec = ENEMY[e.kind];
        ctx.save();
        ctx.translate(e.x, e.y);
        if (e.kind === 'mite') {
          ctx.fillStyle = spec.color;
          ctx.beginPath();
          ctx.arc(0, 0, e.radius, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = spec.dark;
          ctx.lineWidth = 2;
          for (let i = 0; i < 3; i += 1) {
            const a = e.phase * 3 + (i * Math.PI) / 3;
            ctx.beginPath();
            ctx.moveTo(Math.cos(a) * e.radius * 0.6, Math.sin(a) * e.radius * 0.6);
            ctx.lineTo(Math.cos(a) * (e.radius + 7), Math.sin(a) * (e.radius + 7));
            ctx.stroke();
          }
          ctx.fillStyle = '#fff3c4';
          ctx.beginPath();
          ctx.arc(3, -3, 2.5, 0, Math.PI * 2);
          ctx.fill();
        } else if (e.kind === 'wasp') {
          const ang = Math.atan2(e.vy, e.vx);
          ctx.rotate(ang);
          ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
          ctx.beginPath();
          ctx.ellipse(-4, -12, 10, 5, -0.4, 0, Math.PI * 2);
          ctx.fill();
          ctx.beginPath();
          ctx.ellipse(-4, 12, 10, 5, 0.4, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = spec.color;
          ctx.beginPath();
          ctx.ellipse(0, 0, e.radius, e.radius * 0.78, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#f5b81e';
          ctx.beginPath();
          ctx.ellipse(-3, 0, 4.5, e.radius * 0.78, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.beginPath();
          ctx.ellipse(-11, 0, 3.5, e.radius * 0.62, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#ff5a3c';
          ctx.beginPath();
          ctx.arc(11, -5, 3, 0, Math.PI * 2);
          ctx.fill();
          if (e.charging > 0) {
            ctx.strokeStyle = '#ff5a3c';
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.arc(0, 0, e.radius + 7, 0, Math.PI * 2);
            ctx.stroke();
          }
        } else {
          // Hornbeetle: armoured dome, horn, and a red charge glare.
          ctx.fillStyle = spec.dark;
          ctx.beginPath();
          ctx.arc(0, 0, e.radius + 3, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = spec.color;
          ctx.beginPath();
          ctx.arc(0, 0, e.radius, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#8fb4d6';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(e.radius * 0.6, -e.radius * 0.5);
          ctx.lineTo(e.radius + 12, -e.radius * 0.9);
          ctx.moveTo(e.radius * 0.6, e.radius * 0.5);
          ctx.lineTo(e.radius + 12, e.radius * 0.9);
          ctx.stroke();
          ctx.fillStyle = '#ff5a3c';
          ctx.beginPath();
          ctx.arc(-6, -6, 3.5, 0, Math.PI * 2);
          ctx.arc(-6, 6, 3.5, 0, Math.PI * 2);
          ctx.fill();
          if (e.charging > 0) {
            ctx.strokeStyle = '#ff5a3c';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(0, 0, e.radius + 8, 0, Math.PI * 2);
            ctx.stroke();
          }
        }
        // Health pips for anything hurt.
        if (e.hp < e.maxHp) {
          ctx.fillStyle = 'rgba(0,0,0,0.55)';
          ctx.fillRect(-14, -e.radius - 12, 28, 5);
          ctx.fillStyle = '#ff5a3c';
          ctx.fillRect(-14, -e.radius - 12, 28 * (e.hp / e.maxHp), 5);
        }
        ctx.restore();
      }
    },
  };
}
