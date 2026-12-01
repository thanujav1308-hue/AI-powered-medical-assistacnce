import { GoogleGenAI, ThinkingLevel } from '@google/genai';
import dotenv from 'dotenv';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { createServer as createViteServer } from 'vite';
import {
  type AuthedRequest,
  getAdminEnvPasscode,
  hashPassword,
  hasStoredAdminHash,
  optionalUser,
  requireAdmin,
  requireUser,
  signToken,
  verifyAdminPasscode,
  verifyPassword,
} from './server/auth.ts';
import { db, seedDefaultUserRoutine } from './server/db.ts';
import { analyzeAndRetrieve } from './server/nlp.ts';

dotenv.config();

const app = express();
app.use(express.json({ limit: '1mb' }));

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured in environment secrets.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function getTodayDateString(date = new Date()): string {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date);
  const year = parts.find((p) => p.type === 'year')?.value ?? '2026';
  const month = parts.find((p) => p.type === 'month')?.value ?? '01';
  const day = parts.find((p) => p.type === 'day')?.value ?? '01';
  return `${year}-${month}-${day}`;
}

function getLast7Days(): string[] {
  const days: string[] = [];
  for (let i = 6; i >= 0; i--) {
    days.push(getTodayDateString(new Date(Date.now() - i * 86_400_000)));
  }
  return days;
}

app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

