import {
  Bell,
  BellOff,
  BellRing,
  Check,
  Clock,
  Pause,
  Play,
  Plus,
  Trash2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import type { ReminderItem } from '../types';
import { formatHHMMToIST, getISTClock12Hour, getISTDateString, getISTHHMM } from '../utils/istTime';

interface RemindersViewProps {
  reminders: ReminderItem[];
  currentTimeHHMM: string;
  isAuthenticated: boolean;
  soundEnabled: boolean;
  isRinging: boolean;
  onToggleSound: () => void;
  onTestSound: () => void;
  onStopAlarm: () => void;
  onCreateReminder: (payload: {
    title: string;
    type: 'Medication' | 'Activity';
    dosage: string;
    scheduledTime: string;
    frequency: string;
    notes: string;
  }) => Promise<void>;
  onToggleEnabled: (id: number, enabled: boolean) => Promise<void>;
  onMarkTaken: (id: number) => Promise<void>;
  onSnooze: (id: number) => Promise<void>;
  onDeleteReminder: (id: number) => Promise<void>;
}

export function RemindersView({
  reminders,
  currentTimeHHMM,
  isAuthenticated,
  soundEnabled,
  isRinging,
  onToggleSound,
  onTestSound,
  onStopAlarm,
  onCreateReminder,
  onToggleEnabled,
  onMarkTaken,
  onSnooze,
  onDeleteReminder,
}: RemindersViewProps) {
  const [title, setTitle] = useState('');
  const [type, setType] = useState<'Medication' | 'Activity'>('Medication');
  const [dosage, setDosage] = useState('');
  const [scheduledTime, setScheduledTime] = useState(() =>
    getISTHHMM(new Date(Date.now() + 60_000))
  );
  const [frequency, setFrequency] = useState('Daily');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notifPerm, setNotifPerm] = useState<string>(
    typeof Notification !== 'undefined' ? Notification.permission : 'unsupported'
  );
  const [liveIstTime, setLiveIstTime] = useState<string>(() => getISTClock12Hour());

  useEffect(() => {
    const interval = setInterval(() => {
      setLiveIstTime(getISTClock12Hour());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const today = getISTDateString();

  const handleRequestNotifications = async () => {
    if (typeof Notification === 'undefined') return;
    const result = await Notification.requestPermission();
    setNotifPerm(result);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Please enter a medication or activity name.');
      return;
    }
    setError(null);
    setSubmitting(true);
    try {
      await onCreateReminder({
        title: title.trim(),
        type,
        dosage: dosage.trim(),
        scheduledTime,
        frequency,
        notes: notes.trim(),
      });
      setTitle('');
      setDosage('');
      setNotes('');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to save reminder.');
    } finally {
      setSubmitting(false);
    }
  };

  const getReminderState = (rem: ReminderItem) => {
    if (!rem.enabled) return { label: 'Paused', color: 'text-slate-400', isDue: false };
    if (rem.lastTakenDate === today) {
      return { label: 'Taken Today', color: 'text-emerald-700', isDue: false };
    }
    if (rem.snoozedUntil && new Date(rem.snoozedUntil).getTime() > Date.now()) {
      return { label: 'Snoozed 15m', color: 'text-amber-700', isDue: false };
    }
    if (rem.scheduledTime <= currentTimeHHMM) {
      return { label: 'Due Now', color: 'text-amber-700 font-semibold', isDue: true };
    }
    return { label: 'Scheduled', color: 'text-slate-600', isDue: false };
  };

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-lg font-semibold text-slate-900">
            Medication &amp; Activity Reminder Scheduler
          </h2>
          <p className="text-sm text-slate-500 mt-0.5">
            {isAuthenticated
              ? 'Time-based scheduling synced with your account'
              : 'Interactive workspace · Sign in to persist schedules'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="text-left sm:text-right mr-1">
            <p className="text-xs text-slate-500">Indian Standard Time (IST)</p>
            <p className="font-mono text-lg font-semibold text-slate-900 tabular-nums">
              {liveIstTime} <span className="text-xs font-medium text-teal-700">IST</span>
            </p>
          </div>

          <button
            type="button"
            onClick={onToggleSound}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap ${
              soundEnabled
                ? 'border-teal-200 bg-teal-50 text-teal-800 hover:bg-teal-100'
                : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
            }`}
          >
            {soundEnabled ? (
              <>
                <Volume2 className="h-3.5 w-3.5" />
                <span>Alarm Sound On</span>
              </>
            ) : (
              <>
                <VolumeX className="h-3.5 w-3.5" />
                <span>Alarm Muted</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onTestSound}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap"
          >
            <BellRing className="h-3.5 w-3.5 text-teal-700" />
            <span>Test Alarm</span>
          </button>

          {isRinging && (
            <button
              type="button"
              onClick={onStopAlarm}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-amber-600 text-white text-xs font-medium hover:bg-amber-700 transition-colors whitespace-nowrap"
            >
              <VolumeX className="h-3.5 w-3.5" />
              <span>Stop Alarm</span>
            </button>
          )}

          {notifPerm !== 'unsupported' && (
            <button
              type="button"
              onClick={handleRequestNotifications}
              disabled={notifPerm === 'granted'}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-70 whitespace-nowrap"
            >
              {notifPerm === 'granted' ? (
                <>
                  <Bell className="h-3.5 w-3.5 text-emerald-600" />
                  <span>Browser Alerts On</span>
                </>
              ) : (
                <>
                  <BellOff className="h-3.5 w-3.5 text-slate-500" />
                  <span>Browser Alerts</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>

      {/* Add Reminder Form */}
      <form
        onSubmit={handleSubmit}
        className="bg-white border border-slate-200 rounded-xl p-5 space-y-4"
      >
        <h3 className="text-sm font-semibold text-slate-900">Schedule New Reminder</h3>
        {error && (
          <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
            {error}
          </p>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-end">
          <div className="lg:col-span-3">
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Medication or Routine
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Metformin or Evening Walk"
              maxLength={80}
              className="w-full px-3.5 py-2 rounded-lg border border-slate-200 bg-slate-50 text-sm focus:outline-none focus:bg-white focus:border-teal-600"
            />
          </div>

          <div className="lg:col-span-2">
            <label className="block text-xs font-medium text-slate-600 mb-1">Type</label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value as 'Medication' | 'Activity')}
              className="w-full px-3.5 py-2 rounded-lg border border-slate-200 bg-slate-50 text-sm focus:outline-none focus:bg-white focus:border-teal-600"
            >
              <option value="Medication">Medication</option>
              <option value="Activity">Activity</option>
            </select>
          </div>

          <div className="lg:col-span-2">
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Dosage / Target
            </label>
            <input
              type="text"
              value={dosage}
              onChange={(e) => setDosage(e.target.value)}
              placeholder="e.g., 500 mg / 15 min"
              maxLength={60}
              className="w-full px-3.5 py-2 rounded-lg border border-slate-200 bg-slate-50 text-sm focus:outline-none focus:bg-white focus:border-teal-600"
            />
          </div>

          <div className="lg:col-span-2">
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Time (IST · {formatHHMMToIST(scheduledTime).replace(' IST', '')})
            </label>
            <input
              type="time"
              value={scheduledTime}
              onChange={(e) => setScheduledTime(e.target.value)}
              className="w-full px-3.5 py-2 rounded-lg border border-slate-200 bg-slate-50 font-mono text-sm tabular-nums focus:outline-none focus:bg-white focus:border-teal-600"
            />
          </div>

          <div className="lg:col-span-2">
            <label className="block text-xs font-medium text-slate-600 mb-1">Notes</label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="After meal"
              maxLength={120}
              className="w-full px-3.5 py-2 rounded-lg border border-slate-200 bg-slate-50 text-sm focus:outline-none focus:bg-white focus:border-teal-600"
            />
          </div>

          <div className="lg:col-span-1">
            <button
              type="submit"
              disabled={submitting}
              className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-teal-600 text-white text-sm font-medium hover:bg-teal-700 disabled:opacity-50 transition-colors whitespace-nowrap"
            >
              <Plus className="h-4 w-4" />
              <span>Save</span>
            </button>
          </div>
        </div>
      </form>

      {/* Reminders List */}
      {reminders.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-sm text-slate-500">
          No reminders scheduled yet. Add a medication or daily wellness alert above.
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-200 overflow-hidden">
          {reminders.map((rem) => {
            const state = getReminderState(rem);
            return (
              <div
                key={rem.id}
                className={`p-4 sm:px-6 flex flex-col md:flex-row md:items-center justify-between gap-4 ${
                  state.isDue ? 'bg-amber-50/50' : 'bg-white'
                }`}
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="font-mono font-semibold text-slate-900 tabular-nums">
                      {formatHHMMToIST(rem.scheduledTime)}
                    </span>
                    <span className="text-slate-300" aria-hidden="true">
                      ·
                    </span>
                    <span className="text-slate-600">{rem.type}</span>
                    <span className="text-slate-300" aria-hidden="true">
                      ·
                    </span>
                    <span className="text-slate-500">{rem.frequency}</span>
                    <span className="text-slate-300" aria-hidden="true">
                      ·
                    </span>
                    <span className={`inline-flex items-center gap-1 ${state.color}`}>
                      {state.isDue && <BellRing className="h-3.5 w-3.5" />}
                      <span>{state.label}</span>
                    </span>
                  </div>

                  <p className="text-sm font-semibold text-slate-900">{rem.title}</p>
                  {(rem.dosage || rem.notes) && (
                    <p className="text-xs text-slate-600">
                      {rem.dosage}
                      {rem.dosage && rem.notes ? ' · ' : ''}
                      {rem.notes}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {rem.enabled && rem.lastTakenDate !== today && (
                    <>
                      <button
                        type="button"
                        onClick={() => void onMarkTaken(rem.id)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-medium hover:bg-emerald-700 transition-colors whitespace-nowrap"
                      >
                        <Check className="h-3.5 w-3.5" />
                        <span>Mark Taken</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => void onSnooze(rem.id)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-700 text-xs font-medium hover:bg-slate-50 transition-colors whitespace-nowrap"
                      >
                        <Clock className="h-3.5 w-3.5" />
                        <span>Snooze 15m</span>
                      </button>
                    </>
                  )}
                  <button
                    type="button"
                    onClick={() => void onToggleEnabled(rem.id, !rem.enabled)}
                    aria-label={rem.enabled ? `Pause ${rem.title}` : `Resume ${rem.title}`}
                    className="p-2 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-100"
                  >
                    {rem.enabled ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => void onDeleteReminder(rem.id)}
                    aria-label={`Delete ${rem.title}`}
                    className="p-2 rounded-lg border border-slate-200 bg-white text-slate-500 hover:text-red-700 hover:bg-red-50 hover:border-red-200"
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
