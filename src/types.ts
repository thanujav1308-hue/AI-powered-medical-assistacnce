export type ModuleKey =
  | 'dashboard'
  | 'chatbot'
  | 'knowledge'
  | 'habits'
  | 'reminders'
  | 'tips'
  | 'profile'
  | 'admin';

export interface UserProfile {
  id: number;
  name: string;
  email: string;
  age: number | null;
  bloodGroup: string;
  allergies: string;
  healthGoal: string;
  createdAt: string;
}

export interface HabitItem {
  id: number;
  title: string;
  category: string;
  targetCount: number;
  unit: string;
  scheduledTime?: string;
  windowMinutes?: number;
  currentCount: number;
  completedToday: boolean;
  streak: number;
}

export interface WeeklyPoint {
  date: string;
  completed: number;
  total: number;
  rate: number;
}

export interface ReminderItem {
  id: number;
  title: string;
  type: 'Medication' | 'Activity';
  dosage: string;
  scheduledTime: string;
  frequency: string;
  notes: string;
  enabled: boolean;
  lastTakenDate: string;
  snoozedUntil: string;
}

export interface KnowledgeArticle {
  id: number;
  title: string;
  category: string;
  summary: string;
  content: string;
  warningSigns: string;
  source: string;
  keywords: string;
  updatedAt: string;
}

export interface HealthTip {
  id: number;
  title: string;
  category: string;
  tipText: string;
  benefit: string;
  frequency: string;
  createdAt: string;
}

export interface ChatSourceRef {
  id: number;
  title: string;
  category: string;
  source: string;
}

export interface ChatMessage {
  id: number | string;
  role: 'user' | 'assistant';
  content: string;
  intent?: string;
  sources?: ChatSourceRef[];
  isUrgent?: boolean;
  createdAt?: string;
}

export interface AdminStatus {
  configured: boolean;
  canClaim: boolean;
  source: 'env' | 'claimed' | 'none';
}

export interface AdminOverview {
  stats: {
    users: number;
    knowledgeArticles: number;
    healthTips: number;
    habits: number;
    reminders: number;
  };
  recentUsers: Array<{
    id: number;
    name: string;
    email: string;
    createdAt: string;
  }>;
}