// ---------------------------------------------------------------------------
// 1. User Management Routes (Registration, Login, Profile)
// ---------------------------------------------------------------------------
app.post('/api/auth/register', (req, res) => {
  const { name, email, password, age, bloodGroup, allergies, healthGoal } = req.body ?? {};
  if (typeof name !== 'string' || name.trim().length < 2 || name.trim().length > 80) {
    res.status(400).json({ error: 'Please provide a valid full name (2–80 characters).' });
    return;
  }
  if (typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    res.status(400).json({ error: 'Please provide a valid email address.' });
    return;
  }
  if (typeof password !== 'string' || password.length < 6 || password.length > 128) {
    res.status(400).json({ error: 'Password must be between 6 and 128 characters.' });
    return;
  }

  const normalizedEmail = email.trim().toLowerCase();
  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(normalizedEmail);
  if (existing) {
    res.status(409).json({ error: 'An account with this email already exists.' });
    return;
  }

  const parsedAge =
    typeof age === 'number' && Number.isFinite(age) && age >= 1 && age <= 120
      ? Math.floor(age)
      : null;

  const passwordHash = hashPassword(password);
  const result = db
    .prepare(
      `INSERT INTO users (name, email, password_hash, age, blood_group, allergies, health_goal)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      name.trim(),
      normalizedEmail,
      passwordHash,
      parsedAge,
      typeof bloodGroup === 'string' ? bloodGroup.trim().slice(0, 16) : '',
      typeof allergies === 'string' ? allergies.trim().slice(0, 200) : '',
      typeof healthGoal === 'string' ? healthGoal.trim().slice(0, 200) : ''
    );

  const userId = Number(result.lastInsertRowid);
  seedDefaultUserRoutine(userId);

  const token = signToken({ sub: userId, role: 'user', email: normalizedEmail });
  const user = db
    .prepare(
      'SELECT id, name, email, age, blood_group as bloodGroup, allergies, health_goal as healthGoal, created_at as createdAt FROM users WHERE id = ?'
    )
    .get(userId);

  res.status(201).json({ token, user });
});

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body ?? {};
  if (typeof email !== 'string' || typeof password !== 'string') {
    res.status(400).json({ error: 'Email and password are required.' });
    return;
  }
  const normalizedEmail = email.trim().toLowerCase();
  const row = db
    .prepare(
      'SELECT id, name, email, password_hash, age, blood_group as bloodGroup, allergies, health_goal as healthGoal, created_at as createdAt FROM users WHERE email = ?'
    )
    .get(normalizedEmail) as
    | {
        id: number;
        name: string;
        email: string;
        password_hash: string;
        age: number | null;
        bloodGroup: string;
        allergies: string;
        healthGoal: string;
        createdAt: string;
      }
    | undefined;

  if (!row || !verifyPassword(password, row.password_hash)) {
    res.status(401).json({ error: 'Invalid email or password.' });
    return;
  }

  const token = signToken({ sub: row.id, role: 'user', email: row.email });
  const { password_hash: _ignored, ...safeUser } = row;
  res.json({ token, user: safeUser });
});

app.get('/api/auth/me', requireUser, (req: AuthedRequest, res) => {
  const user = db
    .prepare(
      'SELECT id, name, email, age, blood_group as bloodGroup, allergies, health_goal as healthGoal, created_at as createdAt FROM users WHERE id = ?'
    )
    .get(req.user!.id);
  if (!user) {
    res.status(404).json({ error: 'User not found.' });
    return;
  }
  res.json({ user });
});

app.put('/api/auth/profile', requireUser, (req: AuthedRequest, res) => {
  const { name, age, bloodGroup, allergies, healthGoal } = req.body ?? {};
  if (typeof name !== 'string' || name.trim().length < 2 || name.trim().length > 80) {
    res.status(400).json({ error: 'Name must be between 2 and 80 characters.' });
    return;
  }
  const parsedAge =
    age === null || age === '' || age === undefined
      ? null
      : typeof age === 'number' && Number.isFinite(age) && age >= 1 && age <= 120
        ? Math.floor(age)
        : null;

  db.prepare(
    `UPDATE users SET name = ?, age = ?, blood_group = ?, allergies = ?, health_goal = ? WHERE id = ?`
  ).run(
    name.trim(),
    parsedAge,
    typeof bloodGroup === 'string' ? bloodGroup.trim().slice(0, 16) : '',
    typeof allergies === 'string' ? allergies.trim().slice(0, 200) : '',
    typeof healthGoal === 'string' ? healthGoal.trim().slice(0, 200) : '',
    req.user!.id
  );

  const user = db
    .prepare(
      'SELECT id, name, email, age, blood_group as bloodGroup, allergies, health_goal as healthGoal, created_at as createdAt FROM users WHERE id = ?'
    )
    .get(req.user!.id);
  res.json({ user });
});

// ---------------------------------------------------------------------------
// 2. AI Medical Assistant Chatbot (NLP + RAG + Gemini)
// ---------------------------------------------------------------------------
app.get('/api/chat/history', requireUser, (req: AuthedRequest, res) => {
  const rows = db
    .prepare(
      `SELECT id, role, content, intent, sources_json as sourcesJson, is_urgent as isUrgent, created_at as createdAt
       FROM chat_messages WHERE user_id = ? ORDER BY id ASC LIMIT 60`
    )
    .all(req.user!.id) as Array<{
    id: number;
    role: string;
    content: string;
    intent: string;
    sourcesJson: string;
    isUrgent: number;
    createdAt: string;
  }>;

  const messages = rows.map((r) => ({
    id: r.id,
    role: r.role,
    content: r.content,
    intent: r.intent,
    sources: JSON.parse(r.sourcesJson || '[]'),
    isUrgent: Boolean(r.isUrgent),
    createdAt: r.createdAt,
  }));

  res.json({ messages });
});

app.delete('/api/chat/history', requireUser, (req: AuthedRequest, res) => {
  db.prepare('DELETE FROM chat_messages WHERE user_id = ?').run(req.user!.id);
  res.json({ ok: true });
});

app.post('/api/chat', optionalUser, async (req: AuthedRequest, res) => {
  const { message, history } = req.body ?? {};
  if (typeof message !== 'string' || message.trim().length === 0 || message.trim().length > 2000) {
    res.status(400).json({ error: 'Please enter a valid health question (1–2000 characters).' });
    return;
  }

  const userText = message.trim();
  const nlp = analyzeAndRetrieve(userText);

  const contextBlock =
    nlp.retrievedArticles.length > 0
      ? nlp.retrievedArticles
          .slice(0, 2)
          .map(
            (a, idx) =>
              `[KB-${idx + 1}] ${a.title} (${a.source}): ${a.content.slice(0, 380)}`
          )
          .join('\n')
      : '';

  const conversationTurns = Array.isArray(history)
    ? history
        .slice(-6)
        .filter(
          (item): item is { role: 'user' | 'assistant'; content: string } =>
            item &&
            (item.role === 'user' || item.role === 'assistant') &&
            typeof item.content === 'string'
        )
        .map((item) => `${item.role === 'user' ? 'User' : 'Assistant'}: ${item.content.slice(0, 600)}`)
        .join('\n')
    : '';

  let profileContext = '';
  if (req.user) {
    const profile = db
      .prepare('SELECT age, allergies, health_goal as healthGoal FROM users WHERE id = ?')
      .get(req.user.id) as { age: number | null; allergies: string; healthGoal: string } | undefined;
    if (profile) {
      const parts: string[] = [];
      if (profile.age) parts.push(`Age: ${profile.age}`);
      if (profile.allergies) parts.push(`Reported allergies: ${profile.allergies}`);
      if (profile.healthGoal) parts.push(`Wellness goal: ${profile.healthGoal}`);
      if (parts.length > 0) profileContext = `User Profile Context: ${parts.join(' | ')}`;
    }
  }

  const systemInstruction = `You are an AI-Powered Medical Assistant that answers all medical, healthcare, symptom, medication, lab test, disease, treatment, anatomy, nutrition, and wellness questions clearly and accurately.

Rules:
1. Answer the user's medical question directly right from the first sentence using clear, evidence-based clinical knowledge. Never refuse general medical questions just because they are outside local KB notes.
2. Never start your reply with an "EMERGENCY WARNING" banner, all-caps alert, or alarmist header at the top. Keep the tone calm, informative, and helpful.
3. If Supplemental KB Notes are provided and relevant, incorporate them naturally; otherwise answer freely using standard medical knowledge.
4. Keep responses concise and well-structured (around 100–180 words) with short bullet points when helpful. If relevant, include when to see a doctor calmly near the end, and finish with a brief reminder that this is educational information rather than a personal diagnosis.`;

  const promptPayload = `${profileContext ? `${profileContext}\n` : ''}${contextBlock ? `Supplemental KB Notes (use only if helpful):\n${contextBlock}\n\n` : ''}${conversationTurns ? `Recent Conversation:\n${conversationTurns}\n\n` : ''}User Question: ${userText}`;

  try {
    const ai = getGeminiClient();
    const modelsToTry = [
      { model: 'gemini-3.1-flash-lite', delayMs: 0 },
      { model: 'gemini-4-hydrogen', delayMs: 0 },
      { model: 'gemini-3.1-flash-lite', delayMs: 600 },
    ];
    let responseText = '';
    let lastError: unknown = null;

    for (let attempt = 0; attempt < modelsToTry.length; attempt++) {
      const { model: modelName, delayMs } = modelsToTry[attempt];
      if (delayMs > 0) {
        await new Promise((r) => setTimeout(r, delayMs));
      }
      try {
        const response = await ai.models.generateContent({
          model: modelName,
          contents: promptPayload,
          config: {
            systemInstruction,
            ...(modelName === 'gemini-4-hydrogen'
              ? { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } }
              : {}),
          },
        });
        responseText = (response.text ?? '').trim();
        lastError = null;
        break;
      } catch (err: unknown) {
        lastError = err;
        const msg = err instanceof Error ? err.message : '';
        const isTransient =
          msg.includes('503') ||
          msg.includes('UNAVAILABLE') ||
          msg.includes('429') ||
          msg.includes('RESOURCE_EXHAUSTED') ||
          msg.toLowerCase().includes('quota');
        if (!isTransient || attempt === modelsToTry.length - 1) {
          throw err;
        }
      }
    }

    if (lastError) {
      throw lastError;
    }

    const replyText = responseText;
    if (!replyText) {
      res.status(502).json({ error: 'The AI assistant returned an empty response. Please try again.' });
      return;
    }

    const sources = nlp.retrievedArticles.map((a) => ({
      id: a.id,
      title: a.title,
      category: a.category,
      source: a.source,
    }));

    if (req.user) {
      const insertMsg = db.prepare(
        `INSERT INTO chat_messages (user_id, role, content, intent, sources_json, is_urgent)
         VALUES (?, ?, ?, ?, ?, ?)`
      );
      insertMsg.run(req.user.id, 'user', userText, nlp.intent, '[]', nlp.isUrgent ? 1 : 0);
      insertMsg.run(
        req.user.id,
        'assistant',
        replyText,
        nlp.intent,
        JSON.stringify(sources),
        nlp.isUrgent ? 1 : 0
      );
    }

    res.json({
      reply: replyText,
      intent: nlp.intent,
      tokens: nlp.tokens.slice(0, 8),
      sources,
      isUrgent: nlp.isUrgent,
    });
  } catch (err: unknown) {
    let messageText = err instanceof Error ? err.message : 'Unable to reach AI medical assistant.';
    for (let depth = 0; depth < 3; depth++) {
      try {
        const parsed = JSON.parse(messageText) as { error?: { message?: string }; message?: string };
        const nextMsg = parsed?.error?.message || parsed?.message;
        if (nextMsg && typeof nextMsg === 'string') {
          messageText = nextMsg;
        } else {
          break;
        }
      } catch {
        break;
      }
    }
    if (
      messageText.includes('RESOURCE_EXHAUSTED') ||
      messageText.toLowerCase().includes('quota') ||
      messageText.includes('429')
    ) {
      messageText =
        'Daily free-tier AI request quota reached. Please wait until the quota resets or check your Gemini API plan in AI Studio.';
    } else if (messageText.includes('503') || messageText.includes('UNAVAILABLE')) {
      messageText = 'The AI assistant is momentarily busy. Please try again in a few seconds.';
    }
    const status = messageText.includes('GEMINI_API_KEY') ? 503 : 502;
    res.status(status).json({ error: messageText });
  }
});

app.post('/api/chat/stream', optionalUser, async (req: AuthedRequest, res) => {
  const { message, history } = req.body ?? {};
  if (typeof message !== 'string' || message.trim().length === 0 || message.trim().length > 2000) {
    res.status(400).json({ error: 'Please enter a valid health question (1–2000 characters).' });
    return;
  }

  const userText = message.trim();
  const nlp = analyzeAndRetrieve(userText);

  const contextBlock =
    nlp.retrievedArticles.length > 0
      ? nlp.retrievedArticles
          .slice(0, 2)
          .map(
            (a, idx) =>
              `[KB-${idx + 1}] ${a.title} (${a.source}): ${a.content.slice(0, 380)}`
          )
          .join('\n')
      : '';

  const conversationTurns = Array.isArray(history)
    ? history
        .slice(-4)
        .filter(
          (item): item is { role: 'user' | 'assistant'; content: string } =>
            item &&
            (item.role === 'user' || item.role === 'assistant') &&
            typeof item.content === 'string'
        )
        .map((item) => `${item.role === 'user' ? 'User' : 'Assistant'}: ${item.content.slice(0, 500)}`)
        .join('\n')
    : '';

  let profileContext = '';
  if (req.user) {
    const profile = db
      .prepare('SELECT age, allergies, health_goal as healthGoal FROM users WHERE id = ?')
      .get(req.user.id) as { age: number | null; allergies: string; healthGoal: string } | undefined;
    if (profile) {
      const parts: string[] = [];
      if (profile.age) parts.push(`Age: ${profile.age}`);
      if (profile.allergies) parts.push(`Allergies: ${profile.allergies}`);
      if (profile.healthGoal) parts.push(`Goal: ${profile.healthGoal}`);
      if (parts.length > 0) profileContext = `User Context: ${parts.join(' | ')}`;
    }
  }

  const systemInstruction = `You are an AI-Powered Medical Assistant that answers all medical, healthcare, symptom, medication, lab test, disease, treatment, anatomy, nutrition, and wellness questions clearly and accurately.

Rules:
1. Answer the user's medical question directly right from the first sentence using clear, evidence-based clinical knowledge. Never refuse general medical questions just because they are outside local KB notes.
2. Never start your reply with an "EMERGENCY WARNING" banner, all-caps alert, or alarmist header at the top. Keep the tone calm, informative, and helpful.
3. If Supplemental KB Notes are provided and relevant, incorporate them naturally; otherwise answer freely using standard medical knowledge.
4. Keep responses concise and well-structured (around 100–180 words) with short bullet points when helpful. If relevant, include when to see a doctor calmly near the end, and finish with a brief reminder that this is educational information rather than a personal diagnosis.`;

  const promptPayload = `${profileContext ? `${profileContext}\n` : ''}${contextBlock ? `Supplemental KB Notes (use only if helpful):\n${contextBlock}\n\n` : ''}${conversationTurns ? `Recent Turns:\n${conversationTurns}\n\n` : ''}User Question: ${userText}`;

  const sources = nlp.retrievedArticles.map((a) => ({
    id: a.id,
    title: a.title,
    category: a.category,
    source: a.source,
  }));

  res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders?.();

  const sendEvent = (payload: Record<string, unknown>) => {
    res.write(`data: ${JSON.stringify(payload)}\n\n`);
  };

  sendEvent({
    type: 'meta',
    intent: nlp.intent,
    sources,
    isUrgent: nlp.isUrgent,
  });

  try {
    const ai = getGeminiClient();
    const modelsToTry = [
      { model: 'gemini-3.1-flash-lite', delayMs: 0 },
      { model: 'gemini-4-hydrogen', delayMs: 0 },
      { model: 'gemini-3.1-flash-lite', delayMs: 600 },
    ];
    let fullText = '';

    for (let attempt = 0; attempt < modelsToTry.length; attempt++) {
      const { model: modelName, delayMs } = modelsToTry[attempt];
      if (delayMs > 0) {
        await new Promise((r) => setTimeout(r, delayMs));
      }
      try {
        const stream = await ai.models.generateContentStream({
          model: modelName,
          contents: promptPayload,
          config: {
            systemInstruction,
            ...(modelName === 'gemini-4-hydrogen'
              ? { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } }
              : {}),
          },
        });
        for await (const chunk of stream) {
          const piece = chunk.text ?? '';
          if (piece) {
            fullText += piece;
            sendEvent({ type: 'chunk', text: piece });
          }
        }
        break;
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : '';
        const isTransient =
          msg.includes('503') ||
          msg.includes('UNAVAILABLE') ||
          msg.includes('429') ||
          msg.includes('RESOURCE_EXHAUSTED') ||
          msg.toLowerCase().includes('quota');
        if (!isTransient || attempt === modelsToTry.length - 1 || fullText.length > 0) {
          throw err;
        }
      }
    }

    const replyText = fullText.trim();
    if (!replyText) {
      sendEvent({ type: 'error', error: 'The AI assistant returned an empty response.' });
      res.end();
      return;
    }

    if (req.user) {
      const insertMsg = db.prepare(
        `INSERT INTO chat_messages (user_id, role, content, intent, sources_json, is_urgent)
         VALUES (?, ?, ?, ?, ?, ?)`
      );
      insertMsg.run(req.user.id, 'user', userText, nlp.intent, '[]', nlp.isUrgent ? 1 : 0);
      insertMsg.run(
        req.user.id,
        'assistant',
        replyText,
        nlp.intent,
        JSON.stringify(sources),
        nlp.isUrgent ? 1 : 0
      );
    }

    sendEvent({ type: 'done' });
    res.end();
  } catch (err: unknown) {
    let messageText = err instanceof Error ? err.message : 'Unable to reach AI medical assistant.';
    for (let depth = 0; depth < 3; depth++) {
      try {
        const parsed = JSON.parse(messageText) as { error?: { message?: string }; message?: string };
        const nextMsg = parsed?.error?.message || parsed?.message;
        if (nextMsg && typeof nextMsg === 'string') {
          messageText = nextMsg;
        } else {
          break;
        }
      } catch {
        break;
      }
    }
    if (
      messageText.includes('RESOURCE_EXHAUSTED') ||
      messageText.toLowerCase().includes('quota') ||
      messageText.includes('429')
    ) {
      messageText =
        'Daily free-tier AI request quota reached. Please wait until the quota resets or check your Gemini API plan in AI Studio.';
    } else if (messageText.includes('503') || messageText.includes('UNAVAILABLE')) {
      messageText = 'The AI assistant is momentarily busy. Please try again in a few seconds.';
    }
    sendEvent({ type: 'error', error: messageText });
    res.end();
  }
});

// ---------------------------------------------------------------------------
// 3. Medical Information Knowledge Database Routes
// ---------------------------------------------------------------------------
app.get('/api/knowledge', (req, res) => {
  const q = typeof req.query.q === 'string' ? req.query.q.trim().toLowerCase() : '';
  const category = typeof req.query.category === 'string' ? req.query.category.trim() : '';

  const rows = db
    .prepare(
      `SELECT id, title, category, summary, content, warning_signs as warningSigns, source, keywords, updated_at as updatedAt
       FROM medical_knowledge ORDER BY id ASC`
    )
    .all() as Array<{
    id: number;
    title: string;
    category: string;
    summary: string;
    content: string;
    warningSigns: string;
    source: string;
    keywords: string;
    updatedAt: string;
  }>;

  const filtered = rows.filter((item) => {
    const matchesCat = !category || category === 'All' || item.category === category;
    if (!matchesCat) return false;
    if (!q) return true;
    const haystack = `${item.title} ${item.summary} ${item.content} ${item.keywords} ${item.source}`.toLowerCase();
    return haystack.includes(q);
  });

  res.json({ articles: filtered });
});

// ---------------------------------------------------------------------------
// 4. Health Tips Routes
// ---------------------------------------------------------------------------
app.get('/api/tips', (req, res) => {
  const category = typeof req.query.category === 'string' ? req.query.category.trim() : '';
  const rows = db
    .prepare(
      `SELECT id, title, category, tip_text as tipText, benefit, frequency, created_at as createdAt
       FROM health_tips ORDER BY id ASC`
    )
    .all() as Array<{
    id: number;
    title: string;
    category: string;
    tipText: string;
    benefit: string;
    frequency: string;
    createdAt: string;
  }>;

  const filtered =
    !category || category === 'All' ? rows : rows.filter((t) => t.category === category);
  res.json({ tips: filtered });
});

// ---------------------------------------------------------------------------
// 5. Habit Tracker & Weekly Progress Routes
// ---------------------------------------------------------------------------
app.get('/api/habits', requireUser, (req: AuthedRequest, res) => {
  const today = getTodayDateString();
  const userId = req.user!.id;

  const habits = db
    .prepare(
      `SELECT h.id, h.title, h.category, h.target_count as targetCount, h.unit,
              h.scheduled_time as scheduledTime, h.window_minutes as windowMinutes,
              COALESCE(l.completed_count, 0) as currentCount,
              COALESCE(l.completed, 0) as completedToday
       FROM habits h
       LEFT JOIN habit_logs l ON l.habit_id = h.id AND l.log_date = ?
       WHERE h.user_id = ?
       ORDER BY h.id ASC`
    )
    .all(today, userId) as Array<{
    id: number;
    title: string;
    category: string;
    targetCount: number;
    unit: string;
    scheduledTime: string;
    windowMinutes: number;
    currentCount: number;
    completedToday: number;
  }>;

  const days = getLast7Days();
  const logs = db
    .prepare(
      `SELECT log_date as logDate, SUM(completed) as completedCount
       FROM habit_logs
       WHERE user_id = ? AND log_date >= ?
       GROUP BY log_date`
    )
    .all(userId, days[0]) as Array<{ logDate: string; completedCount: number }>;

  const logMap = new Map(logs.map((l) => [l.logDate, l.completedCount]));
  const totalHabits = habits.length;
  const weeklySeries = days.map((date) => {
    const done = logMap.get(date) ?? 0;
    const rate = totalHabits > 0 ? Math.min(100, Math.round((done / totalHabits) * 100)) : 0;
    return { date, completed: done, total: totalHabits, rate };
  });

  // Calculate streak per habit
  const enriched = habits.map((habit) => {
    const recentLogs = db
      .prepare(
        `SELECT log_date as logDate, completed FROM habit_logs
         WHERE habit_id = ? AND completed = 1 ORDER BY log_date DESC LIMIT 30`
      )
      .all(habit.id) as Array<{ logDate: string; completed: number }>;

    let streak = 0;
    const doneDates = new Set(recentLogs.map((r) => r.logDate));
    let dayOffset = doneDates.has(today) ? 0 : 1;
    while (doneDates.has(getTodayDateString(new Date(Date.now() - dayOffset * 86_400_000)))) {
      streak++;
      dayOffset++;
    }

    return {
      ...habit,
      completedToday: Boolean(habit.completedToday),
      streak,
    };
  });

  res.json({ habits: enriched, weeklySeries });
});

app.post('/api/habits', requireUser, (req: AuthedRequest, res) => {
  const { title, category, targetCount, unit, scheduledTime, windowMinutes } = req.body ?? {};
  if (typeof title !== 'string' || title.trim().length < 2 || title.trim().length > 80) {
    res.status(400).json({ error: 'Habit title must be between 2 and 80 characters.' });
    return;
  }
  const safeTarget =
    typeof targetCount === 'number' && Number.isFinite(targetCount) && targetCount >= 1 && targetCount <= 500
      ? Math.floor(targetCount)
      : 1;
  const safeCategory =
    typeof category === 'string' && category.trim() ? category.trim().slice(0, 40) : 'Wellness';
  const safeUnit = typeof unit === 'string' && unit.trim() ? unit.trim().slice(0, 24) : 'times';
  const safeScheduledTime =
    typeof scheduledTime === 'string' && /^\d{2}:\d{2}$/.test(scheduledTime.trim())
      ? scheduledTime.trim()
      : '';
  const safeWindowMinutes =
    typeof windowMinutes === 'number' && Number.isFinite(windowMinutes) && windowMinutes >= 1 && windowMinutes <= 480
      ? Math.floor(windowMinutes)
      : safeScheduledTime
        ? 30
        : 0;

  const result = db
    .prepare(
      `INSERT INTO habits (user_id, title, category, target_count, unit, scheduled_time, window_minutes)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    )
    .run(req.user!.id, title.trim(), safeCategory, safeTarget, safeUnit, safeScheduledTime, safeWindowMinutes);

  res.status(201).json({ id: Number(result.lastInsertRowid) });
});

