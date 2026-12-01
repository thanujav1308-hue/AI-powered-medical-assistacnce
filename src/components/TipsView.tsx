import { BotMessageSquare, Sparkles } from 'lucide-react';
import { useState } from 'react';
import type { HealthTip } from '../types';

interface TipsViewProps {
  tips: HealthTip[];
  loading: boolean;
  onAskAboutTip: (tip: HealthTip) => void;
}

export function TipsView({ tips, loading, onAskAboutTip }: TipsViewProps) {
  const [selectedCategory, setSelectedCategory] = useState('All');

  const categories = ['All', ...Array.from(new Set(tips.map((t) => t.category)))];
  const filtered =
    selectedCategory === 'All' ? tips : tips.filter((t) => t.category === selectedCategory);

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-lg font-semibold text-slate-900">
              Preventive Health &amp; Wellness Tips
            </h2>
            <p className="text-sm text-slate-500 mt-0.5">
              Practical, evidence-informed daily practices for hydration, sleep, nutrition, and stress recovery
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                selectedCategory === cat
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div key={n} className="h-44 bg-white border border-slate-200 rounded-xl animate-pulse" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-sm text-slate-500">
          No health tips available in this category.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((tip) => (
            <div
              key={tip.id}
              className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between gap-4"
            >
              <div className="space-y-2.5">
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <Sparkles className="h-3.5 w-3.5 text-teal-600 shrink-0" />
                  <span className="font-medium text-teal-700">{tip.category}</span>
                  <span aria-hidden="true">·</span>
                  <span>{tip.frequency}</span>
                </div>
                <h3 className="font-display text-base font-semibold text-slate-900">
                  {tip.title}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">{tip.tipText}</p>
                {tip.benefit && (
                  <p className="text-xs text-slate-500 pt-1">
                    Benefit: <span className="text-slate-700">{tip.benefit}</span>
                  </p>
                )}
              </div>

              <div className="pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => onAskAboutTip(tip)}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-teal-700 hover:underline"
                >
                  <BotMessageSquare className="h-3.5 w-3.5" />
                  <span>Ask Assistant for guidance</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
