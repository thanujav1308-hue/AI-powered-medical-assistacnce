const IST_TIMEZONE = 'Asia/Kolkata';

export function getISTDateString(date = new Date()): string {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: IST_TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date);

  const year = parts.find((p) => p.type === 'year')?.value ?? '2026';
  const month = parts.find((p) => p.type === 'month')?.value ?? '01';
  const day = parts.find((p) => p.type === 'day')?.value ?? '01';
  return `${year}-${month}-${day}`;
}

export function getISTHHMM(date = new Date()): string {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: IST_TIMEZONE,
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(date);

  const hour = parts.find((p) => p.type === 'hour')?.value ?? '00';
  const minute = parts.find((p) => p.type === 'minute')?.value ?? '00';
  return `${hour}:${minute}`;
}

export function getISTClock12Hour(date = new Date()): string {
  return new Intl.DateTimeFormat('en-IN', {
    timeZone: IST_TIMEZONE,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  })
    .format(date)
    .toUpperCase();
}

export function formatHHMMToIST(hhmm: string): string {
  const match = /^(\d{2}):(\d{2})$/.exec(hhmm.trim());
  if (!match) return `${hhmm} IST`;
  const h24 = Number(match[1]);
  const mins = match[2];
  if (Number.isNaN(h24) || h24 < 0 || h24 > 23) return `${hhmm} IST`;
  const period = h24 >= 12 ? 'PM' : 'AM';
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${String(h12).padStart(2, '0')}:${mins} ${period} IST`;
}

export function getISTSecondsOfDay(date = new Date()): number {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: IST_TIMEZONE,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(date);

  const hour = Number(parts.find((p) => p.type === 'hour')?.value ?? '0');
  const minute = Number(parts.find((p) => p.type === 'minute')?.value ?? '0');
  const second = Number(parts.find((p) => p.type === 'second')?.value ?? '0');
  return hour * 3600 + minute * 60 + second;
}

export function formatCountdownMMSS(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  if (hrs > 0) {
    return `${hrs}h ${String(mins).padStart(2, '0')}m ${String(secs).padStart(2, '0')}s`;
  }
  return `${String(mins).padStart(2, '0')}m ${String(secs).padStart(2, '0')}s`;
}

export interface HabitWindowEvaluation {
  hasSchedule: boolean;
  phase: 'unscheduled' | 'completed' | 'upcoming' | 'active' | 'missed';
  remainingSeconds: number;
  totalWindowSeconds: number;
  endTimeHHMM: string;
  startsInSeconds: number;
}

export function evaluateHabitWindow(
  scheduledTime: string | undefined,
  windowMinutes: number | undefined,
  completedToday: boolean,
  nowIstSeconds: number
): HabitWindowEvaluation {
  if (!scheduledTime || !/^\d{2}:\d{2}$/.test(scheduledTime)) {
    return {
      hasSchedule: false,
      phase: completedToday ? 'completed' : 'unscheduled',
      remainingSeconds: 0,
      totalWindowSeconds: 0,
      endTimeHHMM: '',
      startsInSeconds: 0,
    };
  }

  const [hh, mm] = scheduledTime.split(':').map(Number);
  const startSec = hh * 3600 + mm * 60;
  const durMin = windowMinutes && windowMinutes > 0 ? windowMinutes : 30;
  const totalSec = durMin * 60;
  const endSec = startSec + totalSec;
  const endTotalMin = (hh * 60 + mm + durMin) % (24 * 60);
  const endHH = String(Math.floor(endTotalMin / 60)).padStart(2, '0');
  const endMM = String(endTotalMin % 60).padStart(2, '0');
  const endTimeHHMM = `${endHH}:${endMM}`;

  if (completedToday) {
    return {
      hasSchedule: true,
      phase: 'completed',
      remainingSeconds: 0,
      totalWindowSeconds: totalSec,
      endTimeHHMM,
      startsInSeconds: 0,
    };
  }

  if (nowIstSeconds < startSec) {
    return {
      hasSchedule: true,
      phase: 'upcoming',
      remainingSeconds: totalSec,
      totalWindowSeconds: totalSec,
      endTimeHHMM,
      startsInSeconds: startSec - nowIstSeconds,
    };
  }

  if (nowIstSeconds <= endSec) {
    return {
      hasSchedule: true,
      phase: 'active',
      remainingSeconds: endSec - nowIstSeconds,
      totalWindowSeconds: totalSec,
      endTimeHHMM,
      startsInSeconds: 0,
    };
  }

  return {
    hasSchedule: true,
    phase: 'missed',
    remainingSeconds: 0,
    totalWindowSeconds: totalSec,
    endTimeHHMM,
    startsInSeconds: 0,
  };
}
