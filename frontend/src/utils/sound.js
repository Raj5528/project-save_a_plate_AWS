// Warm, muffled ceramic/felt-bowl "pa-tingggg" (no water-drop pitch bend)
export function playSoothingChime() {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
  
      const ctx = new AudioCtx();
      const now = ctx.currentTime;
  
      // Heavy low-pass filter so it sounds softly muffled and cozy
      const muffle = ctx.createBiquadFilter();
      muffle.type = 'lowpass';
      muffle.frequency.setValueAtTime(750, now);
      muffle.connect(ctx.destination);
  
      // 1. Soft muted "pa" wooden tap at the start
      const tapOsc = ctx.createOscillator();
      const tapGain = ctx.createGain();
      tapOsc.type = 'sine';
      tapOsc.frequency.setValueAtTime(220, now); // Low warm thud (A3)
  
      tapGain.gain.setValueAtTime(0.0001, now);
      tapGain.gain.linearRampToValueAtTime(0.12, now + 0.01);
      tapGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.09);
  
      tapOsc.connect(tapGain);
      tapGain.connect(muffle);
      tapOsc.start(now);
      tapOsc.stop(now + 0.1);
  
      // 2. Muffled resonant "tingggg" ring-out (two steady harmonic tones)
      const tones = [
        { freq: 440.0, vol: 0.08, dur: 1.05 },  // Warm A4 fundamental
        { freq: 659.25, vol: 0.035, dur: 0.85 }, // Soft E5 overtone
      ];
  
      tones.forEach(({ freq, vol, dur }) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
  
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + 0.035); // Steady pitch—no droplet sweep
  
        gain.gain.setValueAtTime(0.0001, now + 0.035);
        gain.gain.linearRampToValueAtTime(vol, now + 0.06);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.035 + dur);
  
        osc.connect(gain);
        gain.connect(muffle);
  
        osc.start(now + 0.035);
        osc.stop(now + 0.035 + dur + 0.05);
      });
    } catch {
      // Fail silently if browser blocks audio
    }
  }