app.patch('/api/habits/:id/progress', requireUser, (req: AuthedRequest, res) => {
  const habitId = Number(req.params.id);
  if (!Number.isInteger(habitId) || habitId <= 0) {
    res.status(400).json({ error: 'Invalid habit ID.' });
    return;
  }
  const habit = db
    .prepare('SELECT id, target_count as targetCount FROM habits WHERE id = ? AND user_id = ?')
    .get(habitId, req.user!.id) as { id: number; targetCount: number } | undefined;

  if (!habit) {
    res.status(404).json({ error: 'Habit not found.' });
    return;
  }

  const today = getTodayDateString();
  const { delta, toggle } = req.body ?? {};
  const existing = db
    .prepare('SELECT completed_count as completedCount, completed FROM habit_logs WHERE habit_id = ? AND log_date = ?')
    .get(habitId, today) as { completedCount: number; completed: number } | undefined;

  let nextCount = existing?.completedCount ?? 0;
  if (toggle === true) {
    nextCount = existing?.completed ? 0 : habit.targetCount;
  } else if (typeof delta === 'number' && Number.isFinite(delta)) {
    nextCount = Math.max(0, Math.min(habit.targetCount * 3, nextCount + Math.trunc(delta)));
  }

  const completed = nextCount >= habit.targetCount ? 1 : 0;

  db.prepare(
    `INSERT INTO habit_logs (habit_id, user_id, log_date, completed_count, completed)
     VALUES (?, ?, ?, ?, ?)
     ON CONFLICT(habit_id, log_date) DO UPDATE SET completed_count = excluded.completed_count, completed = excluded.completed`
  ).run(habitId, req.user!.id, today, nextCount, completed);

  res.json({ currentCount: nextCount, completedToday: Boolean(completed) });
});

