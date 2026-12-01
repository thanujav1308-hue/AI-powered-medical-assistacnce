import { BellRing, Check, Clock, Minus, Plus, Timer, Trash2, Volume2, VolumeX } from 'lucide-react';
import { useState } from 'react';
import type { HabitItem } from '../types';
import {
  evaluateHabitWindow,
  formatCountdownMMSS,
  formatHHMMToIST,
  getISTHHMM,
} from '../utils/istTime';

interface HabitsViewProps {
  habits: HabitItem[];
  nowIstSeconds: number;
  isAuthenticated: boolean;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onCreateHabit: (payload: {
    title: string;
    category: string;
    targetCount: number;
    unit: string;
    scheduledTime?: string;
    windowMinutes?: number;
  }) => Promise<void>;
  onUpdateProgress: (id: number, payload: { delta?: number; toggle?: boolean }) => Promise<void>;
  onDeleteHabit: (id: number) => Promise<void>;
}

interface UnitPreset {
  label: string;
  targetCount: number;
  unit: string;
}

interface SchedulePreset {
  label: string;
  targetCount: number;
  unit: string;
  windowMinutes: number;
}

type CategoryConfig =
  | {
      mode: 'units';
      fieldLabel: string;
      placeholder: string;
      defaultIndex: number;
      presets: UnitPreset[];
    }
  | {
      mode: 'schedule';
      fieldLabel: string;
      placeholder: string;
      defaultIndex: number;
      presets: SchedulePreset[];
    };

const CATEGORY_CONFIG: Record<string, CategoryConfig> = {
  Hydration: {
    mode: 'units',
    fieldLabel: 'Units',
    placeholder: 'e.g., Drink Water',
    defaultIndex: 2,
    presets: [
      { label: '4 glasses', targetCount: 4, unit: 'glasses' },
      { label: '6 glasses', targetCount: 6, unit: 'glasses' },
      { label: '8 glasses', targetCount: 8, unit: 'glasses' },
      { label: '10 glasses', targetCount: 10, unit: 'glasses' },
      { label: '2 litres', targetCount: 2, unit: 'litres' },
      { label: '3 litres', targetCount: 3, unit: 'litres' },
    ],
  },
  'Physical Activity': {
    mode: 'schedule',
    fieldLabel: 'Time Schedule (IST)',
    placeholder: 'e.g., Brisk Walking',
    defaultIndex: 2,
    presets: [
      { label: '5 min window', targetCount: 5, unit: 'minutes', windowMinutes: 5 },
      { label: '15 min window', targetCount: 15, unit: 'minutes', windowMinutes: 15 },
      { label: '30 min window', targetCount: 30, unit: 'minutes', windowMinutes: 30 },
      { label: '45 min window', targetCount: 45, unit: 'minutes', windowMinutes: 45 },
      { label: '60 min window', targetCount: 60, unit: 'minutes', windowMinutes: 60 },
    ],
  },
  'Sleep Hygiene': {
    mode: 'schedule',
    fieldLabel: 'Time Schedule (IST)',
    placeholder: 'e.g., Wind-Down & Sleep',
    defaultIndex: 1,
    presets: [
      { label: '15 min wind-down', targetCount: 15, unit: 'minutes', windowMinutes: 15 },
      { label: '30 min · 8h sleep', targetCount: 8, unit: 'hours', windowMinutes: 30 },
      { label: '30 min · 7h sleep', targetCount: 7, unit: 'hours', windowMinutes: 30 },
      { label: '30 min · 6h sleep', targetCount: 6, unit: 'hours', windowMinutes: 30 },
    ],
  },
  Nutrition: {
    mode: 'units',
    fieldLabel: 'Units',
    placeholder: 'e.g., Fruit & Veg Intake',
    defaultIndex: 1,
    presets: [
      { label: '2 servings', targetCount: 2, unit: 'servings' },
      { label: '3 meals', targetCount: 3, unit: 'meals' },
      { label: '5 servings', targetCount: 5, unit: 'servings' },
      { label: '1 healthy bowl', targetCount: 1, unit: 'bowl' },
    ],
  },
  'Mental Wellness': {
    mode: 'schedule',
    fieldLabel: 'Time Schedule (IST)',
    placeholder: 'e.g., Mindful Breathing',
    defaultIndex: 1,
    presets: [
      { label: '5 min window', targetCount: 5, unit: 'minutes', windowMinutes: 5 },
      { label: '10 min window', targetCount: 10, unit: 'minutes', windowMinutes: 10 },
      { label: '15 min window', targetCount: 15, unit: 'minutes', windowMinutes: 15 },
      { label: '20 min window', targetCount: 20, unit: 'minutes', windowMinutes: 20 },
    ],
  },
  'Preventive Care': {
    mode: 'schedule',
    fieldLabel: 'Time Schedule (IST)',
    placeholder: 'e.g., Blood Pressure Check',
    defaultIndex: 1,
    presets: [
      { label: '5 min check-in', targetCount: 1, unit: 'check', windowMinutes: 5 },
      { label: '10 min window', targetCount: 10, unit: 'minutes', windowMinutes: 10 },
      { label: '15 min window', targetCount: 15, unit: 'minutes', windowMinutes: 15 },
      { label: '30 min window', targetCount: 30, unit: 'minutes', windowMinutes: 30 },
    ],
  },
};

