import Database from 'better-sqlite3';
import fs from 'node:fs';
import path from 'node:path';

const dataDir = path.resolve(process.cwd(), 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const dbPath = path.join(dataDir, 'medassist.db');
export const db = new Database(dbPath);

db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    age INTEGER,
    blood_group TEXT DEFAULT '',
    allergies TEXT DEFAULT '',
    health_goal TEXT DEFAULT '',
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS admin_credentials (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    password_hash TEXT NOT NULL,
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS medical_knowledge (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    category TEXT NOT NULL,
    summary TEXT NOT NULL,
    content TEXT NOT NULL,
    warning_signs TEXT NOT NULL DEFAULT '',
    source TEXT NOT NULL,
    keywords TEXT NOT NULL DEFAULT '',
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS health_tips (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    category TEXT NOT NULL,
    tip_text TEXT NOT NULL,
    benefit TEXT NOT NULL DEFAULT '',
    frequency TEXT NOT NULL DEFAULT 'Daily',
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS habits (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    title TEXT NOT NULL,
    category TEXT NOT NULL DEFAULT 'Wellness',
    target_count INTEGER NOT NULL DEFAULT 1,
    unit TEXT NOT NULL DEFAULT 'times',
    scheduled_time TEXT NOT NULL DEFAULT '',
    window_minutes INTEGER NOT NULL DEFAULT 30,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS habit_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    habit_id INTEGER NOT NULL,
    user_id INTEGER NOT NULL,
    log_date TEXT NOT NULL,
    completed_count INTEGER NOT NULL DEFAULT 0,
    completed INTEGER NOT NULL DEFAULT 0,
    UNIQUE(habit_id, log_date),
    FOREIGN KEY (habit_id) REFERENCES habits(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS reminders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    title TEXT NOT NULL,
    type TEXT NOT NULL DEFAULT 'Medication',
    dosage TEXT NOT NULL DEFAULT '',
    scheduled_time TEXT NOT NULL,
    frequency TEXT NOT NULL DEFAULT 'Daily',
    notes TEXT NOT NULL DEFAULT '',
    enabled INTEGER NOT NULL DEFAULT 1,
    last_taken_date TEXT DEFAULT '',
    snoozed_until TEXT DEFAULT '',
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS chat_messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    role TEXT NOT NULL,
    content TEXT NOT NULL,
    intent TEXT DEFAULT '',
    sources_json TEXT DEFAULT '[]',
    is_urgent INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );
`);

const habitColumns = db.prepare(`PRAGMA table_info(habits)`).all() as Array<{ name: string }>;
const habitColumnNames = new Set(habitColumns.map((c) => c.name));
if (!habitColumnNames.has('scheduled_time')) {
  db.exec(`ALTER TABLE habits ADD COLUMN scheduled_time TEXT NOT NULL DEFAULT ''`);
}
if (!habitColumnNames.has('window_minutes')) {
  db.exec(`ALTER TABLE habits ADD COLUMN window_minutes INTEGER NOT NULL DEFAULT 30`);
}

db.prepare('DELETE FROM medical_knowledge WHERE title = ?').run('Fever Management and Hydration Guidance');

const knowledgeCount = db.prepare('SELECT COUNT(*) as cnt FROM medical_knowledge').get() as { cnt: number };

if (knowledgeCount.cnt === 0) {
  const insertKnowledge = db.prepare(`
    INSERT INTO medical_knowledge (title, category, summary, content, warning_signs, source, keywords)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  const seedKnowledge = [
    [
      'Common Cold vs. Seasonal Influenza',
      'Common Symptoms',
      'How to distinguish gradual upper-respiratory cold symptoms from sudden-onset influenza.',
      'The common cold usually develops gradually with a scratchy throat, nasal congestion, sneezing, and mild fatigue. Seasonal influenza typically begins abruptly with higher fever, marked muscle aches, chills, dry cough, and pronounced exhaustion. Rest, warm liquids, saline nasal sprays, and hand hygiene help reduce symptom burden and limit household transmission.',
      'Consult a healthcare provider promptly for shortness of breath, persistent chest pressure, dizziness, or worsening symptoms after initial improvement, especially in older adults or people with chronic heart or lung conditions.',
      'Centers for Disease Control and Prevention (CDC)',
      'cold, flu, influenza, cough, sore throat, runny nose, congestion, sneezing, respiratory'
    ],
    [
      'Understanding Blood Pressure and Hypertension Prevention',
      'Preventive Care',
      'Evidence-based lifestyle habits to support healthy arterial blood pressure and cardiovascular wellness.',
      'Normal adult blood pressure is generally below 120/80 mmHg. Elevated readings over time increase cardiovascular strain. Preventive strategies include limiting sodium intake below 2,300 mg per day, consuming potassium-rich vegetables and whole grains, engaging in at least 150 minutes of moderate aerobic activity weekly, managing stress, and taking prescribed antihypertensive medications consistently without skipping doses.',
      'Seek urgent medical attention if blood pressure reaches 180/120 mmHg or higher, or if accompanied by chest pain, shortness of breath, vision changes, or numbness/weakness.',
      'World Health Organization (WHO) Hypertension Fact Sheet',
      'blood pressure, hypertension, bp, heart, sodium, salt, cardiovascular, dizziness, headache'
    ],
    [
      'Blood Glucose Awareness and Balanced Nutrition',
      'General Healthcare',
      'Practical nutrition, activity, and monitoring guidance for maintaining steady blood glucose levels.',
      'Consistent meal timing, high-fiber whole foods, lean proteins, and regular post-meal walking help prevent sharp blood glucose fluctuations. Limiting refined sugars and sugar-sweetened beverages supports metabolic health. Individuals managing diabetes should follow their clinician-prescribed glucose monitoring schedule and medication regimen closely.',
      'Seek urgent care for severe hypoglycemia symptoms (confusion, shakiness, sweating that does not improve with fast-acting carbohydrates) or hyperglycemia warning signs (extreme thirst, frequent urination, nausea, fruity breath).',
      'National Health Portal & WHO Diabetes Guidance',
      'diabetes, blood sugar, glucose, insulin, diet, nutrition, fatigue, thirst, carbohydrate'
    ],
    [
      'Medication Adherence and Safe Scheduling',
      'General Healthcare',
      'Structured routines and safety practices for taking daily medications accurately and on time.',
      'Taking medications at consistent times each day improves therapeutic effectiveness and reduces missed doses. Link doses to established daily anchors (such as brushing teeth or breakfast), use timed digital reminders, keep an updated list of all prescriptions and supplements, and review whether specific medicines should be taken with food or on an empty stomach.',
      'Never double a missed dose without checking the prescription label or consulting a pharmacist or physician. Seek medical help immediately for rash, swelling, wheezing, or severe side effects after starting a medicine.',
      'WHO Medication Safety Framework',
      'medication, medicine, pills, dosage, adherence, reminder, schedule, prescription, missed dose'
    ],
    [
      'Headache Types and Non-Pharmacological Relief',
      'Common Symptoms',
      'Differentiating tension headaches from migraines and applying safe hydration, rest, and trigger tracking.',
      'Tension headaches often feel like a dull band of pressure around the forehead or temples and frequently relate to dehydration, eye strain, poor posture, or stress. Migraines typically involve throbbing one-sided pain with light or sound sensitivity. Helpful measures include drinking water, resting in a quiet darkened room, applying a cool compress, and tracking sleep or screen-time triggers.',
      'Seek emergency care for a sudden severe "thunderclap" headache, headache after head injury, or headache paired with fever, stiff neck, weakness, vision loss, or slurred speech.',
      'National Institute of Neurological Disorders Educational Resource',
      'headache, migraine, head pain, eye strain, stress, dehydration, screen time, temples'
    ],
    [
      'Preventive Screenings and Routine Health Checkups',
      'Preventive Care',
      'Core annual wellness checks, dental care, vision exams, and recommended adult immunization schedules.',
      'Preventive healthcare identifies risk factors early before symptoms develop. Routine adult checkups typically evaluate blood pressure, body mass index, fasting lipid profile, blood glucose, and age-appropriate immunizations such as annual influenza vaccination. Maintaining dental cleanings every 6 months and periodic vision checks also supports long-term systemic health.',
      'Do not delay scheduled follow-ups if you have a family history of cardiovascular disease, diabetes, or unexplained weight changes.',
      'World Health Organization (WHO) Preventive Health Guidelines',
      'checkup, screening, vaccine, immunization, preventive, annual exam, cholesterol, dental'
    ],
    [
      'Stress Management and Mental Wellbeing Practices',
      'Wellness Tips',
      'Actionable breathing, movement, and sleep techniques to regulate chronic stress and support mental resilience.',
      'Chronic psychological stress elevates cortisol and disrupts sleep, digestion, and blood pressure. Evidence-based daily practices include paced diaphragmatic breathing (such as 4-second inhale, 6-second exhale for 5 minutes), 20–30 minutes of brisk walking, limiting late-evening news or screen exposure, and maintaining regular social connection.',
      'If persistent sadness, anxiety, panic attacks, or feelings of hopelessness interfere with daily life for more than two weeks, reach out to a qualified mental health professional or primary care physician immediately.',
      'WHO Mental Health & Self-Care Resource',
      'stress, anxiety, mental health, burnout, breathing, mindfulness, relaxation, mood, panic'
    ],
    [
      'Sleep Hygiene and Circadian Recovery',
      'Wellness Tips',
      'Habits that improve sleep onset, deep restorative sleep, and daytime energy.',
      'Adults generally need 7 to 9 hours of quality sleep per night. Key sleep hygiene practices include keeping consistent wake and sleep times even on weekends, getting natural morning sunlight within 30 minutes of waking, avoiding caffeine within 8 hours of bedtime, keeping the bedroom cool and dark, and winding down without bright screens for 45 minutes before sleep.',
      'Consult a physician if you experience loud snoring with gasping pauses, persistent insomnia lasting over a month, or severe daytime sleepiness.',
      'CDC Sleep and Sleep Disorders Educational Portal',
      'sleep, insomnia, tired, fatigue, circadian, rest, bedtime, caffeine, melatonin'
    ],
    [
      'Frequently Asked Questions About AI Health Support',
      'Frequently Asked Questions',
      'Clarifies how general health education works, privacy boundaries, and when to consult a licensed clinician.',
      'An AI-powered medical assistant provides structured wellness guidance, habit tracking, medication reminder management, and general educational health information sourced from public health guidelines. It does not perform physical examinations, interpret lab orders as a licensed physician, prescribe medications, or replace clinical diagnosis.',
      'Always contact emergency services or visit the nearest urgent care center for acute chest pain, trouble breathing, sudden neurological symptoms, or severe injury.',
      'MedAssist Clinical Safety Policy',
      'faq, diagnosis, prescription, doctor, safety, privacy, emergency, chatbot, how it works'
    ]
  ];

  const insertMany = db.transaction((rows: string[][]) => {
    for (const row of rows) {
      insertKnowledge.run(...row);
    }
  });
  insertMany(seedKnowledge);
}

const tipsCount = db.prepare('SELECT COUNT(*) as cnt FROM health_tips').get() as { cnt: number };

if (tipsCount.cnt === 0) {
  const insertTip = db.prepare(`
    INSERT INTO health_tips (title, category, tip_text, benefit, frequency)
    VALUES (?, ?, ?, ?, ?)
  `);

  const seedTips = [
    [
      'Morning Hydration Anchor',
      'Hydration',
      'Drink a full 300 ml glass of plain water within 15 minutes of waking before consuming coffee or tea.',
      'Restores overnight fluid balance and improves morning alertness.',
      'Daily'
    ],
    [
      '20-20-20 Visual Reset',
      'Ergonomics',
      'Every 20 minutes of screen work, look at an object at least 20 feet away for 20 seconds and blink slowly.',
      'Reduces digital eye strain, dry eyes, and tension headaches.',
      'Every 20 min'
    ],
    [
      'Post-Meal 10-Minute Walk',
      'Physical Activity',
      'Take a gentle 10-minute walk shortly after lunch or dinner instead of sitting immediately.',
      'Smooths post-meal blood glucose spikes and aids healthy digestion.',
      'After Meals'
    ],
    [
      'Consistent Sleep Window',
      'Sleep Hygiene',
      'Set a wind-down alarm 45 minutes before your target bedtime and dim overhead screens and lights.',
      'Supports natural melatonin release and deeper restorative sleep.',
      'Nightly'
    ],
    [
      'Half-Plate Produce Rule',
      'Nutrition',
      'Fill half of your main meal plate with non-starchy colorful vegetables or leafy greens.',
      'Increases dietary fiber, micronutrients, and sustained satiety.',
      'Each Meal'
    ],
    [
      '4-6 Paced Breathing Reset',
      'Mental Wellness',
      'Inhale calmly through your nose for 4 seconds and exhale slowly for 6 seconds across 6 cycles.',
      'Activates parasympathetic recovery and lowers acute stress tension.',
      'As Needed'
    ],
    [
      '20-Second Soap Handwashing',
      'Preventive Care',
      'Wash hands thoroughly with soap and running water for at least 20 seconds before meals and after transit.',
      'Significantly lowers transmission of common respiratory and gastrointestinal infections.',
      'Multiple Times Daily'
    ],
    [
      'Medication Anchor Pairing',
      'Medication Safety',
      'Keep daily prescribed supplements or medicines next to an existing routine like your toothbrush or kettle (kept away from moisture/heat).',
      'Improves daily adherence consistency without relying solely on memory.',
      'Daily'
    ]
  ];

  const insertTipsTx = db.transaction((rows: string[][]) => {
    for (const row of rows) {
      insertTip.run(...row);
    }
  });
  insertTipsTx(seedTips);
}

export function seedDefaultUserRoutine(userId: number): void {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date());
  const y = parts.find((p) => p.type === 'year')?.value ?? '2026';
  const m = parts.find((p) => p.type === 'month')?.value ?? '01';
  const d = parts.find((p) => p.type === 'day')?.value ?? '01';
  const today = `${y}-${m}-${d}`;

  const insertHabit = db.prepare(`
    INSERT INTO habits (user_id, title, category, target_count, unit, scheduled_time, window_minutes)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);
  const insertLog = db.prepare(`
    INSERT OR IGNORE INTO habit_logs (habit_id, user_id, log_date, completed_count, completed)
    VALUES (?, ?, ?, ?, ?)
  `);
  const insertReminder = db.prepare(`
    INSERT INTO reminders (user_id, title, type, dosage, scheduled_time, frequency, notes, enabled)
    VALUES (?, ?, ?, ?, ?, ?, ?, 1)
  `);

  const tx = db.transaction(() => {
    const h1 = insertHabit.run(userId, 'Drink Water', 'Hydration', 8, 'glasses', '', 0).lastInsertRowid as number;
    const h2 = insertHabit.run(userId, 'Brisk Walking', 'Physical Activity', 30, 'minutes', '18:00', 30).lastInsertRowid as number;
    const h3 = insertHabit.run(userId, 'Sleep Target', 'Sleep Hygiene', 8, 'hours', '22:30', 30).lastInsertRowid as number;
    const h4 = insertHabit.run(userId, 'Mindful Breathing', 'Mental Wellness', 10, 'minutes', '20:00', 15).lastInsertRowid as number;

    insertLog.run(h1, userId, today, 4, 0);
    insertLog.run(h2, userId, today, 30, 1);
    insertLog.run(h3, userId, today, 7, 0);
    insertLog.run(h4, userId, today, 10, 1);

    insertReminder.run(userId, 'Vitamin D3 Supplement', 'Medication', '1000 IU (1 softgel)', '09:00', 'Daily', 'Take with breakfast');
    insertReminder.run(userId, 'Evening Hydration & Stretch', 'Activity', '500 ml + 10 min', '18:30', 'Daily', 'Step away from desk');
  });

  tx();
}
