// Pip, the hive's guard bee: flies where the keys point, stings where the mouse
// points, and flashes while invulnerable after a hit. Drawing is pure canvas:
// a striped amber body, wings and a stinger, no image files.
import { ARENA, PLAYER } from './config.js';

export function makePlayer() {
  return {
    x: 640,
    y: 460,
    vx: 0,
    vy: 0,
    angle: -Math.PI / 2,
    fireTimer: 0,
    lives: PLAYER.maxLives,
    invulnerable: 0,
    wingPhase: 0,
    reset() {
      this.x = 640;
      this.y = 460;
      this.vx = 0;
      this.vy = 0;
      this.angle = -Math.PI / 2;
      this.fireTimer = 0;
      this.lives = PLAYER.maxLives;
      this.invulnerable = 0;
    },
    // Move with the keys, aim at the mouse; returns a sting when one is fired.
    update(dt, move, aim, firing) {
      this.x += move.x * PLAYER.speed * dt;
      this.y += move.y * PLAYER.speed * dt;
      this.x = Math.min(ARENA.x + ARENA.width - PLAYER.radius, Math.max(ARENA.x + PLAYER.radius, this.x));
      this.y = Math.min(ARENA.y + ARENA.height - PLAYER.radius, Math.max(ARENA.y + PLAYER.radius, this.y));
      this.angle = Math.atan2(aim.y - this.y, aim.x - this.x);
      this.wingPhase += dt * 42;
      if (this.invulnerable > 0) this.invulnerable -= dt;
      this.fireTimer -= dt;
      if (firing && this.fireTimer <= 0) {
        this.fireTimer = PLAYER.fireInterval;
        const tipX = this.x + Math.cos(this.angle) * (PLAYER.radius + 6);
        const tipY = this.y + Math.sin(this.angle) * (PLAYER.radius + 6);
        return {
          x: tipX,
          y: tipY,
          vx: Math.cos(this.angle) * PLAYER.bulletSpeed,
          vy: Math.sin(this.angle) * PLAYER.bulletSpeed,
          life: 0.9,
        };
      }
      return null;
    },
    hit() {
      if (this.invulnerable > 0) return false;
      this.lives -= 1;
      this.invulnerable = PLAYER.invulnerableSeconds;
      return true;
    },
    draw(ctx) {
      if (this.invulnerable > 0 && Math.floor(this.invulnerable * 12) % 2 === 0) return;
      ctx.save();
      ctx.translate(this.x, this.y);
      ctx.rotate(this.angle);
      // Wings, blurred by a fast flap.
      const flap = Math.sin(this.wingPhase) * 6;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
      ctx.beginPath();
      ctx.ellipse(-2, -14 - flap * 0.4, 13, 6 + flap * 0.3, -0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(-2, 14 + flap * 0.4, 13, 6 + flap * 0.3, 0.5, 0, Math.PI * 2);
      ctx.fill();
      // Stinger.
      ctx.fillStyle = '#241a08';
      ctx.beginPath();
      ctx.moveTo(-PLAYER.radius, 0);
      ctx.lineTo(-PLAYER.radius - 9, -5);
      ctx.lineTo(-PLAYER.radius - 9, 5);
      ctx.closePath();
      ctx.fill();
      // Striped body.
      ctx.fillStyle = '#f5b81e';
      ctx.beginPath();
      ctx.ellipse(0, 0, PLAYER.radius, PLAYER.radius * 0.82, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#241a08';
      ctx.beginPath();
      ctx.ellipse(-4, 0, 5, PLAYER.radius * 0.82, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(-12, 0, 4, PLAYER.radius * 0.7, 0, 0, Math.PI * 2);
      ctx.fill();
      // Eye and smile.
      ctx.fillStyle = '#241a08';
      ctx.beginPath();
      ctx.arc(11, -6, 3.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#241a08';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(12, 4, 4, 0.3, Math.PI - 0.6);
      ctx.stroke();
      ctx.restore();
    },
  };
}
