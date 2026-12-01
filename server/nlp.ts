import { db } from './db.ts';

export interface KnowledgeArticle {
  id: number;
  title: string;
  category: string;
  summary: string;
  content: string;
  warning_signs: string;
  source: string;
  keywords: string;
  updated_at: string;
}

export interface NlpAnalysisResult {
  intent: string;
  tokens: string[];
  isUrgent: boolean;
  retrievedArticles: KnowledgeArticle[];
}

const STOP_WORDS = new Set([
  'a', 'an', 'the', 'is', 'are', 'was', 'were', 'be', 'been', 'being',
  'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would', 'should', 'could',
  'can', 'may', 'might', 'must', 'i', 'me', 'my', 'we', 'our', 'you', 'your',
  'it', 'its', 'they', 'them', 'what', 'which', 'who', 'when', 'where', 'why', 'how',
  'to', 'of', 'in', 'for', 'on', 'with', 'at', 'by', 'from', 'about', 'into',
  'and', 'or', 'but', 'if', 'so', 'not', 'no', 'yes', 'please', 'tell', 'give', 'help',
  'symptom', 'symptoms', 'common', 'cause', 'causes', 'treatment', 'treatments',
  'condition', 'conditions', 'disease', 'diseases', 'health', 'medical', 'medicine',
  'body', 'explain', 'difference', 'what', 'mean', 'means', 'normal', 'results'
]);

const RED_FLAG_PATTERNS = [
  /chest\s+pain/i,
  /difficulty\s+breathing/i,
  /shortness\s+of\s+breath/i,
  /can'?t\s+breathe/i,
  /severe\s+bleeding/i,
  /unconscious/i,
  /fainting/i,
  /stroke/i,
  /slurred\s+speech/i,
  /face\s+droop/i,
  /suicid/i,
  /self[\s-]harm/i,
  /anaphylaxis/i,
  /seizure/i,
];

const INTENT_RULES: Array<{ intent: string; patterns: RegExp[] }> = [
  {
    intent: 'Emergency Screening',
    patterns: RED_FLAG_PATTERNS,
  },
  {
    intent: 'Medication & Adherence',
    patterns: [/medic(ation|ine)/i, /pill/i, /dose/i, /dosage/i, /tablet/i, /missed/i, /reminder/i, /prescri/i, /side\s+effect/i],
  },
  {
    intent: 'Common Symptoms',
    patterns: [/fever/i, /cough/i, /cold/i, /flu/i, /headache/i, /migraine/i, /pain/i, /ache/i, /sore\s+throat/i, /nausea/i, /dizzy/i, /fatigue/i, /tired/i, /symptom/i],
  },
  {
    intent: 'Preventive Care',
    patterns: [/prevent/i, /screen/i, /checkup/i, /vaccine/i, /immuniz/i, /blood\s+pressure/i, /hypertension/i, /cholesterol/i, /diabetes/i, /blood\s+sugar/i],
  },
  {
    intent: 'Wellness & Lifestyle',
    patterns: [/sleep/i, /insomnia/i, /hydrat/i, /water/i, /diet/i, /nutrition/i, /exercise/i, /walk/i, /stress/i, /anxiety/i, /habit/i, /wellness/i],
  },
];

export function preprocessText(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((token) => token.length > 2 && !STOP_WORDS.has(token));
}

export function detectIntent(query: string): { intent: string; isUrgent: boolean } {
  const isUrgent = RED_FLAG_PATTERNS.some((rx) => rx.test(query));
  if (isUrgent) {
    return { intent: 'Emergency Screening', isUrgent: true };
  }
  for (const rule of INTENT_RULES) {
    if (rule.patterns.some((rx) => rx.test(query))) {
      return { intent: rule.intent, isUrgent: false };
    }
  }
  return { intent: 'General Healthcare Inquiry', isUrgent: false };
}

export function analyzeAndRetrieve(query: string): NlpAnalysisResult {
  const tokens = preprocessText(query);
  const { intent, isUrgent } = detectIntent(query);

  const articles = db
    .prepare('SELECT id, title, category, summary, content, warning_signs, source, keywords, updated_at FROM medical_knowledge')
    .all() as KnowledgeArticle[];

  const scored = articles.map((article) => {
    const titleLower = article.title.toLowerCase();
    const keywordsLower = article.keywords.toLowerCase();
    const contentLower = `${article.summary} ${article.content}`.toLowerCase();
    const categoryLower = article.category.toLowerCase();

    let tokenScore = 0;
    for (const token of tokens) {
      if (titleLower.includes(token)) tokenScore += 5;
      if (keywordsLower.includes(token)) tokenScore += 4;
      if (categoryLower.includes(token)) tokenScore += 3;
      if (contentLower.includes(token)) tokenScore += 1.5;
    }

    let score = tokenScore;
    if (tokenScore > 0) {
      if (intent === 'Common Symptoms' && article.category === 'Common Symptoms') score += 2;
      if (intent === 'Preventive Care' && article.category === 'Preventive Care') score += 2;
      if (intent === 'Wellness & Lifestyle' && article.category === 'Wellness Tips') score += 2;
      if (intent === 'Medication & Adherence' && titleLower.includes('medication')) score += 4;
    }

    return { article, score, tokenScore };
  });

  scored.sort((a, b) => b.score - a.score);
  const matched = scored.filter((item) => item.tokenScore > 0).slice(0, 3).map((item) => item.article);

  return {
    intent,
    tokens,
    isUrgent,
    retrievedArticles: matched,
  };
}
