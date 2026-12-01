// Hive Rush boot: build the world, run the frame loop, and stage screenshot
// scenes when the page is opened with ?shot=cover|play|wave|end&seed=N.
import { makeWorld } from './world.js';
import { makeInput } from './input.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(window.location.search);
const seedParam = Number(params.get('seed'));
const seed = Number.isFinite(seedParam) ? seedParam : undefined;
const shot = params.get('shot');

const world = makeWorld(seed);
const input = makeInput(canvas);
// A handle for play-testing from the console; the game never reads it.
window.__hive = world;

if (shot) {
  // Staged scene: play the real game forward, then hold the frame still.
  stageShot(shot, world);
  world.draw(ctx);
  window.__ready = true;
} else {
  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    world.update(dt, input);
    world.draw(ctx);
    requestAnimationFrame(frame);
  }
  world.draw(ctx);
  window.__ready = true;
  requestAnimationFrame(frame);
}
