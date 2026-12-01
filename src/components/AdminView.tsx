import { KeyRound, LogOut, Plus, ShieldCheck, Trash2 } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { adminApi } from '../api';
import type { AdminOverview, AdminStatus, HealthTip, KnowledgeArticle } from '../types';

interface AdminViewProps {
  adminToken: string | null;
  onAdminLogin: (token: string) => void;
  onAdminLogout: () => void;
  articles: KnowledgeArticle[];
  tips: HealthTip[];
  onRefreshContent: () => Promise<void>;
}

const KB_CATEGORIES = [
  'General Healthcare',
  'Common Symptoms',
  'Preventive Care',
  'Wellness Tips',
  'Frequently Asked Questions',
];

export function AdminView({
  adminToken,
  onAdminLogin,
  onAdminLogout,
  articles,
  tips,
  onRefreshContent,
}: AdminViewProps) {
  const [status, setStatus] = useState<AdminStatus | null>(null);
  const [overview, setOverview] = useState<AdminOverview | null>(null);
  const [passcode, setPasscode] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Knowledge form
  const [kbTitle, setKbTitle] = useState('');
  const [kbCategory, setKbCategory] = useState('General Healthcare');
  const [kbSummary, setKbSummary] = useState('');
  const [kbContent, setKbContent] = useState('');
  const [kbWarningSigns, setKbWarningSigns] = useState('');
  const [kbSource, setKbSource] = useState('World Health Organization (WHO)');
  const [kbKeywords, setKbKeywords] = useState('');

  // Tip form
  const [tipTitle, setTipTitle] = useState('');
  const [tipCategory, setTipCategory] = useState('Hydration');
  const [tipText, setTipText] = useState('');
  const [tipBenefit, setTipBenefit] = useState('');
  const [tipFrequency, setTipFrequency] = useState('Daily');

  const [actionMsg, setActionMsg] = useState<string | null>(null);

  const loadStatus = useCallback(async () => {
    try {
      const s = await adminApi.status();
      setStatus(s);
    } catch {
      // ignore
    }
  }, []);

  const loadOverview = useCallback(async () => {
    if (!adminToken) return;
    try {
      const ov = await adminApi.overview(adminToken);
      setOverview(ov);
    } catch {
      onAdminLogout();
    }
  }, [adminToken, onAdminLogout]);

  useEffect(() => {
    void loadStatus();
  }, [loadStatus]);

  useEffect(() => {
    void loadOverview();
  }, [loadOverview]);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setLoading(true);
    try {
      const res = status?.canClaim
        ? await adminApi.claim(passcode)
        : await adminApi.login(passcode);
      setPasscode('');
      onAdminLogin(res.token);
      await loadStatus();
    } catch (err: unknown) {
      setAuthError(err instanceof Error ? err.message : 'Admin authentication failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleAddKnowledge = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminToken) return;
    setActionMsg(null);
    try {
      await adminApi.addKnowledge(adminToken, {
        title: kbTitle,
        category: kbCategory,
        summary: kbSummary,
        content: kbContent,
        warningSigns: kbWarningSigns,
        source: kbSource,
        keywords: kbKeywords,
      });
      setKbTitle('');
      setKbSummary('');
      setKbContent('');
      setKbWarningSigns('');
      setKbKeywords('');
      await Promise.all([onRefreshContent(), loadOverview()]);
      setActionMsg('Medical knowledge entry published and indexed for AI retrieval.');
    } catch (err: unknown) {
      setActionMsg(err instanceof Error ? err.message : 'Failed to publish article.');
    }
  };

  const handleDeleteKnowledge = async (id: number) => {
    if (!adminToken) return;
    await adminApi.deleteKnowledge(adminToken, id);
    await Promise.all([onRefreshContent(), loadOverview()]);
  };

  const handleAddTip = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminToken) return;
    setActionMsg(null);
    try {
      await adminApi.addTip(adminToken, {
        title: tipTitle,
        category: tipCategory,
        tipText,
        benefit: tipBenefit,
        frequency: tipFrequency,
      });
      setTipTitle('');
      setTipText('');
      setTipBenefit('');
      await Promise.all([onRefreshContent(), loadOverview()]);
      setActionMsg('Health tip published.');
    } catch (err: unknown) {
      setActionMsg(err instanceof Error ? err.message : 'Failed to publish health tip.');
    }
  };

  const handleDeleteTip = async (id: number) => {
    if (!adminToken) return;
    await adminApi.deleteTip(adminToken, id);
    await Promise.all([onRefreshContent(), loadOverview()]);
  };

  if (!adminToken) {
    return (
      <div className="max-w-lg mx-auto bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-5">
        <div className="flex items-center gap-3">
          <span className="h-10 w-10 rounded-lg bg-slate-900 text-white flex items-center justify-center shrink-0">
            <ShieldCheck className="h-5 w-5" />
          </span>
          <div>
            <h2 className="font-display text-lg font-semibold text-slate-900">
              {status?.canClaim ? 'First-Run Admin Setup' : 'Admin Management Sign In'}
            </h2>
            <p className="text-xs text-slate-500">
              {status?.canClaim
                ? 'Set an administrator passcode to unlock content management.'
                : 'Enter your administrator passcode to manage medical content.'}
            </p>
          </div>
        </div>

        {authError && (
          <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800">
            {authError}
          </div>
        )}

        <form onSubmit={handleAuthSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              {status?.canClaim ? 'Create Admin Passcode (min 6 chars)' : 'Admin Passcode'}
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={passcode}
              onChange={(e) => setPasscode(e.target.value)}
              placeholder="Enter passcode"
              className="w-full px-3.5 py-2 rounded-lg border border-slate-200 bg-slate-50 text-sm focus:outline-none focus:bg-white focus:border-teal-600"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-slate-900 text-white text-sm font-medium hover:bg-slate-800 disabled:opacity-50 transition-colors"
          >
            <KeyRound className="h-4 w-4" />
            <span>
              {loading
                ? 'Verifying...'
                : status?.canClaim
                  ? 'Claim Admin Access'
                  : 'Sign In as Admin'}
            </span>
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-lg font-semibold text-slate-900">
            Admin Management Console
          </h2>
          <p className="text-sm text-slate-500 mt-0.5">
            Manage verified medical knowledge articles, preventive health tips, and platform usage
          </p>
        </div>
        <button
          type="button"
          onClick={onAdminLogout}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap self-start sm:self-auto"
        >
          <LogOut className="h-3.5 w-3.5" />
          <span>Lock Admin Console</span>
        </button>
      </div>

      {actionMsg && (
        <div className="px-4 py-3 rounded-lg bg-teal-50 border border-teal-200 text-xs font-medium text-teal-900">
          {actionMsg}
        </div>
      )}

      {overview && (
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
          {[
            { label: 'Registered Users', val: overview.stats.users },
            { label: 'Knowledge Articles', val: overview.stats.knowledgeArticles },
            { label: 'Health Tips', val: overview.stats.healthTips },
            { label: 'Tracked Habits', val: overview.stats.habits },
            { label: 'Active Reminders', val: overview.stats.reminders },
          ].map((stat) => (
            <div key={stat.label} className="bg-white border border-slate-200 rounded-xl p-4">
              <p className="text-xs text-slate-500">{stat.label}</p>
              <p className="font-mono text-2xl font-semibold text-slate-900 tabular-nums mt-1">
                {stat.val}
              </p>
            </div>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Publish Medical Knowledge Article */}
        <form
          onSubmit={handleAddKnowledge}
          className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-6 space-y-4"
        >
          <h3 className="font-display text-base font-semibold text-slate-900">
            Add Medical Knowledge Entry
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-600 mb-1">Article Title</label>
              <input
                type="text"
                required
                value={kbTitle}
                onChange={(e) => setKbTitle(e.target.value)}
                placeholder="e.g., Managing Seasonal Allergies"
                className="w-full px-3.5 py-2 rounded-lg border border-slate-200 bg-slate-50 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Category</label>
              <select
                value={kbCategory}
                onChange={(e) => setKbCategory(e.target.value)}
                className="w-full px-3.5 py-2 rounded-lg border border-slate-200 bg-slate-50 text-sm"
              >
                {KB_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Trusted Source</label>
              <input
                type="text"
                required
                value={kbSource}
                onChange={(e) => setKbSource(e.target.value)}
                className="w-full px-3.5 py-2 rounded-lg border border-slate-200 bg-slate-50 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-600 mb-1">Summary</label>
              <input
                type="text"
                required
                value={kbSummary}
                onChange={(e) => setKbSummary(e.target.value)}
                placeholder="Concise one-line clinical summary"
                className="w-full px-3.5 py-2 rounded-lg border border-slate-200 bg-slate-50 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Educational Guidance
              </label>
              <textarea
                required
                rows={3}
                value={kbContent}
                onChange={(e) => setKbContent(e.target.value)}
                placeholder="Detailed preventive and general care guidance..."
                className="w-full px-3.5 py-2 rounded-lg border border-slate-200 bg-slate-50 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Warning Signs (When to see a doctor)
              </label>
              <input
                type="text"
                value={kbWarningSigns}
                onChange={(e) => setKbWarningSigns(e.target.value)}
                placeholder="Red-flag symptoms requiring professional evaluation"
                className="w-full px-3.5 py-2 rounded-lg border border-slate-200 bg-slate-50 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Retrieval Keywords (comma-separated)
              </label>
              <input
                type="text"
                value={kbKeywords}
                onChange={(e) => setKbKeywords(e.target.value)}
                placeholder="allergy, pollen, sneezing, antihistamine"
                className="w-full px-3.5 py-2 rounded-lg border border-slate-200 bg-slate-50 text-sm"
              />
            </div>
          </div>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-teal-600 text-white text-sm font-medium hover:bg-teal-700"
          >
            <Plus className="h-4 w-4" />
            <span>Publish Knowledge Article</span>
          </button>
        </form>

        {/* Publish Health Tip + Recent Users */}
        <div className="lg:col-span-6 space-y-6">
          <form
            onSubmit={handleAddTip}
            className="bg-white border border-slate-200 rounded-xl p-6 space-y-4"
          >
            <h3 className="font-display text-base font-semibold text-slate-900">
              Publish Preventive Health Tip
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Tip Title</label>
                <input
                  type="text"
                  required
                  value={tipTitle}
                  onChange={(e) => setTipTitle(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-lg border border-slate-200 bg-slate-50 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Category</label>
                <input
                  type="text"
                  required
                  value={tipCategory}
                  onChange={(e) => setTipCategory(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-lg border border-slate-200 bg-slate-50 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-slate-600 mb-1">Tip Guidance</label>
                <textarea
                  required
                  rows={2}
                  value={tipText}
                  onChange={(e) => setTipText(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-lg border border-slate-200 bg-slate-50 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Benefit</label>
                <input
                  type="text"
                  value={tipBenefit}
                  onChange={(e) => setTipBenefit(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-lg border border-slate-200 bg-slate-50 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Frequency</label>
                <input
                  type="text"
                  value={tipFrequency}
                  onChange={(e) => setTipFrequency(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-lg border border-slate-200 bg-slate-50 text-sm"
                />
              </div>
            </div>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-teal-600 text-white text-sm font-medium hover:bg-teal-700"
            >
              <Plus className="h-4 w-4" />
              <span>Publish Health Tip</span>
            </button>
          </form>

          {overview && (
            <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-3">
              <h3 className="font-display text-base font-semibold text-slate-900">
                Registered Users
              </h3>
              {overview.recentUsers.length === 0 ? (
                <p className="text-xs text-slate-500">No registered user accounts yet.</p>
              ) : (
                <div className="divide-y divide-slate-100 border border-slate-200 rounded-lg overflow-hidden">
                  {overview.recentUsers.map((u) => (
                    <div
                      key={u.id}
                      className="px-4 py-2.5 flex items-center justify-between text-xs bg-white"
                    >
                      <div className="min-w-0">
                        <p className="font-medium text-slate-900 truncate">{u.name}</p>
                        <p className="text-slate-500 truncate">{u.email}</p>
                      </div>
                      <span className="font-mono text-slate-500 tabular-nums shrink-0 ml-2">
                        {u.createdAt.slice(0, 10)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Content Directory for Deletion / Audit */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-3">
          <h3 className="font-display text-base font-semibold text-slate-900">
            Medical Knowledge Entries ({articles.length})
          </h3>
          <div className="divide-y divide-slate-100 border border-slate-200 rounded-lg max-h-80 overflow-y-auto">
            {articles.map((a) => (
              <div
                key={a.id}
                className="px-4 py-3 flex items-center justify-between gap-3 text-xs bg-white"
              >
                <div className="min-w-0">
                  <p className="font-medium text-slate-900 truncate">{a.title}</p>
                  <p className="text-slate-500 truncate">
                    {a.category} · {a.source}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => void handleDeleteKnowledge(a.id)}
                  aria-label={`Delete ${a.title}`}
                  className="p-1.5 rounded-md text-slate-500 hover:text-red-700 hover:bg-red-50 shrink-0"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-3">
          <h3 className="font-display text-base font-semibold text-slate-900">
            Published Health Tips ({tips.length})
          </h3>
          <div className="divide-y divide-slate-100 border border-slate-200 rounded-lg max-h-80 overflow-y-auto">
            {tips.map((t) => (
              <div
                key={t.id}
                className="px-4 py-3 flex items-center justify-between gap-3 text-xs bg-white"
              >
                <div className="min-w-0">
                  <p className="font-medium text-slate-900 truncate">{t.title}</p>
                  <p className="text-slate-500 truncate">
                    {t.category} · {t.frequency}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => void handleDeleteTip(t.id)}
                  aria-label={`Delete ${t.title}`}
                  className="p-1.5 rounded-md text-slate-500 hover:text-red-700 hover:bg-red-50 shrink-0"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