app.delete('/api/habits/:id', requireUser, (req: AuthedRequest, res) => {
  const habitId = Number(req.params.id);
  if (!Number.isInteger(habitId) || habitId <= 0) {
    res.status(400).json({ error: 'Invalid habit ID.' });
    return;
  }
  const info = db
    .prepare('DELETE FROM habits WHERE id = ? AND user_id = ?')
    .run(habitId, req.user!.id);
  if (info.changes === 0) {
    res.status(404).json({ error: 'Habit not found.' });
    return;
  }
  res.json({ ok: true });
});

// ---------------------------------------------------------------------------
// 6. Reminder Management Routes (Medications & Daily Activities)
// ---------------------------------------------------------------------------
app.get('/api/reminders', requireUser, (req: AuthedRequest, res) => {
  const rows = db
    .prepare(
      `SELECT id, title, type, dosage, scheduled_time as scheduledTime, frequency, notes,
              enabled, last_taken_date as lastTakenDate, snoozed_until as snoozedUntil
       FROM reminders WHERE user_id = ? ORDER BY scheduled_time ASC`
    )
    .all(req.user!.id) as Array<{
    id: number;
    title: string;
    type: string;
    dosage: string;
    scheduledTime: string;
    frequency: string;
    notes: string;
    enabled: number;
    lastTakenDate: string;
    snoozedUntil: string;
  }>;

  res.json({
    reminders: rows.map((r) => ({ ...r, enabled: Boolean(r.enabled) })),
  });
});

