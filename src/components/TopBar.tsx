import { BellRing, Check, Clock, HeartPulse, LogOut, Menu, Timer, UserCircle, VolumeX, X } from 'lucide-react';
import { useState } from 'react';
import type { HabitItem, ModuleKey, ReminderItem, UserProfile } from '../types';
import { formatCountdownMMSS, formatHHMMToIST } from '../utils/istTime';

interface ActiveHabitPrompt {
  habit: HabitItem;
  remainingSeconds: number;
  endTimeHHMM: string;
}

interface TopBarProps {
  activeModule: ModuleKey;
  user: UserProfile | null;
  onNavigate: (mod: ModuleKey) => void;
  onLogout: () => void;
  dueReminders: ReminderItem[];
  isRinging: boolean;
  onStopAlarm: () => void;
  onTakeReminder: (id: number) => void;
  onSnoozeReminder: (id: number) => void;
  activeHabitPrompts: ActiveHabitPrompt[];
  onCompleteHabit: (id: number) => void;
}

const PRIMARY_NAV: Array<{ key: ModuleKey; label: string }> = [
  { key: 'dashboard', label: 'Dashboard' },
  { key: 'chatbot', label: 'AI Chatbot' },
  { key: 'knowledge', label: 'Medical Info' },
  { key: 'habits', label: 'Habits' },
  { key: 'reminders', label: 'Reminders' },
];

export function TopBar({
  activeModule,
  user,
  onNavigate,
  onLogout,
  dueReminders,
  isRinging,
  onStopAlarm,
  onTakeReminder,
  onSnoozeReminder,
  activeHabitPrompts,
  onCompleteHabit,
}: TopBarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNav = (key: ModuleKey) => {
    onNavigate(key);
    setMobileOpen(false);
  };

  return (
    <div className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-slate-200">
      <header className="max-w-6xl mx-auto h-16 px-4 sm:px-6 flex items-center justify-between gap-8">
        {/* Zone 1: Brand wordmark */}
        <button
          type="button"
          onClick={() => handleNav('dashboard')}
          className="flex items-center gap-2 text-left whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 rounded-md"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-600 text-white shrink-0">
            <HeartPulse className="h-4.5 w-4.5" />
          </span>
          <span className="font-display text-base font-bold tracking-tight text-slate-900">
            MedAssist
          </span>
        </button>

        {/* Zone 2: Clean text navigation links */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium" aria-label="Primary pages">
          {PRIMARY_NAV.map((item) => {
            const isActive = activeModule === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => handleNav(item.key)}
                className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'border-teal-600 text-teal-700'
                    : 'border-transparent text-slate-600 hover:text-slate-900'
                }`}
              >
                {item.label}
                {item.key === 'reminders' && dueReminders.length > 0 && (
                  <span className="ml-1.5 font-mono text-xs text-amber-700 tabular-nums">
                    ({dueReminders.length})
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Account action + mobile toggle */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => handleNav('profile')}
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
          >
            <UserCircle className="h-4 w-4 text-slate-400" />
            <span>{user ? user.name.split(' ')[0] : 'Profile'}</span>
          </button>
          {user && (
            <button
              type="button"
              onClick={onLogout}
              title="Sign Out"
              aria-label="Sign Out"
              className="hidden sm:inline-flex items-center justify-center p-2 rounded-lg border border-slate-200 bg-white text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition-colors shrink-0"
            >
              <LogOut className="h-4 w-4" />
            </button>
          )}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle menu"
            className="md:hidden p-2 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </header>

      {/* Mobile Nav Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 py-3 space-y-1">
          {PRIMARY_NAV.map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => handleNav(item.key)}
              className={`w-full text-left px-3 py-2 rounded-lg text-sm font-medium ${
                activeModule === item.key
                  ? 'bg-teal-50 text-teal-800'
                  : 'text-slate-700 hover:bg-slate-100'
              }`}
            >
              {item.label}
            </button>
          ))}
          <div className="pt-2 mt-2 border-t border-slate-100 flex items-center justify-between">
            <button
              type="button"
              onClick={() => handleNav('profile')}
              className="px-3 py-2 text-sm font-medium text-slate-700"
            >
              Profile
            </button>
            {user && (
              <button
                type="button"
                onClick={onLogout}
                className="px-3 py-2 text-sm font-medium text-red-700"
              >
                Sign Out
              </button>
            )}
          </div>
        </div>
      )}

      {/* Due Reminder Bar */}
      {dueReminders.length > 0 && (
        <div className="px-4 sm:px-6 py-2 bg-amber-50 border-t border-amber-200">
          <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs sm:text-sm text-amber-950 min-w-0">
              <BellRing className="h-4 w-4 text-amber-700 shrink-0" />
              <span className="font-medium truncate">
                {isRinging ? 'Alarm Ringing:' : 'Reminder Due:'} {dueReminders[0].title}
                {dueReminders[0].dosage ? ` (${dueReminders[0].dosage})` : ''} at{' '}
                <span className="font-mono tabular-nums">{formatHHMMToIST(dueReminders[0].scheduledTime)}</span>
              </span>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => onTakeReminder(dueReminders[0].id)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-emerald-600 text-white text-xs font-medium hover:bg-emerald-700 whitespace-nowrap"
              >
                <Check className="h-3.5 w-3.5" />
                <span>Taken</span>
              </button>
              <button
                type="button"
                onClick={() => onSnoozeReminder(dueReminders[0].id)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-amber-300 bg-white text-amber-900 text-xs font-medium hover:bg-amber-100 whitespace-nowrap"
              >
                <Clock className="h-3.5 w-3.5" />
                <span>Snooze</span>
              </button>
              {isRinging && (
                <button
                  type="button"
                  onClick={onStopAlarm}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-amber-300 bg-white text-amber-900 text-xs font-medium hover:bg-amber-100 whitespace-nowrap"
                >
                  <VolumeX className="h-3.5 w-3.5" />
                  <span>Stop Sound</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Active Habit Window Intimation Bar */}
      {activeHabitPrompts.length > 0 && (
        <div className="px-4 sm:px-6 py-2 bg-teal-50 border-t border-teal-200">
          <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs sm:text-sm text-teal-950 min-w-0">
              <Timer className="h-4 w-4 text-teal-700 shrink-0" />
              <span className="font-medium truncate">
                Habit Time: {activeHabitPrompts[0].habit.title} ·{' '}
                <span className="font-mono font-semibold tabular-nums">
                  {formatCountdownMMSS(activeHabitPrompts[0].remainingSeconds)} left
                </span>{' '}
                (by {formatHHMMToIST(activeHabitPrompts[0].endTimeHHMM)})
              </span>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => onCompleteHabit(activeHabitPrompts[0].habit.id)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-emerald-600 text-white text-xs font-medium hover:bg-emerald-700 whitespace-nowrap"
              >
                <Check className="h-3.5 w-3.5" />
                <span>Complete</span>
              </button>
              <button
                type="button"
                onClick={() => handleNav('habits')}
                className="px-2.5 py-1 rounded-md border border-teal-300 bg-white text-teal-900 text-xs font-medium hover:bg-teal-100 whitespace-nowrap"
              >
                Open Habits
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
