let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  return audioCtx;
}

export async function unlockAlarmAudio(): Promise<boolean> {
  const ctx = getAudioContext();
  if (!ctx) return false;
  if (ctx.state === 'suspended') {
    try {
      await ctx.resume();
    } catch {
      return false;
    }
  }
  return ctx.state === 'running';
}

function scheduleTone(
  ctx: AudioContext,
  freq: number,
  startOffset: number,
  duration: number,
  peakGain = 0.22
): void {
  const startTime = ctx.currentTime + startOffset;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = 'triangle';
  osc.frequency.setValueAtTime(freq, startTime);

  gain.gain.setValueAtTime(0.0001, startTime);
  gain.gain.exponentialRampToValueAtTime(peakGain, startTime + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(startTime);
  osc.stop(startTime + duration + 0.02);
}

export async function playReminderAlarm(): Promise<boolean> {
  const ready = await unlockAlarmAudio();
  const ctx = getAudioContext();
  if (!ready || !ctx) return false;

  // Two clear ascending medical alert chimes
  scheduleTone(ctx, 880, 0.0, 0.18);
  scheduleTone(ctx, 1174.66, 0.18, 0.22);
  scheduleTone(ctx, 1318.51, 0.38, 0.3);

  scheduleTone(ctx, 880, 0.8, 0.18);
  scheduleTone(ctx, 1174.66, 0.98, 0.22);
  scheduleTone(ctx, 1318.51, 1.18, 0.35);

  return true;
}

export async function playHabitIntimation(): Promise<boolean> {
  const ready = await unlockAlarmAudio();
  const ctx = getAudioContext();
  if (!ready || !ctx) return false;

  // Crisp rising wellness triad to announce an active habit window
  scheduleTone(ctx, 659.25, 0.0, 0.16, 0.2);
  scheduleTone(ctx, 783.99, 0.15, 0.16, 0.2);
  scheduleTone(ctx, 1046.5, 0.3, 0.32, 0.24);
  scheduleTone(ctx, 1318.51, 0.52, 0.38, 0.22);

  return true;
}
