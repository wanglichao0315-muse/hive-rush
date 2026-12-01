// The game itself: state machine, collisions, waves, scoring and the shake.
// World owns the pieces (player, enemies, pickups) and the rules that bind them;
// main.js only boots it and hands it a frame's input.
import { ARENA, FIELD, PLAYER, SCREENS } from './config.js';
import { makeRng, randomSeed } from './random.js';
import { makeAudio } from './audio.js';
import { makePlayer } from './player.js';
import { makeEnemies } from './enemies.js';
import { makePickups } from './pickups.js';
import * as hud from './hud.js';

const BEST_KEY = 'hive-rush-best';

export function makeWorld(seed) {
  const rng = makeRng(seed ?? randomSeed());
  const audio = makeAudio();
  const player = makePlayer();
  const enemies = makeEnemies(rng);
  const pickups = makePickups(rng);

  let screen = SCREENS.TITLE;
  let score = 0;
  let kills = 0;
  let wave = 0;
  let best = 0;
  try { best = Number(window.localStorage.getItem(BEST_KEY) ?? 0) || 0; } catch { best = 0; }
  let bullets = [];
  let waveBanner = 0;
  let bannerText = '';
  let betweenWaves = 0;
  let shake = 0;
  let elapsed = 0;

  function saveBest() {
    if (score > best) {
      best = score;
      try { window.localStorage.setItem(BEST_KEY, String(best)); } catch { /* private mode */ }
    }
  }

  function startWave(n) {
    wave = n;
    enemies.startWave(n);
    bannerText = `WAVE ${n}`;
    waveBanner = 2.2;
    audio.waveHorn();
  }

  function startGame() {
    score = 0;
    kills = 0;
    wave = 0;
    bullets = [];
    player.reset();
    enemies.clear();
    pickups.clear();
    shake = 0;
    screen = SCREENS.PLAY;
    audio.unlock();
    audio.startHum();
    startWave(1);
  }

  function gameOver() {
    screen = SCREENS.OVER;
    saveBest();
    audio.gameOver();
    audio.stopHum();
  }

  function stingHit(bullet, e) {
    e.hp -= PLAYER.stingDamage;
    pickups.burst(bullet.x, bullet.y, '#ffe98a', 5, 160);
    if (e.hp > 0) return false;
    const gain = e.score * pickups.multiplier;
    score += gain;
    kills += 1;
    pickups.floatText(e.x, e.y - e.radius - 8, `+${gain}`, '#fff3c4', 20);
    pickups.burst(e.x, e.y, e.kind === 'beetle' ? '#8fb4d6' : e.kind === 'wasp' ? '#f5b81e' : '#c94f32', 18, 300);
    pickups.drop(e.x, e.y);
    for (const mite of enemies.splitOnDeath(e, wave)) enemies.list.push(mite);
    audio.pop();
    return true;
  }

  const world = {
    rng,
    audio,
    player,
    enemies,
    pickups,
    get screen() { return screen; },
    get score() { return score; },
    get kills() { return kills; },
    get wave() { return wave; },
    get best() { return best; },
    get lives() { return player.lives; },
    get combo() { return pickups.combo; },
    get multiplier() { return pickups.multiplier; },
    get remaining() { return enemies.remaining; },
    get bullets() { return bullets; },
    get elapsed() { return elapsed; },
    startGame,
    gameOver,
    // One fixed step of play. Input is the frame's keys/mouse, already read.
    update(dt, input) {
      elapsed += dt;
      // A fresh start clears any key pressed on another screen (a P tapped on the
      // game-over screen must not pause the new game the moment it begins).
      const restart = () => { startGame(); input.drainPressed(); };
      if (screen === SCREENS.TITLE) {
        if (input.wasPressed('enter') || input.wasPressed('mouse')) restart();
        return;
      }
      if (screen === SCREENS.OVER) {
        if (input.wasPressed('r') || input.wasPressed('mouse') || input.wasPressed('enter')) restart();
        return;
      }
      if (screen === SCREENS.PAUSE) {
        if (input.wasPressed('r')) { restart(); return; }
        if (input.wasPressed('p') || input.wasPressed('mouse')) { screen = SCREENS.PLAY; input.drainPressed(); }
        return;
      }
      if (input.wasPressed('p') || input.wasPressed('escape')) { screen = SCREENS.PAUSE; return; }
      if (input.wasPressed('m')) audio.toggleMute();
      if (input.wasPressed('r')) { restart(); return; }

      const sting = player.update(dt, input.moveVector(), input.mouse, input.firing);
      if (sting) {
        bullets.push(sting);
        audio.shoot();
      }
      enemies.update(dt, player);
      const pickup = pickups.update(dt, player, enemies.list);
      if (pickup) {
        score += pickup.gain;
        if (pickup.daring) audio.daring();
        else audio.pickup(pickup.combo);
      }

      // Stings fly and meet raiders.
      for (let i = bullets.length - 1; i >= 0; i -= 1) {
        const b = bullets[i];
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        b.life -= dt;
        let dead = b.life <= 0 || b.x < 0 || b.x > FIELD.width || b.y < 0 || b.y > FIELD.height;
        if (!dead) {
          for (let j = enemies.list.length - 1; j >= 0; j -= 1) {
            const e = enemies.list[j];
            if (Math.hypot(e.x - b.x, e.y - b.y) < e.radius + 5) {
              if (stingHit(b, e)) enemies.list.splice(j, 1);
              dead = true;
              break;
            }
          }
        }
        if (dead) bullets.splice(i, 1);
      }

      // A raider that reaches Pip costs a life and is knocked away.
      if (player.invulnerable <= 0) {
        for (let j = enemies.list.length - 1; j >= 0; j -= 1) {
          const e = enemies.list[j];
          if (Math.hypot(e.x - player.x, e.y - player.y) < e.radius + PLAYER.radius - 4) {
            if (player.hit()) {
              audio.hurt();
              shake = 14;
              pickups.burst(player.x, player.y, '#ff5a3c', 22, 340);
              const d = Math.hypot(e.x - player.x, e.y - player.y) || 1;
              e.x = player.x + ((e.x - player.x) / d) * 220;
              e.y = player.y + ((e.y - player.y) / d) * 220;
              if (player.lives <= 0) { gameOver(); return; }
            }
            break;
          }
        }
      }

      if (waveBanner > 0) waveBanner -= dt;
      if (shake > 0) shake = Math.max(0, shake - dt * 40);

      // Wave cleared: a breather, then the next wave, harder.
      if (enemies.remaining === 0 && screen === SCREENS.PLAY) {
        betweenWaves += dt;
        if (betweenWaves > 2.4) {
          betweenWaves = 0;
          score += 50 + wave * 10;
          pickups.floatText(player.x, player.y - 40, `WAVE BONUS +${50 + wave * 10}`, '#ffe98a', 22);
          startWave(wave + 1);
        }
      } else {
        betweenWaves = 0;
      }
    },
    draw(ctx) {
      ctx.save();
      if (shake > 0) ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
      // Background, hive, raiders, pollen, Pip, stings.
      ctx.clearRect(-20, -20, FIELD.width + 40, FIELD.height + 40);
      const { drawBackground, drawHud, drawTitle, drawPause, drawGameOver, drawWaveBanner } = hud;
      drawBackground(ctx, elapsed);
      for (const b of bullets) {
        ctx.fillStyle = '#ffe98a';
        ctx.beginPath();
        ctx.arc(b.x, b.y, 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(245, 184, 30, 0.6)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(b.x - b.vx * 0.02, b.y - b.vy * 0.02);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
      enemies.draw(ctx);
      pickups.draw(ctx);
      if (screen !== SCREENS.TITLE) player.draw(ctx);
      drawHud(ctx, {
        score,
        lives: player.lives,
        wave: Math.max(1, wave),
        remaining: enemies.remaining,
        combo: pickups.combo,
        multiplier: pickups.multiplier,
        muted: audio.muted,
      });
      drawWaveBanner(ctx, bannerText, Math.min(1, waveBanner));
      if (screen === SCREENS.TITLE) drawTitle(ctx, best);
      if (screen === SCREENS.PAUSE) drawPause(ctx);
      if (screen === SCREENS.OVER) drawGameOver(ctx, { score, wave, kills, best });
      ctx.restore();
    },
  };
  return world;
}
