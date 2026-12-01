import {
  ArrowRight,
  BellRing,
  BookOpen,
  BotMessageSquare,
  Check,
  CheckCircle2,
  CheckSquare,
  Sparkles,
} from 'lucide-react';
import type { HabitItem, HealthTip, ModuleKey, ReminderItem, UserProfile } from '../types';
import { formatHHMMToIST, getISTDateString } from '../utils/istTime';

interface DashboardViewProps {
  user: UserProfile | null;
  habits: HabitItem[];
  reminders: ReminderItem[];
  tips: HealthTip[];
  onNavigate: (mod: ModuleKey) => void;
  onToggleHabit: (id: number) => void;
  onTakeReminder: (id: number) => void;
}

const MODULES: Array<{
  key: ModuleKey;
  title: string;
  subtitle: string;
  icon: typeof BotMessageSquare;
}> = [
  {
    key: 'chatbot',
    title: 'AI Chatbot',
    subtitle: 'Ask health questions and get fast educational guidance.',
    icon: BotMessageSquare,
  },
  {
    key: 'knowledge',
    title: 'Medical Information',
    subtitle: 'Check your wellness status and explore healthy foods & nutrition.',
    icon: BookOpen,
  },
  {
    key: 'habits',
    title: 'Habit Tracker',
    subtitle: 'Track water, walking, sleep, and daily wellness goals.',
    icon: CheckSquare,
  },
  {
    key: 'reminders',
    title: 'Reminder Management',
    subtitle: 'Schedule medications and daily routine alerts.',
    icon: BellRing,
  },
];

export function DashboardView({
  user,
  habits,
  reminders,
  tips,
  onNavigate,
  onToggleHabit,
  onTakeReminder,
}: DashboardViewProps) {
  const today = getISTDateString();
  const completedHabits = habits.filter((h) => h.completedToday).length;
  const featuredTip = tips[0];

  return (
    <div className="space-y-8">
      {/* Calm Welcome Header */}
      <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900">
            {user ? `Hello, ${user.name.split(' ')[0]}` : 'Main Dashboard'}
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Choose a module below or check off today&apos;s habits and reminders.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('chatbot')}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-teal-600 text-white text-sm font-medium hover:bg-teal-700 transition-colors whitespace-nowrap self-start sm:self-auto"
        >
          <BotMessageSquare className="h-4 w-4" />
          <span>Ask AI Chatbot</span>
        </button>
      </section>

      {/* 4 Core Pages */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {MODULES.map((mod) => {
          const Icon = mod.icon;
          return (
            <button
              key={mod.key}
              type="button"
              onClick={() => onNavigate(mod.key)}
              className="text-left bg-white border border-slate-200 rounded-xl p-5 hover:border-teal-400 hover:bg-teal-50/20 transition-colors flex flex-col justify-between gap-4 group"
            >
              <div className="space-y-2.5">
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-teal-50 text-teal-700">
                  <Icon className="h-4.5 w-4.5" />
                </span>
                <h2 className="font-display text-base font-semibold text-slate-900">
                  {mod.title}
                </h2>
                <p className="text-xs text-slate-600 leading-relaxed">{mod.subtitle}</p>
              </div>
              <span className="inline-flex items-center gap-1 text-xs font-medium text-teal-700 group-hover:underline">
                <span>Open</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </button>
          );
        })}
      </section>

      {/* Simple Today Overview: Habits + Reminders */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900">
                Today&apos;s Habits
              </h2>
              <p className="text-xs text-slate-500 font-mono tabular-nums mt-0.5">
                {completedHabits}/{habits.length} completed
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('habits')}
              className="text-xs font-medium text-teal-700 hover:underline"
            >
              Manage Habits
            </button>
          </div>

          {habits.length === 0 ? (
            <p className="text-sm text-slate-500 py-4">
              No habits yet. Open Habit Tracker to add your daily goals.
            </p>
          ) : (
            <div className="divide-y divide-slate-100 border border-slate-200 rounded-lg overflow-hidden">
              {habits.slice(0, 4).map((habit) => (
                <button
                  key={habit.id}
                  type="button"
                  onClick={() => onToggleHabit(habit.id)}
                  className="w-full px-4 py-3 flex items-center justify-between gap-3 bg-white hover:bg-slate-50 text-left transition-colors"
                >
                  <span className="flex items-center gap-3 min-w-0">
                    <span
                      className={`h-4.5 w-4.5 rounded border flex items-center justify-center shrink-0 ${
                        habit.completedToday
                          ? 'bg-emerald-600 border-emerald-600 text-white'
                          : 'border-slate-300 bg-white'
                      }`}
                    >
                      {habit.completedToday && <Check className="h-3 w-3" />}
                    </span>
                    <span
                      className={`text-sm font-medium truncate ${
                        habit.completedToday ? 'line-through text-slate-400' : 'text-slate-800'
                      }`}
                    >
                      {habit.title}
                    </span>
                  </span>
                  <span className="font-mono text-xs text-slate-500 tabular-nums shrink-0">
                    {habit.currentCount}/{habit.targetCount} {habit.unit}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900">
                Today&apos;s Reminders
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">Medications &amp; scheduled routines</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('reminders')}
              className="text-xs font-medium text-teal-700 hover:underline"
            >
              Manage Reminders
            </button>
          </div>

          {reminders.length === 0 ? (
            <p className="text-sm text-slate-500 py-4">
              No reminders scheduled yet.
            </p>
          ) : (
            <div className="divide-y divide-slate-100 border border-slate-200 rounded-lg overflow-hidden">
              {reminders.slice(0, 4).map((rem) => {
                const isTaken = rem.lastTakenDate === today;
                return (
                  <div
                    key={rem.id}
                    className="px-4 py-3 flex items-center justify-between gap-3 bg-white"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-slate-900 truncate">{rem.title}</p>
                      <p className="text-xs text-slate-500">
                        <span className="font-mono tabular-nums">{formatHHMMToIST(rem.scheduledTime)}</span>
                        {rem.dosage ? ` · ${rem.dosage}` : ''}
                      </p>
                    </div>
                    {isTaken ? (
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 shrink-0">
                        <CheckCircle2 className="h-4 w-4" />
                        <span>Taken</span>
                      </span>
                    ) : rem.enabled ? (
                      <button
                        type="button"
                        onClick={() => onTakeReminder(rem.id)}
                        className="px-3 py-1.5 rounded-md border border-slate-200 bg-slate-50 text-xs font-medium text-slate-800 hover:bg-teal-50 hover:text-teal-800 hover:border-teal-200 shrink-0"
                      >
                        Mark Taken
                      </button>
                    ) : (
                      <span className="text-xs text-slate-400 shrink-0">Paused</span>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Simple Health Tip Bar */}
      {featuredTip && (
        <section className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-1.5 text-xs font-medium text-teal-700">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Daily Health Tip · {featuredTip.title}</span>
            </div>
            <p className="text-sm text-slate-600">{featuredTip.tipText}</p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('tips')}
            className="text-xs font-medium text-teal-700 hover:underline whitespace-nowrap shrink-0 self-start sm:self-center"
          >
            All Health Tips
          </button>
        </section>
      )}
    </div>
  );
}
