import type {
  AdminOverview,
  AdminStatus,
  ChatMessage,
  HabitItem,
  HealthTip,
  KnowledgeArticle,
  ReminderItem,
  UserProfile,
  WeeklyPoint,
} from './types';

async function apiRequest<T>(
  url: string,
  options: RequestInit = {},
  token?: string | null
): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((options.headers as Record<string, string>) || {}),
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(url, { ...options, headers });
  const contentType = res.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    if (!res.ok) {
      throw new Error(`Request failed (${res.status})`);
    }
    throw new Error('Unexpected response from server. Please refresh and try again.');
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(typeof data.error === 'string' ? data.error : `Request failed (${res.status})`);
  }
  return data as T;
}

export const authApi = {
  register(payload: {
    name: string;
    email: string;
    password: string;
    age?: number | null;
    bloodGroup?: string;
    allergies?: string;
    healthGoal?: string;
  }) {
    return apiRequest<{ token: string; user: UserProfile }>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
  login(email: string, password: string) {
    return apiRequest<{ token: string; user: UserProfile }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  },
  me(token: string) {
    return apiRequest<{ user: UserProfile }>('/api/auth/me', {}, token);
  },
  updateProfile(
    token: string,
    payload: {
      name: string;
      age: number | null;
      bloodGroup: string;
      allergies: string;
      healthGoal: string;
    }
  ) {
    return apiRequest<{ user: UserProfile }>(
      '/api/auth/profile',
      { method: 'PUT', body: JSON.stringify(payload) },
      token
    );
  },
};

export const knowledgeApi = {
  list(q = '', category = 'All') {
    const params = new URLSearchParams();
    if (q.trim()) params.set('q', q.trim());
    if (category && category !== 'All') params.set('category', category);
    const qs = params.toString();
    return apiRequest<{ articles: KnowledgeArticle[] }>(`/api/knowledge${qs ? `?${qs}` : ''}`);
  },
};

export const tipsApi = {
  list(category = 'All') {
    const params = new URLSearchParams();
    if (category && category !== 'All') params.set('category', category);
    const qs = params.toString();
    return apiRequest<{ tips: HealthTip[] }>(`/api/tips${qs ? `?${qs}` : ''}`);
  },
};

export const chatApi = {
  history(token: string) {
    return apiRequest<{ messages: ChatMessage[] }>('/api/chat/history', {}, token);
  },
  clearHistory(token: string) {
    return apiRequest<{ ok: boolean }>('/api/chat/history', { method: 'DELETE' }, token);
  },
  send(
    message: string,
    history: Array<{ role: 'user' | 'assistant'; content: string }>,
    token?: string | null
  ) {
    return apiRequest<{
      reply: string;
      intent: string;
      tokens: string[];
      sources: Array<{ id: number; title: string; category: string; source: string }>;
      isUrgent: boolean;
    }>(
      '/api/chat',
      {
        method: 'POST',
        body: JSON.stringify({ message, history }),
      },
      token
    );
  },
  async stream(
    message: string,
    history: Array<{ role: 'user' | 'assistant'; content: string }>,
    token: string | null,
    handlers: {
      onMeta?: (meta: {
        intent: string;
        sources: Array<{ id: number; title: string; category: string; source: string }>;
        isUrgent: boolean;
      }) => void;
      onChunk: (text: string) => void;
    }
  ): Promise<void> {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (token) headers.Authorization = `Bearer ${token}`;

    const res = await fetch('/api/chat/stream', {
      method: 'POST',
      headers,
      body: JSON.stringify({ message, history }),
    });

    if (!res.ok) {
      const errBody = await res.json().catch(() => ({}));
      throw new Error(typeof errBody.error === 'string' ? errBody.error : `Request failed (${res.status})`);
    }

    if (!res.body) {
      throw new Error('Streaming is not supported by this browser.');
    }

    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';

    const processEvent = (rawEvent: string) => {
      const line = rawEvent
        .split(/\r?\n/)
        .find((l) => l.startsWith('data: '));
      if (!line) return;
      const payload = JSON.parse(line.slice(6)) as {
        type: string;
        intent?: string;
        sources?: Array<{ id: number; title: string; category: string; source: string }>;
        isUrgent?: boolean;
        text?: string;
        error?: string;
      };
      if (payload.type === 'meta' && handlers.onMeta) {
        handlers.onMeta({
          intent: payload.intent ?? '',
          sources: Array.isArray(payload.sources) ? payload.sources : [],
          isUrgent: Boolean(payload.isUrgent),
        });
      } else if (payload.type === 'chunk' && typeof payload.text === 'string') {
        handlers.onChunk(payload.text);
      } else if (payload.type === 'error') {
        throw new Error(payload.error || 'AI assistant error.');
      }
    };

    while (true) {
      const { value, done } = await reader.read();
      if (done) {
        buffer += decoder.decode();
        if (buffer.trim()) {
          for (const rawEvent of buffer.split(/\r?\n\r?\n/)) {
            if (rawEvent.trim()) processEvent(rawEvent);
          }
        }
        break;
      }
      buffer += decoder.decode(value, { stream: true });
      const events = buffer.split(/\r?\n\r?\n/);
      buffer = events.pop() ?? '';

      for (const rawEvent of events) {
        if (rawEvent.trim()) processEvent(rawEvent);
      }
    }
  },
};

export const habitsApi = {
  list(token: string) {
    return apiRequest<{ habits: HabitItem[]; weeklySeries: WeeklyPoint[] }>(
      '/api/habits',
      {},
      token
    );
  },
  create(
    token: string,
    payload: {
      title: string;
      category: string;
      targetCount: number;
      unit: string;
      scheduledTime?: string;
      windowMinutes?: number;
    }
  ) {
    return apiRequest<{ id: number }>(
      '/api/habits',
      { method: 'POST', body: JSON.stringify(payload) },
      token
    );
  },
  updateProgress(token: string, id: number, payload: { delta?: number; toggle?: boolean }) {
    return apiRequest<{ currentCount: number; completedToday: boolean }>(
      `/api/habits/${id}/progress`,
      { method: 'PATCH', body: JSON.stringify(payload) },
      token
    );
  },
  remove(token: string, id: number) {
    return apiRequest<{ ok: boolean }>(`/api/habits/${id}`, { method: 'DELETE' }, token);
  },
};

export const remindersApi = {
  list(token: string) {
    return apiRequest<{ reminders: ReminderItem[] }>('/api/reminders', {}, token);
  },
  create(
    token: string,
    payload: {
      title: string;
      type: 'Medication' | 'Activity';
      dosage: string;
      scheduledTime: string;
      frequency: string;
      notes: string;
    }
  ) {
    return apiRequest<{ id: number }>(
      '/api/reminders',
      { method: 'POST', body: JSON.stringify(payload) },
      token
    );
  },
  toggleEnabled(token: string, id: number, enabled: boolean) {
    return apiRequest<{ enabled: boolean }>(
      `/api/reminders/${id}`,
      { method: 'PATCH', body: JSON.stringify({ enabled }) },
      token
    );
  },
  markTaken(token: string, id: number) {
    return apiRequest<{ lastTakenDate: string }>(
      `/api/reminders/${id}/take`,
      { method: 'POST' },
      token
    );
  },
  snooze(token: string, id: number) {
    return apiRequest<{ snoozedUntil: string }>(
      `/api/reminders/${id}/snooze`,
      { method: 'POST' },
      token
    );
  },
  remove(token: string, id: number) {
    return apiRequest<{ ok: boolean }>(`/api/reminders/${id}`, { method: 'DELETE' }, token);
  },
};

export const adminApi = {
  status() {
    return apiRequest<AdminStatus>('/api/admin/status');
  },
  claim(passcode: string) {
    return apiRequest<{ token: string }>('/api/admin/claim', {
      method: 'POST',
      body: JSON.stringify({ passcode }),
    });
  },
  login(passcode: string) {
    return apiRequest<{ token: string }>('/api/admin/login', {
      method: 'POST',
      body: JSON.stringify({ passcode }),
    });
  },
  overview(adminToken: string) {
    return apiRequest<AdminOverview>('/api/admin/overview', {}, adminToken);
  },
  addKnowledge(
    adminToken: string,
    payload: {
      title: string;
      category: string;
      summary: string;
      content: string;
      warningSigns: string;
      source: string;
      keywords: string;
    }
  ) {
    return apiRequest<{ id: number }>(
      '/api/admin/knowledge',
      { method: 'POST', body: JSON.stringify(payload) },
      adminToken
    );
  },
  deleteKnowledge(adminToken: string, id: number) {
    return apiRequest<{ ok: boolean }>(`/api/admin/knowledge/${id}`, { method: 'DELETE' }, adminToken);
  },
  addTip(
    adminToken: string,
    payload: { title: string; category: string; tipText: string; benefit: string; frequency: string }
  ) {
    return apiRequest<{ id: number }>(
      '/api/admin/tips',
      { method: 'POST', body: JSON.stringify(payload) },
      adminToken
    );
  },
  deleteTip(adminToken: string, id: number) {
    return apiRequest<{ ok: boolean }>(`/api/admin/tips/${id}`, { method: 'DELETE' }, adminToken);
  },
};

export function createGuestStarterHabits(): HabitItem[] {
  return [
    {
      id: -1,
      title: 'Drink Water',
      category: 'Hydration',
      targetCount: 8,
      unit: 'glasses',
      scheduledTime: '',
      windowMinutes: 0,
      currentCount: 5,
      completedToday: false,
      streak: 4,
    },
    {
      id: -2,
      title: 'Brisk Walking',
      category: 'Physical Activity',
      targetCount: 30,
      unit: 'minutes',
      scheduledTime: '18:00',
      windowMinutes: 30,
      currentCount: 30,
      completedToday: true,
      streak: 6,
    },
    {
      id: -3,
      title: 'Sleep Target',
      category: 'Sleep Hygiene',
      targetCount: 8,
      unit: 'hours',
      scheduledTime: '22:30',
      windowMinutes: 30,
      currentCount: 7,
      completedToday: false,
      streak: 2,
    },
    {
      id: -4,
      title: 'Mindful Breathing',
      category: 'Mental Wellness',
      targetCount: 10,
      unit: 'minutes',
      scheduledTime: '20:00',
      windowMinutes: 15,
      currentCount: 10,
      completedToday: true,
      streak: 5,
    },
  ];
}

export function createGuestWeeklySeries(habits: HabitItem[]): WeeklyPoint[] {
  const completedCount = habits.filter((h) => h.completedToday).length;
  const total = habits.length || 1;
  const baseRates = [50, 75, 75, 100, 50, 75];
  const points: WeeklyPoint[] = [];

  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const date = d.toISOString().slice(0, 10);
    if (i === 0) {
      points.push({
        date,
        completed: completedCount,
        total,
        rate: Math.round((completedCount / total) * 100),
      });
    } else {
      const rate = baseRates[6 - i] ?? 75;
      points.push({
        date,
        completed: Math.round((rate / 100) * total),
        total,
        rate,
      });
    }
  }
  return points;
}