const HABIT_CATEGORIES = Object.keys(CATEGORY_CONFIG);

export function HabitsView({
  habits,
  nowIstSeconds,
  isAuthenticated,
  soundEnabled,
  onToggleSound,
  onCreateHabit,
  onUpdateProgress,
  onDeleteHabit,
}: HabitsViewProps) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Hydration');
  const [presetIndex, setPresetIndex] = useState(2);
  const [scheduledTime, setScheduledTime] = useState(() =>
    getISTHHMM(new Date(Date.now() + 60_000))
  );
  const [filter, setFilter] = useState<'all' | 'pending' | 'completed'>('all');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const activeConfig = CATEGORY_CONFIG[category] ?? CATEGORY_CONFIG.Hydration;

  const handleCategoryChange = (nextCategory: string) => {
    setCategory(nextCategory);
    const nextConfig = CATEGORY_CONFIG[nextCategory] ?? CATEGORY_CONFIG.Hydration;
    setPresetIndex(nextConfig.defaultIndex);
    if (nextConfig.mode === 'schedule') {
      setScheduledTime(getISTHHMM(new Date(Date.now() + 60_000)));
    }
  };

  const completedCount = habits.filter((h) => h.completedToday).length;
  const completionRate =
    habits.length > 0 ? Math.round((completedCount / habits.length) * 100) : 0;

  const activeWindows = habits
    .map((habit) => ({
      habit,
      win: evaluateHabitWindow(
        habit.scheduledTime,
        habit.windowMinutes,
        habit.completedToday,
        nowIstSeconds
      ),
    }))
    .filter((entry) => entry.win.phase === 'active');

  const filtered = habits.filter((h) => {
    if (filter === 'pending') return !h.completedToday;
    if (filter === 'completed') return h.completedToday;
    return true;
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Please enter a habit name.');
      return;
    }
    setError(null);
    setSubmitting(true);
    try {
      if (activeConfig.mode === 'units') {
        const preset = activeConfig.presets[presetIndex] ?? activeConfig.presets[0];
        await onCreateHabit({
          title: title.trim(),
          category,
          targetCount: preset.targetCount,
          unit: preset.unit,
          scheduledTime: '',
          windowMinutes: 0,
        });
      } else {
        const preset = activeConfig.presets[presetIndex] ?? activeConfig.presets[0];
        await onCreateHabit({
          title: title.trim(),
          category,
          targetCount: preset.targetCount,
          unit: preset.unit,
          scheduledTime,
          windowMinutes: preset.windowMinutes,
        });
      }
      setTitle('');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to save habit.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Summary + Filter */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-lg font-semibold text-slate-900">
            Daily Habit Tracker
          </h2>
          <p className="text-sm text-slate-500 mt-0.5">
            {isAuthenticated
              ? 'Synced with your SQLite health profile · IST scheduled task alerts enabled'
              : 'Interactive workspace · Sign in to save habits across sessions'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="text-right mr-1">
            <p className="text-xs text-slate-500">Daily Completion</p>
            <p className="font-mono text-lg font-semibold text-slate-900 tabular-nums">
              {completedCount}/{habits.length} · {completionRate}%
            </p>
          </div>

          <button
            type="button"
            onClick={onToggleSound}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap ${
              soundEnabled
                ? 'border-teal-200 bg-teal-50 text-teal-800 hover:bg-teal-100'
                : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
            }`}
          >
            {soundEnabled ? (
              <>
                <Volume2 className="h-3.5 w-3.5" />
                <span>Task Chime On</span>
              </>
            ) : (
              <>
                <VolumeX className="h-3.5 w-3.5" />
                <span>Muted</span>
              </>
            )}
          </button>

          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
            {(['all', 'pending', 'completed'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setFilter(tab)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium capitalize transition-colors whitespace-nowrap ${
                  filter === tab
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Live Active Scheduled Window Intimation Banner */}
      {activeWindows.length > 0 && (
        <div className="space-y-3">
          {activeWindows.map(({ habit, win }) => {
            const pctLeft =
              win.totalWindowSeconds > 0
                ? Math.max(0, Math.min(100, Math.round((win.remainingSeconds / win.totalWindowSeconds) * 100)))
                : 0;
            const isClosingSoon = win.remainingSeconds <= 120;
            return (
              <div
                key={`active-${habit.id}`}
                className={`rounded-xl border p-5 space-y-3 ${
                  isClosingSoon
                    ? 'bg-amber-50 border-amber-300'
                    : 'bg-teal-50/80 border-teal-200'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-teal-800">
                      <BellRing className={`h-4 w-4 ${isClosingSoon ? 'text-amber-700' : 'text-teal-700'}`} />
                      <span className={isClosingSoon ? 'text-amber-800' : 'text-teal-800'}>
                        {isClosingSoon
                          ? 'Closing Soon · Complete Within Scheduled Window'
                          : 'Time Now · Scheduled Activity Window Open'}
                      </span>
                    </div>
                    <h3 className="font-display text-base font-bold text-slate-900">
                      {habit.title}
                    </h3>
                    <p className="text-xs text-slate-600">
                      {habit.category} · Window:{' '}
                      <span className="font-mono tabular-nums">
                        {formatHHMMToIST(habit.scheduledTime ?? '')} – {formatHHMMToIST(win.endTimeHHMM)}
                      </span>
                    </p>
                  </div>

                  <div className="flex items-center gap-4 shrink-0">
                    <div className="text-left sm:text-right">
                      <p className="text-[11px] font-medium text-slate-500">Time Remaining</p>
                      <p
                        className={`font-mono text-lg font-bold tabular-nums ${
                          isClosingSoon ? 'text-amber-800' : 'text-teal-800'
                        }`}
                      >
                        {formatCountdownMMSS(win.remainingSeconds)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => void onUpdateProgress(habit.id, { toggle: true })}
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 transition-colors whitespace-nowrap"
                    >
                      <Check className="h-4 w-4" />
                      <span>Complete Task</span>
                    </button>
                  </div>
                </div>

                <div className="h-2 w-full bg-white/80 rounded-full overflow-hidden border border-slate-200/70">
                  <div
                    className={`h-full transition-all duration-500 ${
                      isClosingSoon ? 'bg-amber-500' : 'bg-teal-600'
                    }`}
                    style={{ width: `${pctLeft}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add Habit Form — 3 fields only */}
      <form
        onSubmit={handleSubmit}
        className="bg-white border border-slate-200 rounded-xl p-5 space-y-4"
      >
        <h3 className="text-sm font-semibold text-slate-900">Add Daily Habit</h3>
        {error && (
          <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
            {error}
          </p>
        )}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-end">
          <div className="lg:col-span-4">
            <label className="block text-xs font-medium text-slate-600 mb-1">Habit Name</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={activeConfig.placeholder}
              maxLength={80}
              className="w-full px-3.5 py-2 rounded-lg border border-slate-200 bg-slate-50 text-sm focus:outline-none focus:bg-white focus:border-teal-600"
            />
          </div>

          <div className="lg:col-span-3">
            <label className="block text-xs font-medium text-slate-600 mb-1">Category</label>
            <select
              value={category}
              onChange={(e) => handleCategoryChange(e.target.value)}
              className="w-full px-3.5 py-2 rounded-lg border border-slate-200 bg-slate-50 text-sm focus:outline-none focus:bg-white focus:border-teal-600"
            >
              {HABIT_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div className="lg:col-span-4">
            <label className="block text-xs font-medium text-slate-600 mb-1">
              {activeConfig.fieldLabel}
            </label>
            {activeConfig.mode === 'units' ? (
              <select
                value={presetIndex}
                onChange={(e) => setPresetIndex(Number(e.target.value))}
                className="w-full px-3.5 py-2 rounded-lg border border-slate-200 bg-slate-50 text-sm focus:outline-none focus:bg-white focus:border-teal-600"
              >
                {activeConfig.presets.map((preset, idx) => (
                  <option key={preset.label} value={idx}>
                    {preset.label}
                  </option>
                ))}
              </select>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="time"
                  value={scheduledTime}
                  onChange={(e) => setScheduledTime(e.target.value)}
                  aria-label="Scheduled start time in IST"
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 font-mono text-sm tabular-nums focus:outline-none focus:bg-white focus:border-teal-600"
                />
                <select
                  value={presetIndex}
                  onChange={(e) => setPresetIndex(Number(e.target.value))}
                  aria-label="Completion time window"
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 text-sm focus:outline-none focus:bg-white focus:border-teal-600"
                >
                  {activeConfig.presets.map((preset, idx) => (
                    <option key={preset.label} value={idx}>
                      {preset.label}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          <div className="lg:col-span-1">
            <button
              type="submit"
              disabled={submitting}
              className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-teal-600 text-white text-sm font-medium hover:bg-teal-700 disabled:opacity-50 transition-colors whitespace-nowrap"
            >
              <Plus className="h-4 w-4" />
              <span>Add</span>
            </button>
          </div>
        </div>
      </form>

      {/* Habits Data Grid */}
      {filtered.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-2">
          <p className="text-sm font-medium text-slate-900">
            {habits.length === 0
              ? 'No habits added yet. Create your first wellness goal above.'
              : 'No habits match the selected filter.'}
          </p>
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-200 overflow-hidden">
          {filtered.map((habit) => {
            const pct = Math.min(100, Math.round((habit.currentCount / habit.targetCount) * 100));
            const win = evaluateHabitWindow(
              habit.scheduledTime,
              habit.windowMinutes,
              habit.completedToday,
              nowIstSeconds
            );

            return (
              <div
                key={habit.id}
                className={`p-4 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors ${
                  win.phase === 'active'
                    ? 'bg-teal-50/40 hover:bg-teal-50/60'
                    : 'hover:bg-slate-50/70'
                }`}
              >
                <div className="flex items-start sm:items-center gap-3.5 min-w-0 flex-1">
                  <button
                    type="button"
                    onClick={() => void onUpdateProgress(habit.id, { toggle: true })}
                    aria-label={`Toggle ${habit.title}`}
                    className={`mt-0.5 sm:mt-0 h-5 w-5 rounded border flex items-center justify-center shrink-0 transition-colors ${
                      habit.completedToday
                        ? 'bg-emerald-600 border-emerald-600 text-white'
                        : 'border-slate-300 bg-white hover:border-teal-600'
                    }`}
                  >
                    {habit.completedToday && <Check className="h-3.5 w-3.5" />}
                  </button>

                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`text-sm font-semibold ${
                          habit.completedToday ? 'line-through text-slate-400' : 'text-slate-900'
                        }`}
                      >
                        {habit.title}
                      </span>
                      <span className="text-slate-300" aria-hidden="true">
                        ·
                      </span>
                      <span className="text-xs text-slate-500">{habit.category}</span>
                      <span className="text-slate-300" aria-hidden="true">
                        ·
                      </span>
                      <span className="font-mono text-xs text-teal-700 tabular-nums">
                        {habit.streak}d streak
                      </span>
                    </div>

                    {win.hasSchedule && (
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span className="inline-flex items-center gap-1 text-slate-600 font-mono tabular-nums">
                          <Clock className="h-3 w-3 text-slate-400" />
                          <span>
                            {formatHHMMToIST(habit.scheduledTime ?? '')} – {formatHHMMToIST(win.endTimeHHMM)}
                          </span>
                        </span>
                        <span className="text-slate-300" aria-hidden="true">
                          ·
                        </span>
                        {win.phase === 'active' && (
                          <span className="inline-flex items-center gap-1 font-mono font-semibold text-teal-700 tabular-nums">
                            <Timer className="h-3 w-3" />
                            <span>Active now · {formatCountdownMMSS(win.remainingSeconds)} left</span>
                          </span>
                        )}
                        {win.phase === 'upcoming' && (
                          <span className="font-mono text-slate-500 tabular-nums">
                            Starts in {formatCountdownMMSS(win.startsInSeconds)}
                          </span>
                        )}
                        {win.phase === 'completed' && (
                          <span className="font-medium text-emerald-700">Completed today</span>
                        )}
                        {win.phase === 'missed' && (
                          <span className="font-medium text-amber-700">
                            Window ended · Can still complete today
                          </span>
                        )}
                      </div>
                    )}

                    <div className="flex items-center gap-3 max-w-md">
                      <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className={`h-full transition-all duration-200 ${
                            habit.completedToday ? 'bg-emerald-600' : 'bg-teal-600'
                          }`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <span className="font-mono text-xs text-slate-600 tabular-nums whitespace-nowrap">
                        {habit.currentCount}/{habit.targetCount} {habit.unit}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {win.phase === 'active' && !habit.completedToday && (
                    <button
                      type="button"
                      onClick={() => void onUpdateProgress(habit.id, { toggle: true })}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-medium hover:bg-emerald-700 transition-colors whitespace-nowrap"
                    >
                      <Check className="h-3.5 w-3.5" />
                      <span>Complete</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => void onUpdateProgress(habit.id, { delta: -1 })}
                    disabled={habit.currentCount <= 0}
                    aria-label={`Decrease ${habit.title}`}
                    className="p-2 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 disabled:opacity-40"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => void onUpdateProgress(habit.id, { delta: 1 })}
                    aria-label={`Increase ${habit.title}`}
                    className="p-2 rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-teal-50 hover:text-teal-800 hover:border-teal-200"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => void onDeleteHabit(habit.id)}
                    aria-label={`Delete ${habit.title}`}
                    className="p-2 rounded-lg border border-slate-200 bg-white text-slate-500 hover:text-red-700 hover:bg-red-50 hover:border-red-200 ml-1"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
