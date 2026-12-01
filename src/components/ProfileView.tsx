import { CheckCircle2, LogOut, UserCheck, UserPlus } from 'lucide-react';
import { useEffect, useState } from 'react';
import { authApi } from '../api';
import type { UserProfile } from '../types';

interface ProfileViewProps {
  user: UserProfile | null;
  token: string | null;
  onAuthSuccess: (token: string, user: UserProfile) => void;
  onProfileUpdated: (user: UserProfile) => void;
  onLogout: () => void;
}

export function ProfileView({
  user,
  token,
  onAuthSuccess,
  onProfileUpdated,
  onLogout,
}: ProfileViewProps) {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [bloodGroup, setBloodGroup] = useState('');
  const [allergies, setAllergies] = useState('');
  const [healthGoal, setHealthGoal] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      setName(user.name);
      setAge(user.age ? String(user.age) : '');
      setBloodGroup(user.bloodGroup || '');
      setAllergies(user.allergies || '');
      setHealthGoal(user.healthGoal || '');
    }
  }, [user]);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      if (mode === 'login') {
        const res = await authApi.login(email, password);
        onAuthSuccess(res.token, res.user);
      } else {
        const res = await authApi.register({
          name,
          email,
          password,
          age: age ? Number(age) : null,
          bloodGroup,
          allergies,
          healthGoal,
        });
        onAuthSuccess(res.token, res.user);
      }
      setPassword('');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setError(null);
    setSavedMsg(null);
    setLoading(true);
    try {
      const res = await authApi.updateProfile(token, {
        name,
        age: age ? Number(age) : null,
        bloodGroup,
        allergies,
        healthGoal,
      });
      onProfileUpdated(res.user);
      setSavedMsg('Profile preferences updated.');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Could not update profile.');
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return (
      <div className="max-w-xl mx-auto bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6">
        <div className="flex items-center justify-between gap-4 border-b border-slate-200 pb-4">
          <div>
            <h2 className="font-display text-lg font-semibold text-slate-900">
              {mode === 'login' ? 'Sign In to Your Health Account' : 'Create a Personal Health Account'}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Save habits, medication schedules, and consultation threads securely
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setError(null);
            }}
            className={`flex-1 py-2 px-3 rounded-md text-xs font-medium transition-colors ${
              mode === 'login' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('register');
              setError(null);
            }}
            className={`flex-1 py-2 px-3 rounded-md text-xs font-medium transition-colors ${
              mode === 'register' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
            }`}
          >
            Register Account
          </button>
        </div>

        {error && (
          <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800">
            {error}
          </div>
        )}

        <form onSubmit={handleAuthSubmit} className="space-y-4">
          {mode === 'register' && (
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Full Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Thanuja V"
                className="w-full px-3.5 py-2 rounded-lg border border-slate-200 bg-slate-50 text-sm focus:outline-none focus:bg-white focus:border-teal-600"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Email Address</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              className="w-full px-3.5 py-2 rounded-lg border border-slate-200 bg-slate-50 text-sm focus:outline-none focus:bg-white focus:border-teal-600"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Password</label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 6 characters"
              className="w-full px-3.5 py-2 rounded-lg border border-slate-200 bg-slate-50 text-sm focus:outline-none focus:bg-white focus:border-teal-600"
            />
          </div>

          {mode === 'register' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-100">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Age (optional)
                </label>
                <input
                  type="number"
                  min={1}
                  max={120}
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                  placeholder="24"
                  className="w-full px-3.5 py-2 rounded-lg border border-slate-200 bg-slate-50 font-mono text-sm tabular-nums focus:outline-none focus:bg-white focus:border-teal-600"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Blood Group (optional)
                </label>
                <input
                  type="text"
                  value={bloodGroup}
                  onChange={(e) => setBloodGroup(e.target.value)}
                  placeholder="O+"
                  maxLength={10}
                  className="w-full px-3.5 py-2 rounded-lg border border-slate-200 bg-slate-50 text-sm focus:outline-none focus:bg-white focus:border-teal-600"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Primary Wellness Goal (optional)
                </label>
                <input
                  type="text"
                  value={healthGoal}
                  onChange={(e) => setHealthGoal(e.target.value)}
                  placeholder="e.g., Improve sleep consistency and daily hydration"
                  maxLength={160}
                  className="w-full px-3.5 py-2 rounded-lg border border-slate-200 bg-slate-50 text-sm focus:outline-none focus:bg-white focus:border-teal-600"
                />
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-teal-600 text-white text-sm font-medium hover:bg-teal-700 disabled:opacity-50 transition-colors"
          >
            {mode === 'login' ? (
              <>
                <UserCheck className="h-4 w-4" />
                <span>{loading ? 'Signing in...' : 'Sign In'}</span>
              </>
            ) : (
              <>
                <UserPlus className="h-4 w-4" />
                <span>{loading ? 'Creating account...' : 'Create Account'}</span>
              </>
            )}
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-200">
        <div>
          <h2 className="font-display text-lg font-semibold text-slate-900">{user.name}</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            {user.email} · Member since {user.createdAt.slice(0, 10)}
          </p>
        </div>
        <button
          type="button"
          onClick={onLogout}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap self-start sm:self-auto"
        >
          <LogOut className="h-3.5 w-3.5" />
          <span>Sign Out</span>
        </button>
      </div>

      {error && (
        <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800">
          {error}
        </div>
      )}
      {savedMsg && (
        <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{savedMsg}</span>
        </div>
      )}

      <form onSubmit={handleProfileSave} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Full Name</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-2 rounded-lg border border-slate-200 bg-slate-50 text-sm focus:outline-none focus:bg-white focus:border-teal-600"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Age</label>
            <input
              type="number"
              min={1}
              max={120}
              value={age}
              onChange={(e) => setAge(e.target.value)}
              className="w-full px-3.5 py-2 rounded-lg border border-slate-200 bg-slate-50 font-mono text-sm tabular-nums focus:outline-none focus:bg-white focus:border-teal-600"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Blood Group</label>
            <input
              type="text"
              value={bloodGroup}
              onChange={(e) => setBloodGroup(e.target.value)}
              placeholder="e.g., B+"
              className="w-full px-3.5 py-2 rounded-lg border border-slate-200 bg-slate-50 text-sm focus:outline-none focus:bg-white focus:border-teal-600"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Known Allergies
            </label>
            <input
              type="text"
              value={allergies}
              onChange={(e) => setAllergies(e.target.value)}
              placeholder="e.g., Penicillin, peanuts, none"
              className="w-full px-3.5 py-2 rounded-lg border border-slate-200 bg-slate-50 text-sm focus:outline-none focus:bg-white focus:border-teal-600"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Personal Wellness Goal
            </label>
            <input
              type="text"
              value={healthGoal}
              onChange={(e) => setHealthGoal(e.target.value)}
              placeholder="e.g., Walk 30 minutes daily and maintain steady hydration"
              className="w-full px-3.5 py-2 rounded-lg border border-slate-200 bg-slate-50 text-sm focus:outline-none focus:bg-white focus:border-teal-600"
            />
          </div>
        </div>

        <div className="pt-2 flex justify-end">
          <button
            type="submit"
            disabled={loading}
            className="px-5 py-2.5 rounded-lg bg-teal-600 text-white text-sm font-medium hover:bg-teal-700 disabled:opacity-50 transition-colors"
          >
            {loading ? 'Saving...' : 'Save Profile'}
          </button>
        </div>
      </form>
    </div>
  );
}
