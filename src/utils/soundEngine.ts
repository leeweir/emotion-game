// 治愈系无外部依赖音效与温和中文语音引擎 (针对 iPad Web Audio 解锁优化)

class SoundEngine {
  private ctx: AudioContext | null = null;
  private muted: boolean = false;
  private unlocked: boolean = false;

  constructor() {
    if (typeof window !== 'undefined') {
      const savedMute = window.localStorage.getItem('huhu_muted');
      this.muted = savedMute === 'true';

      const unlock = () => {
        this.ensureContext();
        if (!this.unlocked && this.ctx && this.ctx.state === 'running') {
          this.unlocked = true;
          window.removeEventListener('pointerdown', unlock);
          window.removeEventListener('touchstart', unlock);
        }
      };
      window.addEventListener('pointerdown', unlock, { passive: true });
      window.addEventListener('touchstart', unlock, { passive: true });
    }
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setMuted(mute: boolean): void {
    this.muted = mute;
    if (typeof window !== 'undefined') {
      window.localStorage.setItem('huhu_muted', String(mute));
      if (mute && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    }
  }

  public stopSpeech(): void {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }

  public speak(text: string, onEnd?: () => void): void {
    if (this.muted || typeof window === 'undefined' || !('speechSynthesis' in window)) {
      if (onEnd) setTimeout(onEnd, 300);
      return;
    }

    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = 'zh-CN';
      utter.rate = 0.92; // 舒缓温和的绘本讲述语速
      utter.pitch = 1.06;
      utter.volume = 0.95;

      const voices = window.speechSynthesis.getVoices();
      const zhVoices = voices.filter(
        (v) => v.lang.includes('zh-CN') || v.lang.includes('zh_CN') || v.lang.startsWith('zh')
      );
      const preferred =
        zhVoices.find((v) => /Tingting|Ting-Ting|Meijia|Xiaoxiao|Lili/i.test(v.name)) ||
        zhVoices[0];
      if (preferred) {
        utter.voice = preferred;
      }

      if (onEnd) {
        utter.onend = () => onEnd();
        utter.onerror = () => onEnd();
      }
      window.speechSynthesis.speak(utter);
    } catch {
      if (onEnd) onEnd();
    }
  }

  // 温润木琴轻点音
  public playTap(): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(523.25, now); // C5
    osc.frequency.exponentialRampToValueAtTime(587.33, now + 0.07); // D5

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.14, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.2);
  }

  // 同频再降频：乌云嘭嘭垫戳破音（progress 0 -> 1 音高逐步沉降、余韵变长）
  public playCloudPop(calmProgress: number): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    // 五声音阶从清脆逐渐降到低沉温润：G5, E5, D5, C5, A4, G4, E4, C4
    const scale = [783.99, 659.25, 587.33, 523.25, 440.0, 392.0, 329.63, 261.63];
    const idx = Math.min(scale.length - 1, Math.floor(calmProgress * scale.length));
    const freq = scale[idx];
    const duration = 0.22 + calmProgress * 0.35;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq * 1.06, now);
    osc.frequency.exponentialRampToValueAtTime(freq, now + 0.06);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.18, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  // 小乌龟握紧冰块提示音
  public playIceSqueeze(): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const notes = [587.33, 659.25, 783.99];
    notes.forEach((freq, i) => {
      const now = ctx.currentTime + i * 0.08;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.1, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.3);
    });
  }

  // 小乌龟冰块融化松拳音（温暖下行竖琴泛音）
  public playWarmMelt(): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const notes = [659.25, 587.33, 523.25, 392.0, 329.63, 261.63];
    notes.forEach((freq, i) => {
      const now = ctx.currentTime + i * 0.11;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.13, now + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.65);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.7);
    });
  }

  // 呼吸和弦音（吸气柔和上扬，呼气柔和沉降）
  public playBreathChord(phase: 'inhale' | 'exhale'): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const freqs = phase === 'inhale' ? [261.63, 329.63, 392.0] : [349.23, 293.66, 261.63];
    const dur = phase === 'inhale' ? 1.8 : 2.4;
    const now = ctx.currentTime;

    freqs.forEach((f) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.055, now + 0.45);
      gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + dur + 0.05);
    });
  }

  // 获得露珠 / 点亮魔法风铃声
  public playDewdrop(): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, i) => {
      const now = ctx.currentTime + i * 0.09;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.13, now + 0.018);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.5);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.55);
    });
  }

  // 哄睡八音盒摇篮曲短句
  public playLullaby(): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const melody = [
      { f: 523.25, t: 0 },
      { f: 659.25, t: 0.35 },
      { f: 587.33, t: 0.7 },
      { f: 392.0, t: 1.05 },
      { f: 329.63, t: 1.45 },
      { f: 261.63, t: 1.9 },
    ];
    melody.forEach((n) => {
      const now = ctx.currentTime + n.t;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(n.f, now);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.1, now + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.8);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.85);
    });
  }
}

export const sound = new SoundEngine();
