/*************************************************************************
 * 1. SOUND ENGINE (Web Audio API - Sonido de piedra sobre madera Kaya)
 *************************************************************************/
const SoundEngine = (() => {
  let ctx = null;
  let muted = false;

  function init() {
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) ctx = new AudioCtx();
    }
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
  }

  // Sonido seco y cálido de piedra tocando la madera
  function playStone() {
    if (muted) return;
    try {
      init();
      if (!ctx) return;
      const now = ctx.currentTime;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(520 + Math.random() * 70, now);
      osc.frequency.exponentialRampToValueAtTime(140, now + 0.045);

      gain.gain.setValueAtTime(0.28, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.06);

      const bufferSize = Math.floor(ctx.sampleRate * 0.04);
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.25));
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 950;
      filter.Q.value = 2.5;

      const noiseGain = ctx.createGain();
      noiseGain.gain.setValueAtTime(0.22, now);
      noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);

      noise.connect(filter);
      filter.connect(noiseGain);
      noiseGain.connect(ctx.destination);
      noise.start(now);
    } catch (e) {
      // Silencioso si el navegador bloquea audio
    }
  }

  function playCapture() {
    if (muted) return;
    playStone();
    setTimeout(() => playStone(), 85);
  }

  function applyMuteUI() {
    const onIcon = document.getElementById('icon-sound-on');
    const offIcon = document.getElementById('icon-sound-off');
    if (onIcon) onIcon.classList.toggle('hidden', muted);
    if (offIcon) offIcon.classList.toggle('hidden', !muted);
  }

  function setMuted(nextMuted) {
    muted = Boolean(nextMuted);
    applyMuteUI();
  }

  function toggleMute() {
    muted = !muted;
    applyMuteUI();
    if (typeof ProgressModule !== 'undefined' && ProgressModule.setPreferences) {
      ProgressModule.setPreferences({ muted });
    }
  }

  return { playStone, playCapture, toggleMute, setMuted };
})();