export function createGuestStarterReminders(): ReminderItem[] {
  const now = new Date();
  const dueSoon = new Date(now.getTime() - 5 * 60 * 1000);
  const pad = (n: number) => String(n).padStart(2, '0');
  const dueTime = `${pad(dueSoon.getHours())}:${pad(dueSoon.getMinutes())}`;

  return [
    {
      id: -101,
      title: 'Vitamin D3 Supplement',
      type: 'Medication',
      dosage: '1000 IU (1 softgel)',
      scheduledTime: '09:00',
      frequency: 'Daily',
      notes: 'Take after breakfast',
      enabled: true,
      lastTakenDate: new Date().toISOString().slice(0, 10),
      snoozedUntil: '',
    },
    {
      id: -102,
      title: 'Hydration & Posture Break',
      type: 'Activity',
      dosage: '300 ml water + 5 min walk',
      scheduledTime: dueTime,
      frequency: 'Daily',
      notes: 'Step away from screen',
      enabled: true,
      lastTakenDate: '',
      snoozedUntil: '',
    },
    {
      id: -103,
      title: 'Evening Omega-3 Capsule',
      type: 'Medication',
      dosage: '500 mg (1 capsule)',
      scheduledTime: '20:30',
      frequency: 'Daily',
      notes: 'Take with dinner',
      enabled: true,
      lastTakenDate: '',
      snoozedUntil: '',
    },
  ];
}
