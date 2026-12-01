// Every sound in Hive Rush is synthesised with WebAudio: no audio files ship.
// A tiny synth voice per effect, plus a soft hive hum that drones under play.
export function makeAudio() {
  let ctx = null;
  let master = null;
  let hum = null;
  let muted = false;

  function ensure() {
    if (ctx) {
      if (ctx.state === 'suspended') void ctx.resume();
      return true;
    }
    try {
      const AC = window.AudioContext ?? window.webkitAudioContext;
      if (!AC) return false;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = muted ? 0 : 0.5;
      master.connect(ctx.destination);
    } catch {
      return false;
    }
    return true;
  }

  function tone(freq, endFreq, seconds, type, volume, delay = 0) {
    if (!ensure() || !ctx || !master) return;
    const t0 = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (endFreq !== freq) osc.frequency.exponentialRampToValueAtTime(Math.max(1, endFreq), t0 + seconds);
    gain.gain.setValueAtTime(volume, t0);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + seconds);
    osc.connect(gain);
    gain.connect(master);
    osc.start(t0);
    osc.stop(t0 + seconds + 0.02);
  }

  function noise(seconds, volume, lowpass = 1200, delay = 0) {
    if (!ensure() || !ctx || !master) return;
    const t0 = ctx.currentTime + delay;
    const len = Math.max(1, Math.floor(ctx.sampleRate * seconds));
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = lowpass;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(volume, t0);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + seconds);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(master);
    src.start(t0);
  }

  return {
    unlock() { ensure(); },
    get muted() { return muted; },
    toggleMute() {
      muted = !muted;
      if (master) master.gain.value = muted ? 0 : 0.5;
      return muted;
    },
    shoot() { tone(920, 420, 0.09, 'square', 0.10); },
    pop() {
      noise(0.12, 0.22, 900);
      tone(180, 60, 0.14, 'sine', 0.25);
    },
    pickup(combo) {
      const step = Math.min(combo, 12);
      const base = 520 * Math.pow(1.059463, step);
      tone(base, base, 0.08, 'triangle', 0.16);
      tone(base * 1.5, base * 1.5, 0.12, 'triangle', 0.14, 0.06);
    },
    daring() {
      tone(660, 660, 0.07, 'triangle', 0.16);
      tone(880, 880, 0.07, 'triangle', 0.16, 0.07);
      tone(1320, 1320, 0.14, 'triangle', 0.16, 0.14);
    },
    hurt() {
      tone(220, 55, 0.35, 'sawtooth', 0.28);
      noise(0.25, 0.25, 500);
    },
    waveHorn() {
      tone(392, 392, 0.12, 'triangle', 0.18);
      tone(523, 523, 0.12, 'triangle', 0.18, 0.12);
      tone(659, 659, 0.22, 'triangle', 0.2, 0.24);
    },
    gameOver() {
      const notes = [392, 330, 262, 196];
      notes.forEach((f, i) => tone(f, f, 0.3, 'triangle', 0.2, i * 0.22));
    },
    startHum() {
      if (!ensure() || !ctx || !master || hum) return;
      const osc = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = 82;
      osc2.type = 'sine';
      osc2.frequency.value = 123;
      gain.gain.value = 0.035;
      osc.connect(gain);
      osc2.connect(gain);
      gain.connect(master);
      osc.start();
      osc2.start();
      hum = { osc, osc2, gain };
    },
    stopHum() {
      if (!hum || !ctx) return;
      try { hum.osc.stop(); hum.osc2.stop(); } catch { /* already stopped */ }
      hum = null;
    },
  };
}