app.post('/api/reminders', requireUser, (req: AuthedRequest, res) => {
  const { title, type, dosage, scheduledTime, frequency, notes } = req.body ?? {};
  if (typeof title !== 'string' || title.trim().length < 2 || title.trim().length > 80) {
    res.status(400).json({ error: 'Reminder title must be 2–80 characters.' });
    return;
  }
  if (typeof scheduledTime !== 'string' || !/^\d{2}:\d{2}$/.test(scheduledTime.trim())) {
    res.status(400).json({ error: 'Scheduled time must use HH:MM 24-hour format.' });
    return;
  }

  const safeType = type === 'Activity' ? 'Activity' : 'Medication';
  const result = db
    .prepare(
      `INSERT INTO reminders (user_id, title, type, dosage, scheduled_time, frequency, notes, enabled)
       VALUES (?, ?, ?, ?, ?, ?, ?, 1)`
    )
    .run(
      req.user!.id,
      title.trim(),
      safeType,
      typeof dosage === 'string' ? dosage.trim().slice(0, 60) : '',
      scheduledTime.trim(),
      typeof frequency === 'string' && frequency.trim() ? frequency.trim().slice(0, 40) : 'Daily',
      typeof notes === 'string' ? notes.trim().slice(0, 160) : ''
    );

  res.status(201).json({ id: Number(result.lastInsertRowid) });
});

