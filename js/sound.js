/**
 * Pantheon Oracle - Web Audio Procedural Synthesis Sound Engine
 * 全自研 Web Audio API 程式化神聖音效與氛圍音引擎
 * 無需外部音訊檔案，零依賴、零延遲、自帶 432Hz 西藏頌缽與天界星塵
 */

class SacredSoundEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.bgmGain = null;
    this.sfxGain = null;
    this.isMuted = false;
    this.isBgmPlaying = false;
    this.bgmNodes = [];
    this.initialized = false;
  }

  init() {
    if (this.initialized && this.ctx) {
      if (this.ctx.state === 'suspended') {
        this.ctx.resume();
      }
      return;
    }

    try {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioContextClass();

      // Master Gain
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(0.85, this.ctx.currentTime);
      this.masterGain.connect(this.ctx.destination);

      // SFX Gain
      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.setValueAtTime(0.9, this.ctx.currentTime);
      this.sfxGain.connect(this.masterGain);

      // BGM Gain
      this.bgmGain = this.ctx.createGain();
      this.bgmGain.gain.setValueAtTime(0.35, this.ctx.currentTime);
      this.bgmGain.connect(this.masterGain);

      this.initialized = true;
    } catch (e) {
      console.warn('Web Audio not supported or blocked:', e);
    }
  }

  ensureContext() {
    if (!this.initialized) {
      this.init();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  toggleMute() {
    this.isMuted = !this.isMuted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.isMuted ? 0 : 0.85, this.ctx.currentTime, 0.05);
    }
    return this.isMuted;
  }

  // 1. 西藏頌缽 / 廟宇古鐘 (Tibetan Singing Bowl)
  playBowl(freq = 216, duration = 4.5) {
    if (this.isMuted) return;
    this.ensureContext();
    if (!this.ctx) return;

    const t = this.ctx.currentTime;
    const harmonics = [
      { f: freq, gain: 0.5 },
      { f: freq * 1.004, gain: 0.4 }, // 雙頻微差產生自然的音波共振拍 (Beating)
      { f: freq * 2.76, gain: 0.2 },
      { f: freq * 5.4, gain: 0.08 }
    ];

    harmonics.forEach(h => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(h.f, t);

      gain.gain.setValueAtTime(0.001, t);
      gain.gain.exponentialRampToValueAtTime(h.gain, t + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);

      osc.connect(gain);
      gain.connect(this.sfxGain);

      osc.start(t);
      osc.stop(t + duration);
    });
  }

  // 頌缽別名相容
  playSingingBowl(freq = 216, duration = 4.5) {
    this.playBowl(freq, duration);
  }

  // 432Hz 著陸震撼衝擊波音效 (Landing Shockwave & Earth Resonance)
  playLandingImpact() {
    if (this.isMuted) return;
    this.ensureContext();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;

    // 1. 渾厚神聖低音震波 (108Hz -> 42Hz Sub-bass Rumble)
    const subOsc = this.ctx.createOscillator();
    const subGain = this.ctx.createGain();
    subOsc.type = 'sine';
    subOsc.frequency.setValueAtTime(108, now);
    subOsc.frequency.exponentialRampToValueAtTime(42, now + 1.2);

    subGain.gain.setValueAtTime(0.85, now);
    subGain.gain.exponentialRampToValueAtTime(0.001, now + 2.2);

    subOsc.connect(subGain);
    subGain.connect(this.sfxGain);
    subOsc.start(now);
    subOsc.stop(now + 2.2);

    // 2. 西藏金銅法鑼天界鳴響 (432Hz 泛音共鳴)
    [432, 864, 1296].forEach((freq, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = idx === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, now);

      const amp = 0.35 / (idx + 1);
      gain.gain.setValueAtTime(amp, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 3.2);

      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 3.2);
    });

    // 3. 金光星塵破空微風 (Bandpass Filtered Noise Shimmer)
    try {
      const bufferSize = Math.floor(this.ctx.sampleRate * 1.2);
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      const noise = this.ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(2400, now);
      filter.frequency.exponentialRampToValueAtTime(500, now + 1.2);
      filter.Q.value = 2.5;

      const noiseGain = this.ctx.createGain();
      noiseGain.gain.setValueAtTime(0.25, now);
      noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 1.2);

      noise.connect(filter);
      filter.connect(noiseGain);
      noiseGain.connect(this.sfxGain);
      noise.start(now);
      noise.stop(now + 1.2);
    } catch (e) {}
  }

  // 吉兆和弦 (Auspicious Fanfare / Sacred Revelation)
  playAuspiciousFanfare() {
    if (this.isMuted) return;
    this.ensureContext();
    if (!this.ctx) return;

    const t = this.ctx.currentTime;
    const chord = [293.66, 369.99, 440.00, 587.33, 880.00];
    chord.forEach((freq, idx) => {
      const start = t + idx * 0.08;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);

      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(0.22, start + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 2.2);

      osc.connect(gain);
      gain.connect(this.sfxGain);

      osc.start(start);
      osc.stop(start + 2.2);
    });
  }


  // 2. 天界星塵風鈴 (Celestial Pentatonic Chimes)
  playChime() {
    if (this.isMuted) return;
    this.ensureContext();
    if (!this.ctx) return;

    const t = this.ctx.currentTime;
    // 五度相生神聖音階 (Pentatonic D-major: D5, E5, F#5, A5, B5, D6)
    const notes = [587.33, 659.25, 739.99, 880.00, 987.77, 1174.66];

    notes.forEach((freq, idx) => {
      const start = t + idx * 0.06;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);

      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(0.2, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 1.2);

      osc.connect(gain);
      gain.connect(this.sfxGain);

      osc.start(start);
      osc.stop(start + 1.2);
    });
  }

  // 3. 抽籤筒搖動聲 (Divination Cylinder Shake)
  playWoodenShake() {
    if (this.isMuted) return;
    this.ensureContext();
    if (!this.ctx) return;

    const t = this.ctx.currentTime;
    const bursts = [0, 0.08, 0.16, 0.25, 0.35];

    bursts.forEach(offset => {
      const st = t + offset;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const filter = this.ctx.createBiquadFilter();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(120 + Math.random() * 80, st);

      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(450 + Math.random() * 200, st);
      filter.Q.setValueAtTime(3, st);

      gain.gain.setValueAtTime(0.001, st);
      gain.gain.linearRampToValueAtTime(0.25, st + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, st + 0.07);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.sfxGain);

      osc.start(st);
      osc.stop(st + 0.08);
    });
  }

  // 4. 擲筊落地聲 (Sacred Wooden Block Clack)
  playWoodenBlocks() {
    if (this.isMuted) return;
    this.ensureContext();
    if (!this.ctx) return;

    const t = this.ctx.currentTime;
    // 第一筊落地
    this._playSingleClick(t, 220, 0.4);
    // 第二筊彈跳
    this._playSingleClick(t + 0.09, 310, 0.25);
  }

  _playSingleClick(time, baseFreq, vol) {
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();

    osc.type = 'square';
    osc.frequency.setValueAtTime(baseFreq, time);
    osc.frequency.exponentialRampToValueAtTime(60, time + 0.04);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(800, time);

    gain.gain.setValueAtTime(vol, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.05);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(time);
    osc.stop(time + 0.05);
  }

  // 5. 翻牌呼嘯聲 (Card Flip & Glare)
  playCardFlip() {
    if (this.isMuted) return;
    this.ensureContext();
    if (!this.ctx) return;

    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(200, t);
    osc.frequency.exponentialRampToValueAtTime(800, t + 0.15);

    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1000, t);
    filter.Q.setValueAtTime(2, t);

    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(0.2, t + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.25);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(t);
    osc.stop(t + 0.25);
  }

  // 7. 神社水占清泉漣漪音 (Water Drop & Ripple)
  playWaterDrop() {
    if (this.isMuted) return;
    this.ensureContext();
    if (!this.ctx) return;

    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(900, t);
    osc.frequency.exponentialRampToValueAtTime(1800, t + 0.08);

    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(0.3, t + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.6);

    osc.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(t);
    osc.stop(t + 0.6);

    // 水波微盪低音
    const osc2 = this.ctx.createOscillator();
    const gain2 = this.ctx.createGain();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(320, t + 0.05);
    osc2.frequency.exponentialRampToValueAtTime(160, t + 0.5);

    gain2.gain.setValueAtTime(0.15, t + 0.05);
    gain2.gain.exponentialRampToValueAtTime(0.0001, t + 0.5);

    osc2.connect(gain2);
    gain2.connect(this.sfxGain);
    osc2.start(t + 0.05);
    osc2.stop(t + 0.5);
  }

  // 8. 德爾菲神聖月桂火盆 (Sacred Fire Flame Whoosh)
  playFireFlame() {
    if (this.isMuted) return;
    this.ensureContext();
    if (!this.ctx) return;

    const t = this.ctx.currentTime;
    const bufferSize = this.ctx.sampleRate * 0.8;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(250, t);
    filter.frequency.exponentialRampToValueAtTime(800, t + 0.3);
    filter.frequency.exponentialRampToValueAtTime(150, t + 0.8);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(0.35, t + 0.15);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.8);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);

    noise.start(t);
  }

  // 9. 北歐盧恩符文玄武岩石撞擊 (Rune Stones Casting)
  playRuneStones() {
    if (this.isMuted) return;
    this.ensureContext();
    if (!this.ctx) return;

    const t = this.ctx.currentTime;
    [0, 0.08, 0.17].forEach((delay, idx) => {
      const st = t + delay;
      this._playSingleClick(st, 160 + idx * 40, 0.4 - idx * 0.08);
    });
    // 伴隨遠古低頻迴響
    this.playBowl(144, 3.0);
  }

  // 10. 希臘里拉琴滑音 (Greek Lyre Harp Arpeggio)
  playHarp() {
    if (this.isMuted) return;
    this.ensureContext();
    if (!this.ctx) return;

    const t = this.ctx.currentTime;
    const freqs = [329.63, 440.0, 493.88, 659.25, 880.0]; // E, A, B, E, A
    freqs.forEach((f, i) => {
      const st = t + i * 0.07;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, st);

      gain.gain.setValueAtTime(0.0001, st);
      gain.gain.linearRampToValueAtTime(0.2, st + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, st + 1.2);

      osc.connect(gain);
      gain.connect(this.sfxGain);

      osc.start(st);
      osc.stop(st + 1.2);
    });
  }

  // 6.5 祈禱啟動銅磬 (Prayer Meditation Bell)
  playPrayerBell() {
    if (this.isMuted) return;
    this.ensureContext();
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(528, t); // 528Hz DNA 奇蹟修復赫茲
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(0.25, t + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 2.8);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(t);
    osc.stop(t + 2.8);
  }

  // 6.6 機緣隱退微風音 (Unmanifested Soft Mist Chime)
  playUnmanifestedMist() {
    if (this.isMuted) return;
    this.ensureContext();
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    // 溫和漸降的和弦，撫慰心靈
    [440, 392, 329.63, 261.63].forEach((f, idx) => {
      const st = t + idx * 0.15;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, st);
      gain.gain.setValueAtTime(0.0001, st);
      gain.gain.linearRampToValueAtTime(0.12, st + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, st + 1.6);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(st);
      osc.stop(st + 1.6);
    });
  }

  // 6.7 天界光明 (Celestial Descent Fanfare)
  playCelestialFanfare() {
    if (this.isMuted) return;
    this.ensureContext();
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    // 宏偉金光和弦：C5, G5, C6, E6, G6
    const chord = [523.25, 783.99, 1046.50, 1318.51, 1567.98];
    chord.forEach((freq, idx) => {
      const start = t + idx * 0.07;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(0.22, start + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 2.4);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(start);
      osc.stop(start + 2.4);
    });
  }

  // 6.8 江海汪洋 (Water Tidal & Droplet Ripple)
  playWaterSplashRipple() {
    if (this.isMuted) return;
    this.ensureContext();
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    // 水流波動與水滴湧現音 (流動滑音)
    const tones = [220, 330, 440, 587.33, 880];
    tones.forEach((baseF, idx) => {
      const st = t + idx * 0.09;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      // 滑音效果 (向上滑升，如海浪湧現)
      osc.frequency.setValueAtTime(baseF * 0.85, st);
      osc.frequency.exponentialRampToValueAtTime(baseF * 1.15, st + 0.25);
      gain.gain.setValueAtTime(0.0001, st);
      gain.gain.linearRampToValueAtTime(0.18, st + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.0001, st + 1.8);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(st);
      osc.stop(st + 1.8);
    });
  }

  // 6.9 烈火雷霆 (Fire & Thunder Burst)
  playFireThunderBurst() {
    if (this.isMuted) return;
    this.ensureContext();
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    // 低頻雷鳴衝擊
    const thunderOsc = this.ctx.createOscillator();
    const thunderGain = this.ctx.createGain();
    thunderOsc.type = 'sawtooth';
    thunderOsc.frequency.setValueAtTime(95, t);
    thunderOsc.frequency.exponentialRampToValueAtTime(32, t + 0.8);
    thunderGain.gain.setValueAtTime(0.3, t);
    thunderGain.gain.exponentialRampToValueAtTime(0.0001, t + 1.5);
    thunderOsc.connect(thunderGain);
    thunderGain.connect(this.sfxGain);
    thunderOsc.start(t);
    thunderOsc.stop(t + 1.5);

    // 高頻烈焰火花爆鳴
    const burstNotes = [440, 554.37, 659.25, 880];
    burstNotes.forEach((f, idx) => {
      const st = t + 0.05 + idx * 0.05;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, st);
      gain.gain.setValueAtTime(0.0001, st);
      gain.gain.linearRampToValueAtTime(0.18, st + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, st + 0.9);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(st);
      osc.stop(st + 0.9);
    });
  }

  // 6.10 幽冥大地 (Underworld Chthonic Deep Gong)
  playUnderworldDeepChime() {
    if (this.isMuted) return;
    this.ensureContext();
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    // 深邃低沉大銅鑼 (72Hz 幽冥低鳴)
    const deepOsc = this.ctx.createOscillator();
    const deepGain = this.ctx.createGain();
    deepOsc.type = 'sine';
    deepOsc.frequency.setValueAtTime(72, t);
    deepGain.gain.setValueAtTime(0.35, t);
    deepGain.gain.exponentialRampToValueAtTime(0.0001, t + 3.2);
    deepOsc.connect(deepGain);
    deepGain.connect(this.sfxGain);
    deepOsc.start(t);
    deepOsc.stop(t + 3.2);

    // 紫氣神秘和聲
    [144, 216, 288, 432].forEach((f, idx) => {
      const st = t + 0.1 + idx * 0.1;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, st);
      gain.gain.setValueAtTime(0.0001, st);
      gain.gain.linearRampToValueAtTime(0.14, st + 0.06);
      gain.gain.exponentialRampToValueAtTime(0.0001, st + 2.5);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(st);
      osc.stop(st + 2.5);
    });
  }

  // 6.11 密林森羅 (Nature & Woodland Emerald Harp)
  playNatureWoodlandChime() {
    if (this.isMuted) return;
    this.ensureContext();
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    // 綠色森林五度和弦 (E4, G4, A4, B4, D5, E5)
    const notes = [329.63, 392.00, 440.00, 493.88, 587.33, 659.25];
    notes.forEach((f, idx) => {
      const st = t + idx * 0.08;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, st);
      gain.gain.setValueAtTime(0.0001, st);
      gain.gain.linearRampToValueAtTime(0.2, st + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, st + 1.8);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(st);
      osc.stop(st + 1.8);
    });
  }

  // 7. 432Hz 宇宙深邃冥想背景氛圍音 (Sacred 432Hz Ambient Drone BGM)
  toggleBgm() {
    this.ensureContext();
    if (!this.ctx) return false;

    if (this.isBgmPlaying) {
      this.stopBgm();
      return false;
    } else {
      this.startBgm();
      return true;
    }
  }

  startBgm() {
    if (this.isBgmPlaying || !this.ctx) return;
    const t = this.ctx.currentTime;

    // 清理舊節點
    this.stopBgm();

    // 432Hz 基礎音的次諧波 (108Hz, 216Hz, 324Hz)
    const baseFreqs = [108, 108.5, 216, 216.7];

    baseFreqs.forEach(f => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const filter = this.ctx.createBiquadFilter();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, t);

      // 慢速濾波器創造冥想呼氣與吸氣律動感
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(320, t);

      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(0.12, t + 3.0); // 3秒平滑淡入

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.bgmGain);

      osc.start(t);
      this.bgmNodes.push({ osc, gain });
    });

    this.isBgmPlaying = true;
  }

  stopBgm() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this.bgmNodes.forEach(node => {
      try {
        node.gain.gain.linearRampToValueAtTime(0.0001, t + 1.5);
        setTimeout(() => {
          try { node.osc.stop(); node.osc.disconnect(); } catch (e) {}
        }, 1600);
      } catch (e) {}
    });
    this.bgmNodes = [];
    this.isBgmPlaying = false;
  }
}

// 建立全域單例
window.soundEngine = new SacredSoundEngine();
