(function () {
  const STORAGE_KEY = "paper_sound_enabled";
  let ctx = null;
  let noiseBuffer = null;
  let lastRustleAt = 0;

  function isEnabled() {
    try {
      const val = localStorage.getItem(STORAGE_KEY);
      return val === null ? true : val === "true";
    } catch {
      return true;
    }
  }

  function setEnabled(enabled) {
    try {
      localStorage.setItem(STORAGE_KEY, enabled ? "true" : "false");
    } catch {}
    document.dispatchEvent(new CustomEvent("paperaudio:change", { detail: { enabled } }));
  }

  function getContext() {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!ctx) {
      ctx = new AudioCtx();
    }
    if (ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  // Unlock AudioContext cleanly on first user interaction so hover rustles work smoothly
  function unlock() {
    if (!isEnabled()) return;
    getContext();
  }
  window.addEventListener("pointerdown", unlock, { once: true, passive: true });
  window.addEventListener("keydown", unlock, { once: true, passive: true });

  function getNoiseBuffer(ac) {
    if (noiseBuffer && noiseBuffer.sampleRate === ac.sampleRate) {
      return noiseBuffer;
    }
    // 1.5 seconds of softly shaped pink-ish noise (warmer & more paper-like than harsh white noise)
    const length = Math.floor(ac.sampleRate * 1.5);
    const buffer = ac.createBuffer(1, length, ac.sampleRate);
    const data = buffer.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      const pink = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.11;
      b6 = white * 0.115926;
      // Blend pink with a hint of white for crisp paper fibers
      data[i] = Math.max(-1, Math.min(1, pink * 0.72 + white * 0.28));
    }
    noiseBuffer = buffer;
    return buffer;
  }

  function jitter(base, spread) {
    return base * (1 + (Math.random() * 2 - 1) * spread);
  }

  function playNoiseBurst(ac, opts) {
    const now = ac.currentTime + (opts.delay || 0);
    const dur = opts.duration || 0.12;
    const src = ac.createBufferSource();
    src.buffer = getNoiseBuffer(ac);

    // Random offset into buffer so no two rustles sound identical
    const maxOffset = Math.max(0, src.buffer.duration - dur - 0.05);
    const offset = Math.random() * maxOffset;

    const filter = ac.createBiquadFilter();
    filter.type = opts.filterType || "bandpass";
    filter.frequency.setValueAtTime(opts.freqStart || 1400, now);
    if (opts.freqMid) {
      filter.frequency.exponentialRampToValueAtTime(opts.freqMid, now + dur * 0.45);
    }
    if (opts.freqEnd) {
      filter.frequency.exponentialRampToValueAtTime(opts.freqEnd, now + dur);
    }
    filter.Q.setValueAtTime(opts.q || 1.4, now);

    // Optional highpass to strip sub-rumble
    const hp = ac.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.setValueAtTime(opts.highpass || 320, now);

    const gain = ac.createGain();
    const peak = opts.gain || 0.16;
    const attack = opts.attack || dur * 0.22;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(peak, now + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    src.connect(filter);
    filter.connect(hp);
    hp.connect(gain);
    gain.connect(ac.destination);

    src.start(now, offset, dur + 0.02);
    src.stop(now + dur + 0.03);
  }

  function playSoftThud(ac, opts) {
    const now = ac.currentTime + (opts.delay || 0);
    const dur = opts.duration || 0.065;
    const osc = ac.createOscillator();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(opts.freqStart || 210, now);
    osc.frequency.exponentialRampToValueAtTime(opts.freqEnd || 95, now + dur);

    const gain = ac.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(opts.gain || 0.06, now + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(now);
    osc.stop(now + dur + 0.01);
  }

  function play(type) {
    if (!isEnabled()) return;

    // For passive hover rustles, don't force-create AudioContext before user gesture
    if (type === "rustle") {
      if (!ctx || ctx.state !== "running") return;
      const nowMs = performance.now();
      if (nowMs - lastRustleAt < 85) return;
      lastRustleAt = nowMs;
    }

    const ac = getContext();
    if (!ac) return;

    switch (type) {
      case "rustle":
        // Gentle rummaging through folders in a drawer
        playNoiseBurst(ac, {
          duration: jitter(0.09, 0.18),
          freqStart: jitter(950, 0.15),
          freqEnd: jitter(2150, 0.15),
          q: 1.5,
          highpass: 420,
          gain: 0.085,
          attack: 0.025
        });
        break;

      case "tabClick":
        // Snappy cardstock index tab flick
        playNoiseBurst(ac, {
          duration: jitter(0.055, 0.12),
          freqStart: jitter(1900, 0.12),
          freqEnd: jitter(2800, 0.12),
          q: 2.1,
          highpass: 650,
          gain: 0.14,
          attack: 0.006
        });
        break;

      case "folderOpen":
        // Pulling a manila folder out & opening the cover
        playNoiseBurst(ac, {
          duration: 0.13,
          freqStart: 620,
          freqEnd: 1550,
          q: 1.15,
          highpass: 240,
          gain: 0.16,
          attack: 0.028
        });
        playNoiseBurst(ac, {
          delay: 0.085,
          duration: 0.11,
          freqStart: 1650,
          freqMid: 2650,
          freqEnd: 1100,
          q: 1.35,
          highpass: 380,
          gain: 0.14,
          attack: 0.015
        });
        break;

      case "folderClose":
        // Sliding a folder back into the drawer
        playNoiseBurst(ac, {
          duration: 0.14,
          freqStart: 1550,
          freqEnd: 520,
          q: 1.2,
          highpass: 220,
          gain: 0.14,
          attack: 0.018
        });
        playSoftThud(ac, {
          delay: 0.09,
          duration: 0.06,
          freqStart: 160,
          freqEnd: 78,
          gain: 0.055
        });
        break;

      case "pageFlip":
        // Crisp single sheet turn
        playNoiseBurst(ac, {
          duration: jitter(0.125, 0.14),
          freqStart: jitter(1150, 0.12),
          freqMid: jitter(3100, 0.12),
          freqEnd: jitter(1350, 0.12),
          q: 1.45,
          highpass: 450,
          gain: 0.15,
          attack: 0.022
        });
        break;

      case "cardFlip":
        // Snappy index-card flip & soft settle on desk
        playNoiseBurst(ac, {
          duration: jitter(0.085, 0.12),
          freqStart: jitter(1650, 0.12),
          freqMid: jitter(3400, 0.12),
          freqEnd: jitter(1450, 0.12),
          q: 1.75,
          highpass: 550,
          gain: 0.16,
          attack: 0.012
        });
        playSoftThud(ac, {
          delay: 0.055,
          duration: 0.05,
          freqStart: 220,
          freqEnd: 110,
          gain: 0.055
        });
        break;

      case "shuffle":
        // Quick 3-card riffle shuffle
        for (let i = 0; i < 3; i++) {
          playNoiseBurst(ac, {
            delay: i * 0.055,
            duration: 0.065,
            freqStart: jitter(1400 + i * 250, 0.1),
            freqEnd: jitter(2600 + i * 200, 0.1),
            q: 1.8,
            highpass: 500,
            gain: 0.12,
            attack: 0.01
          });
        }
        break;

      case "stampOk":
        // Dry pencil check stroke + gentle archival ink stamp settle
        playNoiseBurst(ac, {
          duration: 0.065,
          freqStart: 2200,
          freqEnd: 3400,
          q: 2.3,
          highpass: 900,
          gain: 0.13,
          attack: 0.008
        });
        playSoftThud(ac, {
          delay: 0.03,
          duration: 0.075,
          freqStart: 250,
          freqEnd: 130,
          gain: 0.075
        });
        break;

      case "stampErr":
        // Two quick graphite cross-strokes on paper
        playNoiseBurst(ac, {
          duration: 0.06,
          freqStart: 1700,
          freqEnd: 1050,
          q: 1.9,
          highpass: 500,
          gain: 0.13,
          attack: 0.008
        });
        playNoiseBurst(ac, {
          delay: 0.065,
          duration: 0.075,
          freqStart: 1450,
          freqEnd: 820,
          q: 1.8,
          highpass: 420,
          gain: 0.12,
          attack: 0.01
        });
        break;

      default:
        playNoiseBurst(ac, { duration: 0.07, freqStart: 1600, freqEnd: 2200, gain: 0.1 });
    }
  }

  window.PaperAudio = {
    play,
    isEnabled,
    setEnabled,
    toggle() {
      const next = !isEnabled();
      setEnabled(next);
      if (next) play("tabClick");
      return next;
    }
  };
})();