app.patch('/api/reminders/:id', requireUser, (req: AuthedRequest, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ error: 'Invalid reminder ID.' });
    return;
  }
  const existing = db
    .prepare('SELECT id, enabled FROM reminders WHERE id = ? AND user_id = ?')
    .get(id, req.user!.id) as { id: number; enabled: number } | undefined;
  if (!existing) {
    res.status(404).json({ error: 'Reminder not found.' });
    return;
  }
  const nextEnabled = typeof req.body?.enabled === 'boolean' ? (req.body.enabled ? 1 : 0) : existing.enabled;
  db.prepare('UPDATE reminders SET enabled = ? WHERE id = ? AND user_id = ?').run(
    nextEnabled,
    id,
    req.user!.id
  );
  res.json({ enabled: Boolean(nextEnabled) });
});

app.post('/api/reminders/:id/take', requireUser, (req: AuthedRequest, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ error: 'Invalid reminder ID.' });
    return;
  }
  const today = getTodayDateString();
  const info = db
    .prepare(`UPDATE reminders SET last_taken_date = ?, snoozed_until = '' WHERE id = ? AND user_id = ?`)
    .run(today, id, req.user!.id);
  if (info.changes === 0) {
    res.status(404).json({ error: 'Reminder not found.' });
    return;
  }
  res.json({ lastTakenDate: today });
});

