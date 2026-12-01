import { ArrowLeft } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  chatApi,
  createGuestStarterHabits,
  createGuestStarterReminders,
  habitsApi,
  knowledgeApi,
  remindersApi,
  tipsApi,
} from './api';
import { AdminView } from './components/AdminView';
import { ChatbotView } from './components/ChatbotView';
import { DashboardView } from './components/DashboardView';
import { HabitsView } from './components/HabitsView';
import { KnowledgeView } from './components/KnowledgeView';
import { LoginPage } from './components/LoginPage';
import { ProfileView } from './components/ProfileView';
import { RemindersView } from './components/RemindersView';
import { TipsView } from './components/TipsView';
import { TopBar } from './components/TopBar';
import type {
  ChatMessage,
  HabitItem,
  HealthTip,
  KnowledgeArticle,
  ModuleKey,
  ReminderItem,
  UserProfile,
} from './types';

import { playHabitIntimation, playReminderAlarm, unlockAlarmAudio } from './utils/alarmAudio';
import {
  evaluateHabitWindow,
  formatHHMMToIST,
  getISTDateString,
  getISTHHMM,
  getISTSecondsOfDay,
} from './utils/istTime';

const MODULE_PATHS: Record<ModuleKey, string> = {
  dashboard: '/dashboard',
  chatbot: '/ai-chatbot',
  knowledge: '/medical-information',
  habits: '/habit-tracker',
  reminders: '/reminder-management',
  tips: '/health-tips',
  profile: '/profile',
  admin: '/admin',
};

function resolveModuleFromPath(pathname: string): ModuleKey {
  const clean = pathname.replace(/\/+$/, '') || '/';
  for (const [mod, path] of Object.entries(MODULE_PATHS) as Array<[ModuleKey, string]>) {
    if (clean === path) return mod;
  }
  return 'dashboard';
}

