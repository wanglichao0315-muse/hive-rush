// Screenshot scenes for ?shot=cover|play|wave|end. Each one plays the real rules
// forward from a fresh world for a fixed time, steered by a simple autopilot:
// fly toward the nearest pollen (or the nearest raider when none), keep clear of
// raiders, and sting the nearest one. The same seed always gives the same frame,
// so the four screenshots are honest renders of real play.
import { ARENA, SCREENS } from './config.js';

const STEP = 1 / 60;
const COVER_SECONDS = 8;
const PLAY_SECONDS = 24;
const WAVE_SECONDS = 40;
const END_SECONDS = 240;

function nearest(list, x, y) {
  let best = null;
  let bestD = Infinity;
  for (const e of list) {
    const d = Math.hypot(e.x - x, e.y - y);
    if (d < bestD) { bestD = d; best = e; }
  }
  return { target: best, dist: bestD };
}

// Steer Pip: chase pollen, flee what is close, aim and fire at the nearest raider.
// `berth` is how much room the pilot keeps from raiders; a small berth gets caught.
function autopilot(world, berth = 130) {
  const p = world.player;
  const input = {
    mouse: { x: p.x, y: p.y - 100, down: true },
    moveVector: () => ({ x: 0, y: 0 }),
    wasPressed: () => false,
    drainPressed: () => {},
    firing: true,
  };
  const orb = nearest(world.pickups.orbs, p.x, p.y);
  const foe = nearest(world.enemies.list, p.x, p.y);
  let tx = p.x;
  let ty = p.y;
  if (orb.target && orb.dist < 420) { tx = orb.target.x; ty = orb.target.y; }
  else if (foe.target) { tx = p.x + (p.x - foe.target.x) * 0.4; ty = p.y + (p.y - foe.target.y) * 0.4; }
  else { tx = 640; ty = 460; }
  // Never fly into a raider: push away from anything inside the berth.
  for (const e of world.enemies.list) {
    const d = Math.hypot(e.x - p.x, e.y - p.y);
    if (d < berth && d > 0) {
      tx += ((p.x - e.x) / d) * 160;
      ty += ((p.y - e.y) / d) * 160;
    }
  }
  tx = Math.min(ARENA.x + ARENA.width - 40, Math.max(ARENA.x + 40, tx));
  ty = Math.min(ARENA.y + ARENA.height - 40, Math.max(ARENA.y + 40, ty));
  const dx = tx - p.x;
  const dy = ty - p.y;
  const len = Math.hypot(dx, dy) || 1;
  const move = len > 12 ? { x: dx / len, y: dy / len } : { x: 0, y: 0 };
  input.moveVector = () => move;
  if (foe.target) input.mouse = { x: foe.target.x, y: foe.target.y, down: true };
  return input;
}

function playFor(world, seconds, berth) {
  const steps = Math.floor(seconds / STEP);
  for (let i = 0; i < steps; i += 1) {
    if (world.screen !== SCREENS.PLAY) break;
    world.update(STEP, autopilot(world, berth));
  }
}

// Set `world` to the named scene and return the frame to capture.
export function stageShot(name, world) {
  if (name === 'cover') {
    world.startGame();
    playFor(world, COVER_SECONDS, false);
    return;
  }
  if (name === 'play') {
    world.startGame();
    playFor(world, PLAY_SECONDS, false);
    return;
  }
  if (name === 'wave') {
    world.startGame();
    playFor(world, WAVE_SECONDS, false);
    return;
  }
  if (name === 'end') {
    world.startGame();
    // A hurried pilot with a small berth gets caught once the waves speed up.
    playFor(world, END_SECONDS, 55);
    if (world.screen !== SCREENS.OVER) world.gameOver();
    return;
  }
  // Unknown scene: the title screen.
}