app.post('/api/reminders/:id/snooze', requireUser, (req: AuthedRequest, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ error: 'Invalid reminder ID.' });
    return;
  }
  const snoozeUntil = new Date(Date.now() + 15 * 60 * 1000).toISOString();
  const info = db
    .prepare(`UPDATE reminders SET snoozed_until = ? WHERE id = ? AND user_id = ?`)
    .run(snoozeUntil, id, req.user!.id);
  if (info.changes === 0) {
    res.status(404).json({ error: 'Reminder not found.' });
    return;
  }
  res.json({ snoozedUntil: snoozeUntil });
});

app.delete('/api/reminders/:id', requireUser, (req: AuthedRequest, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ error: 'Invalid reminder ID.' });
    return;
  }
  const info = db.prepare('DELETE FROM reminders WHERE id = ? AND user_id = ?').run(id, req.user!.id);
  if (info.changes === 0) {
    res.status(404).json({ error: 'Reminder not found.' });
    return;
  }
  res.json({ ok: true });
});

// ---------------------------------------------------------------------------
// 7. Admin Management Routes (First-run claim + env override + KB/Tips CMS)
// ---------------------------------------------------------------------------
app.get('/api/admin/status', (_req, res) => {
  const envConfigured = getAdminEnvPasscode().length > 0;
  const dbConfigured = hasStoredAdminHash();
  res.json({
    configured: envConfigured || dbConfigured,
    canClaim: !envConfigured && !dbConfigured,
    source: envConfigured ? 'env' : dbConfigured ? 'claimed' : 'none',
  });
});

app.post('/api/admin/claim', (req, res) => {
  if (getAdminEnvPasscode().length > 0 || hasStoredAdminHash()) {
    res.status(409).json({ error: 'Admin access is already configured.' });
    return;
  }
  const { passcode } = req.body ?? {};
  if (typeof passcode !== 'string' || passcode.length < 6 || passcode.length > 128) {
    res.status(400).json({ error: 'Admin passcode must be between 6 and 128 characters.' });
    return;
  }
  const hash = hashPassword(passcode);
  db.prepare(
    `INSERT INTO admin_credentials (id, password_hash, updated_at) VALUES (1, ?, datetime('now'))`
  ).run(hash);

  const token = signToken({ sub: 0, role: 'admin' }, 60 * 60 * 12);
  res.status(201).json({ token });
});