export default function App() {
  const [activeModule, setActiveModule] = useState<ModuleKey>(() =>
    resolveModuleFromPath(window.location.pathname)
  );

  // Auth tokens kept strictly in React memory
  const [userToken, setUserToken] = useState<string | null>(null);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [adminToken, setAdminToken] = useState<string | null>(null);

  // Shared content
  const [articles, setArticles] = useState<KnowledgeArticle[]>([]);
  const [tips, setTips] = useState<HealthTip[]>([]);
  const [contentLoading, setContentLoading] = useState(true);

  // Habits & Reminders
  const [habits, setHabits] = useState<HabitItem[]>(() => createGuestStarterHabits());
  const [reminders, setReminders] = useState<ReminderItem[]>(() => createGuestStarterReminders());
  const [currentTimeHHMM, setCurrentTimeHHMM] = useState<string>(() => getISTHHMM());
  const [nowIstSeconds, setNowIstSeconds] = useState<number>(() => getISTSecondsOfDay());
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [ringingReminderId, setRingingReminderId] = useState<number | null>(null);
  const notifiedIdsRef = useRef<Set<number>>(new Set());
  const rungKeysRef = useRef<Set<string>>(new Set());
  const habitIntimatedKeysRef = useRef<Set<string>>(new Set());
  const habitClosingKeysRef = useRef<Set<string>>(new Set());

  // Chatbot state
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [chatLoading, setChatLoading] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);
  const [pendingChatPrompt, setPendingChatPrompt] = useState<string | null>(null);
  const [workspaceError, setWorkspaceError] = useState<string | null>(null);

  const navigateTo = useCallback((mod: ModuleKey) => {
    setActiveModule(mod);
    setWorkspaceError(null);
    const targetPath = MODULE_PATHS[mod];
    if (window.location.pathname !== targetPath) {
      window.history.pushState({ mod }, '', targetPath);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  useEffect(() => {
    const onPopState = () => {
      setActiveModule(resolveModuleFromPath(window.location.pathname));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    if (!user && activeModule !== 'admin' && window.location.pathname !== '/login') {
      window.history.replaceState({}, '', '/login');
    }
  }, [user, activeModule]);

  const loadPublicContent = useCallback(async () => {
    setContentLoading(true);
    try {
      const [kbRes, tipsRes] = await Promise.all([knowledgeApi.list(), tipsApi.list()]);
      setArticles(kbRes.articles);
      setTips(tipsRes.tips);
    } catch {
      // handled gracefully by empty states
    } finally {
      setContentLoading(false);
    }
  }, []);

  const loadUserWorkspace = useCallback(async (token: string) => {
    try {
      const [habitsRes, remRes, chatRes] = await Promise.all([
        habitsApi.list(token),
        remindersApi.list(token),
        chatApi.history(token),
      ]);
      setHabits(habitsRes.habits);
      const loadedReminders = remRes.reminders;
      const todayIst = getISTDateString();
      const nowIst = getISTHHMM();
      for (const rem of loadedReminders) {
        if (rem.scheduledTime < nowIst) {
          rungKeysRef.current.add(`${rem.id}:${todayIst}:${rem.scheduledTime}:${rem.snoozedUntil}`);
        }
      }
      setReminders(loadedReminders);
      setChatMessages(
        Array.isArray(chatRes.messages)
          ? chatRes.messages.map((m) => ({
              ...m,
              content: typeof m.content === 'string' ? m.content : '',
            }))
          : []
      );
    } catch (err: unknown) {
      setWorkspaceError(
        err instanceof Error ? err.message : 'Unable to load your saved workspace.'
      );
    }
  }, []);

  useEffect(() => {
    void loadPublicContent();
  }, [loadPublicContent]);

  useEffect(() => {
    const unlock = () => {
      void unlockAlarmAudio();
    };
    window.addEventListener('pointerdown', unlock, { passive: true });
    window.addEventListener('keydown', unlock, { passive: true });
    return () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    };
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date();
      setCurrentTimeHHMM(getISTHHMM(now));
      setNowIstSeconds(getISTSecondsOfDay(now));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const activeHabitPrompts = useMemo(() => {
    return habits
      .map((habit) => {
        const win = evaluateHabitWindow(
          habit.scheduledTime,
          habit.windowMinutes,
          habit.completedToday,
          nowIstSeconds
        );
        return { habit, win };
      })
      .filter((item) => item.win.phase === 'active')
      .map((item) => ({
        habit: item.habit,
        remainingSeconds: item.win.remainingSeconds,
        endTimeHHMM: item.win.endTimeHHMM,
      }));
  }, [habits, nowIstSeconds]);

  useEffect(() => {
    if (!user) return;
    const today = getISTDateString();

    for (const item of activeHabitPrompts) {
      const startKey = `${item.habit.id}:${today}:${item.habit.scheduledTime ?? ''}`;
      if (!habitIntimatedKeysRef.current.has(startKey)) {
        habitIntimatedKeysRef.current.add(startKey);
        if (soundEnabled) {
          void playHabitIntimation();
        }
        if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
          new Notification(`Time for Habit: ${item.habit.title}`, {
            body: `Complete within your scheduled window (by ${formatHHMMToIST(item.endTimeHHMM)}).`,
          });
        }
      }

      if (
        item.remainingSeconds <= 120 &&
        (item.habit.windowMinutes ?? 0) >= 5 &&
        !habitClosingKeysRef.current.has(startKey)
      ) {
        habitClosingKeysRef.current.add(startKey);
        if (soundEnabled) {
          void playHabitIntimation();
        }
      }
    }
  }, [activeHabitPrompts, soundEnabled, user]);

  const dueReminders = useMemo(() => {
    const today = getISTDateString();
    const nowMs = Date.now();
    return reminders.filter((r) => {
      if (!r.enabled) return false;
      if (r.lastTakenDate === today) return false;
      if (r.snoozedUntil && new Date(r.snoozedUntil).getTime() > nowMs) return false;
      return r.scheduledTime <= currentTimeHHMM;
    });
  }, [reminders, currentTimeHHMM]);

  useEffect(() => {
    if (!user) return;
    const today = getISTDateString();

    for (const rem of dueReminders) {
      const key = `${rem.id}:${today}:${rem.scheduledTime}:${rem.snoozedUntil}`;
      if (!rungKeysRef.current.has(key)) {
        rungKeysRef.current.add(key);
        setRingingReminderId(rem.id);
      }

      if (
        typeof Notification !== 'undefined' &&
        Notification.permission === 'granted' &&
        !notifiedIdsRef.current.has(rem.id)
      ) {
        notifiedIdsRef.current.add(rem.id);
        new Notification(`Reminder: ${rem.title}`, {
          body: `${rem.dosage ? `${rem.dosage} · ` : ''}Scheduled at ${formatHHMMToIST(rem.scheduledTime)}`,
        });
      }
    }
  }, [dueReminders, user]);

  useEffect(() => {
    if (ringingReminderId !== null && !dueReminders.some((r) => r.id === ringingReminderId)) {
      setRingingReminderId(null);
    }
  }, [dueReminders, ringingReminderId]);

  useEffect(() => {
    if (ringingReminderId === null || !soundEnabled) return;
    let ringCount = 0;
    void playReminderAlarm();
    const interval = setInterval(() => {
      ringCount += 1;
      if (ringCount >= 12) {
        clearInterval(interval);
        setRingingReminderId(null);
        return;
      }
      void playReminderAlarm();
    }, 4500);
    return () => clearInterval(interval);
  }, [ringingReminderId, soundEnabled]);

  // Auth Handlers
  const handleAuthSuccess = async (token: string, nextUser: UserProfile) => {
    setWorkspaceError(null);
    setHabits([]);
    setReminders([]);
    setChatMessages([]);
    setUserToken(token);
    setUser(nextUser);
    navigateTo('dashboard');
    await loadUserWorkspace(token);
  };

  const handleLogout = () => {
    setUserToken(null);
    setUser(null);
    setWorkspaceError(null);
    setRingingReminderId(null);
    rungKeysRef.current.clear();
    notifiedIdsRef.current.clear();
    habitIntimatedKeysRef.current.clear();
    habitClosingKeysRef.current.clear();
    setHabits(createGuestStarterHabits());
    setReminders(createGuestStarterReminders());
    setChatMessages([]);
    setActiveModule('dashboard');
    window.history.pushState({}, '', '/login');
  };

  // Habit Handlers
  const handleCreateHabit = async (payload: {
    title: string;
    category: string;
    targetCount: number;
    unit: string;
    scheduledTime?: string;
    windowMinutes?: number;
  }) => {
    if (!userToken) return;
    setWorkspaceError(null);
    void unlockAlarmAudio();
    await habitsApi.create(userToken, payload);
    const res = await habitsApi.list(userToken);
    setHabits(res.habits);
  };

  const handleUpdateHabitProgress = async (
    id: number,
    payload: { delta?: number; toggle?: boolean }
  ) => {
    if (!userToken || id <= 0) return;
    setWorkspaceError(null);
    try {
      await habitsApi.updateProgress(userToken, id, payload);
      const res = await habitsApi.list(userToken);
      setHabits(res.habits);
    } catch (err: unknown) {
      setWorkspaceError(err instanceof Error ? err.message : 'Could not update habit progress.');
    }
  };

  const handleDeleteHabit = async (id: number) => {
    if (!userToken || id <= 0) return;
    setWorkspaceError(null);
    try {
      await habitsApi.remove(userToken, id);
      const res = await habitsApi.list(userToken);
      setHabits(res.habits);
    } catch (err: unknown) {
      setWorkspaceError(err instanceof Error ? err.message : 'Could not delete habit.');
    }
  };

  // Reminder Handlers
  const handleCreateReminder = async (payload: {
    title: string;
    type: 'Medication' | 'Activity';
    dosage: string;
    scheduledTime: string;
    frequency: string;
    notes: string;
  }) => {
    if (!userToken) return;
    setWorkspaceError(null);
    void unlockAlarmAudio();
    await remindersApi.create(userToken, payload);
    const res = await remindersApi.list(userToken);
    setReminders(res.reminders);
  };

  const handleToggleReminderEnabled = async (id: number, enabled: boolean) => {
    if (!userToken || id <= 0) return;
    setWorkspaceError(null);
    if (!enabled && id === ringingReminderId) setRingingReminderId(null);
    try {
      await remindersApi.toggleEnabled(userToken, id, enabled);
      const res = await remindersApi.list(userToken);
      setReminders(res.reminders);
    } catch (err: unknown) {
      setWorkspaceError(err instanceof Error ? err.message : 'Could not update reminder.');
    }
  };

  const handleTakeReminder = async (id: number) => {
    if (!userToken || id <= 0) return;
    setWorkspaceError(null);
    if (id === ringingReminderId) setRingingReminderId(null);
    try {
      await remindersApi.markTaken(userToken, id);
      const res = await remindersApi.list(userToken);
      setReminders(res.reminders);
    } catch (err: unknown) {
      setWorkspaceError(err instanceof Error ? err.message : 'Could not mark reminder taken.');
    }
  };

  const handleSnoozeReminder = async (id: number) => {
    if (!userToken || id <= 0) return;
    setWorkspaceError(null);
    if (id === ringingReminderId) setRingingReminderId(null);
    try {
      await remindersApi.snooze(userToken, id);
      const res = await remindersApi.list(userToken);
      setReminders(res.reminders);
    } catch (err: unknown) {
      setWorkspaceError(err instanceof Error ? err.message : 'Could not snooze reminder.');
    }
  };

  const handleDeleteReminder = async (id: number) => {
    if (!userToken || id <= 0) return;
    setWorkspaceError(null);
    if (id === ringingReminderId) setRingingReminderId(null);
    try {
      await remindersApi.remove(userToken, id);
      const res = await remindersApi.list(userToken);
      setReminders(res.reminders);
    } catch (err: unknown) {
      setWorkspaceError(err instanceof Error ? err.message : 'Could not delete reminder.');
    }
  };

  // Streaming Chatbot Handler (low-latency SSE)
  const handleSendMessage = async (text: string) => {
    setChatError(null);
    const userMsgId = `u-${Date.now()}`;
    const assistantMsgId = `a-${Date.now() + 1}`;
    const historyPayload = chatMessages.slice(-4).map((m) => ({
      role: m.role,
      content: m.content,
    }));

    setChatMessages((prev) => [
      ...prev,
      { id: userMsgId, role: 'user', content: text },
      { id: assistantMsgId, role: 'assistant', content: '' },
    ]);
    setChatLoading(true);

    try {
      await chatApi.stream(text, historyPayload, userToken, {
        onMeta(meta) {
          setChatMessages((prev) =>
            prev.map((m) =>
              m.id === assistantMsgId
                ? {
                    ...m,
                    intent: meta.intent,
                    sources: meta.sources,
                    isUrgent: meta.isUrgent,
                  }
                : m
            )
          );
        },
        onChunk(chunkText) {
          setChatMessages((prev) =>
            prev.map((m) =>
              m.id === assistantMsgId ? { ...m, content: `${m.content}${chunkText}` } : m
            )
          );
        },
      });
    } catch (err: unknown) {
      setChatMessages((prev) =>
        prev.filter((m) => !(m.id === assistantMsgId && m.content.trim().length === 0))
      );
      setChatError(err instanceof Error ? err.message : 'Unable to reach AI medical assistant.');
    } finally {
      setChatLoading(false);
    }
  };

  const handleClearChat = async () => {
    if (userToken) {
      await chatApi.clearHistory(userToken);
    }
    setChatMessages([]);
    setChatError(null);
  };

  const handleAskTopic = (prompt: string) => {
    setPendingChatPrompt(prompt);
    navigateTo('chatbot');
  };

  if (!user && activeModule === 'admin') {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col">
        <header className="h-16 px-6 bg-white border-b border-slate-200 flex items-center justify-between gap-4">
          <h1 className="font-display text-base font-bold text-slate-900">
            MedAssist · Admin Management
          </h1>
          <button
            type="button"
            onClick={() => {
              setActiveModule('dashboard');
              window.history.pushState({}, '', '/login');
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Sign In</span>
          </button>
        </header>
        <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8">
          <AdminView
            adminToken={adminToken}
            onAdminLogin={setAdminToken}
            onAdminLogout={() => setAdminToken(null)}
            articles={articles}
            tips={tips}
            onRefreshContent={loadPublicContent}
          />
        </main>
      </div>
    );
  }

  if (!user) {
    return (
      <LoginPage
        onAuthSuccess={handleAuthSuccess}
        onOpenAdmin={() => navigateTo('admin')}
      />
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <TopBar
        activeModule={activeModule}
        user={user}
        onNavigate={navigateTo}
        onLogout={handleLogout}
        dueReminders={dueReminders}
        isRinging={ringingReminderId !== null && soundEnabled}
        onStopAlarm={() => setRingingReminderId(null)}
        onTakeReminder={handleTakeReminder}
        onSnoozeReminder={handleSnoozeReminder}
        activeHabitPrompts={activeHabitPrompts}
        onCompleteHabit={(id) => void handleUpdateHabitProgress(id, { toggle: true })}
      />

      <main className="flex-1 px-4 sm:px-6 py-6 sm:py-8 max-w-6xl w-full mx-auto">
        {workspaceError && (
          <div className="mb-6 px-4 py-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800 flex items-center justify-between gap-4">
            <span>{workspaceError}</span>
            <button
              type="button"
              onClick={() => setWorkspaceError(null)}
              className="font-medium underline shrink-0"
            >
              Dismiss
            </button>
          </div>
        )}

        {activeModule === 'dashboard' && (
          <DashboardView
            user={user}
            habits={habits}
            reminders={reminders}
            tips={tips}
            onNavigate={navigateTo}
            onToggleHabit={(id) => void handleUpdateHabitProgress(id, { toggle: true })}
            onTakeReminder={(id) => void handleTakeReminder(id)}
          />
        )}

        {activeModule === 'chatbot' && (
          <ChatbotView
            messages={chatMessages}
            loading={chatLoading}
            error={chatError}
            pendingPrompt={pendingChatPrompt}
            onConsumePendingPrompt={() => setPendingChatPrompt(null)}
            onSendMessage={handleSendMessage}
            onClearHistory={() => void handleClearChat()}
          />
        )}

        {activeModule === 'knowledge' && <KnowledgeView user={user} />}

        {activeModule === 'habits' && (
          <HabitsView
            habits={habits}
            nowIstSeconds={nowIstSeconds}
            isAuthenticated={Boolean(user)}
            soundEnabled={soundEnabled}
            onToggleSound={() => {
              void unlockAlarmAudio();
              setSoundEnabled((prev) => {
                if (prev) setRingingReminderId(null);
                return !prev;
              });
            }}
            onCreateHabit={handleCreateHabit}
            onUpdateProgress={handleUpdateHabitProgress}
            onDeleteHabit={handleDeleteHabit}
          />
        )}

        {activeModule === 'reminders' && (
          <RemindersView
            reminders={reminders}
            currentTimeHHMM={currentTimeHHMM}
            isAuthenticated={Boolean(user)}
            soundEnabled={soundEnabled}
            isRinging={ringingReminderId !== null && soundEnabled}
            onToggleSound={() => {
              void unlockAlarmAudio();
              setSoundEnabled((prev) => {
                if (prev) setRingingReminderId(null);
                return !prev;
              });
            }}
            onTestSound={() => {
              void playReminderAlarm();
            }}
            onStopAlarm={() => setRingingReminderId(null)}
            onCreateReminder={handleCreateReminder}
            onToggleEnabled={handleToggleReminderEnabled}
            onMarkTaken={handleTakeReminder}
            onSnooze={handleSnoozeReminder}
            onDeleteReminder={handleDeleteReminder}
          />
        )}

        {activeModule === 'tips' && (
          <TipsView
            tips={tips}
            loading={contentLoading}
            onAskAboutTip={(tip) =>
              handleAskTopic(`How can I apply the "${tip.title}" health tip in my daily routine?`)
            }
          />
        )}

        {activeModule === 'profile' && (
          <ProfileView
            user={user}
            token={userToken}
            onAuthSuccess={handleAuthSuccess}
            onProfileUpdated={setUser}
            onLogout={handleLogout}
          />
        )}

        {activeModule === 'admin' && (
          <AdminView
            adminToken={adminToken}
            onAdminLogin={setAdminToken}
            onAdminLogout={() => setAdminToken(null)}
            articles={articles}
            tips={tips}
            onRefreshContent={loadPublicContent}
          />
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white px-4 sm:px-6 py-4">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <p>
            AI-Powered Medical Assistant · General educational healthcare support
          </p>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => navigateTo('tips')}
              className="hover:text-slate-900"
            >
              Health Tips
            </button>
            <button
              type="button"
              onClick={() => navigateTo('admin')}
              className="hover:text-slate-900"
            >
              Admin
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
