(function (global) {
  let ctx = null;
  let muted = false;

  function getCtx() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === "suspended") {
      ctx.resume().catch(function () {});
    }
    return ctx;
  }

  function beep(freq, duration, type, gainValue, delay) {
    if (muted) return;
    const audio = getCtx();
    if (!audio) return;
    const start = audio.currentTime + (delay || 0);
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.type = type || "sine";
    osc.frequency.setValueAtTime(freq, start);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(gainValue || 0.08, start + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    osc.connect(gain);
    gain.connect(audio.destination);
    osc.start(start);
    osc.stop(start + duration + 0.02);
  }

  const Sound = {
    setMuted: function (value) {
      muted = Boolean(value);
    },
    isMuted: function () {
      return muted;
    },
    tap: function () {
      beep(520, 0.08, "triangle", 0.05);
    },
    correct: function () {
      beep(660, 0.12, "sine", 0.08);
      beep(880, 0.16, "sine", 0.08, 0.1);
    },
    wrong: function () {
      beep(240, 0.18, "triangle", 0.06);
    },
    clear: function () {
      beep(523, 0.12, "sine", 0.08);
      beep(659, 0.12, "sine", 0.08, 0.12);
      beep(784, 0.2, "sine", 0.09, 0.24);
    },
    unlock: function () {
      getCtx();
    },
  };

  global.NineQuestSound = Sound;
})(window);