app.post('/api/admin/login', (req, res) => {
  const { passcode } = req.body ?? {};
  if (typeof passcode !== 'string' || passcode.length === 0) {
    res.status(400).json({ error: 'Passcode is required.' });
    return;
  }
  if (!verifyAdminPasscode(passcode)) {
    res.status(401).json({ error: 'Invalid admin passcode.' });
    return;
  }
  const token = signToken({ sub: 0, role: 'admin' }, 60 * 60 * 12);
  res.json({ token });
});

app.get('/api/admin/overview', requireAdmin, (_req, res) => {
  const userCount = (db.prepare('SELECT COUNT(*) as cnt FROM users').get() as { cnt: number }).cnt;
  const knowledgeCount = (
    db.prepare('SELECT COUNT(*) as cnt FROM medical_knowledge').get() as { cnt: number }
  ).cnt;
  const tipsCount = (db.prepare('SELECT COUNT(*) as cnt FROM health_tips').get() as { cnt: number }).cnt;
  const habitCount = (db.prepare('SELECT COUNT(*) as cnt FROM habits').get() as { cnt: number }).cnt;
  const reminderCount = (db.prepare('SELECT COUNT(*) as cnt FROM reminders').get() as { cnt: number }).cnt;
  const recentUsers = db
    .prepare('SELECT id, name, email, created_at as createdAt FROM users ORDER BY id DESC LIMIT 12')
    .all();

  res.json({
    stats: {
      users: userCount,
      knowledgeArticles: knowledgeCount,
      healthTips: tipsCount,
      habits: habitCount,
      reminders: reminderCount,
    },
    recentUsers,
  });
});

app.post('/api/admin/knowledge', requireAdmin, (req, res) => {
  const { title, category, summary, content, warningSigns, source, keywords } = req.body ?? {};
  if (
    typeof title !== 'string' ||
    title.trim().length < 3 ||
    typeof category !== 'string' ||
    typeof summary !== 'string' ||
    typeof content !== 'string' ||
    typeof source !== 'string'
  ) {
    res.status(400).json({ error: 'Title, category, summary, content, and source are required.' });
    return;
  }

  const result = db
    .prepare(
      `INSERT INTO medical_knowledge (title, category, summary, content, warning_signs, source, keywords, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, datetime('now'))`
    )
    .run(
      title.trim().slice(0, 140),
      category.trim().slice(0, 60),
      summary.trim().slice(0, 400),
      content.trim().slice(0, 4000),
      typeof warningSigns === 'string' ? warningSigns.trim().slice(0, 800) : '',
      source.trim().slice(0, 140),
      typeof keywords === 'string' ? keywords.trim().slice(0, 300) : ''
    );

  res.status(201).json({ id: Number(result.lastInsertRowid) });
});

app.delete('/api/admin/knowledge/:id', requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ error: 'Invalid article ID.' });
    return;
  }
  const info = db.prepare('DELETE FROM medical_knowledge WHERE id = ?').run(id);
  if (info.changes === 0) {
    res.status(404).json({ error: 'Article not found.' });
    return;
  }
  res.json({ ok: true });
});

app.post('/api/admin/tips', requireAdmin, (req, res) => {
  const { title, category, tipText, benefit, frequency } = req.body ?? {};
  if (
    typeof title !== 'string' ||
    title.trim().length < 3 ||
    typeof category !== 'string' ||
    typeof tipText !== 'string' ||
    tipText.trim().length < 5
  ) {
    res.status(400).json({ error: 'Title, category, and tip text are required.' });
    return;
  }

  const result = db
    .prepare(
      `INSERT INTO health_tips (title, category, tip_text, benefit, frequency)
       VALUES (?, ?, ?, ?, ?)`
    )
    .run(
      title.trim().slice(0, 100),
      category.trim().slice(0, 50),
      tipText.trim().slice(0, 600),
      typeof benefit === 'string' ? benefit.trim().slice(0, 240) : '',
      typeof frequency === 'string' && frequency.trim() ? frequency.trim().slice(0, 40) : 'Daily'
    );

  res.status(201).json({ id: Number(result.lastInsertRowid) });
});

app.delete('/api/admin/tips/:id', requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ error: 'Invalid tip ID.' });
    return;
  }
  const info = db.prepare('DELETE FROM health_tips WHERE id = ?').run(id);
  if (info.changes === 0) {
    res.status(404).json({ error: 'Tip not found.' });
    return;
  }
  res.json({ ok: true });
});

// ---------------------------------------------------------------------------
// Vite / Static Frontend Serving
// ---------------------------------------------------------------------------
async function startServer() {
  const port = Number(process.env.PORT) || 3000;
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      const indexHtml = path.join(distPath, 'index.html');
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`AI-Powered Medical Assistant running on http://0.0.0.0:${port}`);
  });
}

startServer();
