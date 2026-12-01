import {
  BookOpen,
  BotMessageSquare,
  Loader2,
  Send,
  Trash2,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { ChatMessage } from '../types';

interface ChatbotViewProps {
  messages: ChatMessage[];
  loading: boolean;
  error: string | null;
  pendingPrompt: string | null;
  onConsumePendingPrompt: () => void;
  onSendMessage: (text: string) => Promise<void>;
  onClearHistory: () => void;
}

const STARTER_PROMPTS = [
  'Safe hydration steps for mild fever',
  'What causes high blood pressure?',
  'Explain common CBC blood test results',
  'How to stay consistent with medications',
];

export function ChatbotView({
  messages,
  loading,
  error,
  pendingPrompt,
  onConsumePendingPrompt,
  onSendMessage,
  onClearHistory,
}: ChatbotViewProps) {
  const [input, setInput] = useState('');
  const bottomRef = useRef<HTMLDivElement>(null);
  const lastDispatchedPromptRef = useRef<string | null>(null);

  useEffect(() => {
    if (pendingPrompt && pendingPrompt !== lastDispatchedPromptRef.current) {
      lastDispatchedPromptRef.current = pendingPrompt;
      onConsumePendingPrompt();
      if (!loading) {
        void onSendMessage(pendingPrompt);
      } else {
        setInput(pendingPrompt);
      }
    }
  }, [pendingPrompt, loading, onConsumePendingPrompt, onSendMessage]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || loading) return;
    setInput('');
    await onSendMessage(trimmed);
  };

  const renderInlineBold = (lineText: string) => {
    const parts = lineText.split(/(\*\*[^*]+\*\*)/g);
    return parts.map((part, i) => {
      if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
        return (
          <strong key={i} className="font-semibold text-slate-900">
            {part.slice(2, -2)}
          </strong>
        );
      }
      return <span key={i}>{part}</span>;
    });
  };

  const renderMessageParagraphs = (text?: string | null) => {
    const safeText = typeof text === 'string' ? text : '';
    return safeText.split('\n').map((line, idx) => {
      const trimmed = line.trim();
      if (!trimmed) return <div key={idx} className="h-2" />;
      if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
        return (
          <div key={idx} className="flex items-start gap-2 pl-1">
            <span className="mt-2 h-1.5 w-1.5 rounded-full bg-teal-600 shrink-0" />
            <span>{renderInlineBold(trimmed.slice(2))}</span>
          </div>
        );
      }
      return (
        <p key={idx} className="leading-relaxed">
          {renderInlineBold(trimmed)}
        </p>
      );
    });
  };

  return (
    <div className="max-w-3xl mx-auto space-y-4">
      <div className="bg-white border border-slate-200 rounded-xl flex flex-col h-[calc(100vh-12rem)] min-h-[520px]">
        {/* Header */}
        <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="h-8 w-8 rounded-lg bg-teal-50 text-teal-700 flex items-center justify-center shrink-0">
              <BotMessageSquare className="h-4.5 w-4.5" />
            </span>
            <div className="min-w-0">
              <h1 className="font-display text-sm font-semibold text-slate-900">
                AI Medical Assistant
              </h1>
              <p className="text-xs text-slate-500 truncate">
                Educational guidance only — consult a physician for medical diagnosis.
              </p>
            </div>
          </div>

          {messages.length > 0 && (
            <button
              type="button"
              onClick={onClearHistory}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Clear</span>
            </button>
          )}
        </div>

        {/* Message List */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center max-w-md mx-auto space-y-5">
              <div className="space-y-2">
                <h2 className="font-display text-lg font-semibold text-slate-900">
                  How can I help with your health today?
                </h2>
                <p className="text-sm text-slate-500">
                  Ask about symptoms, preventive care, sleep, or medication habits.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 w-full">
                {STARTER_PROMPTS.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => {
                      if (!loading) void onSendMessage(q);
                    }}
                    disabled={loading}
                    className="text-left px-3.5 py-2.5 rounded-lg border border-slate-200 bg-slate-50/70 hover:bg-teal-50 hover:border-teal-200 text-xs font-medium text-slate-700 hover:text-teal-900 transition-colors disabled:opacity-50"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${
                  msg.role === 'user' ? 'items-end' : 'items-start'
                }`}
              >
                <div
                  className={`max-w-[90%] sm:max-w-[82%] rounded-xl px-4 py-3 text-sm ${
                    msg.role === 'user'
                      ? 'bg-teal-600 text-white'
                      : 'bg-slate-50 border border-slate-200 text-slate-800'
                  }`}
                >
                  <div className="space-y-1.5">
                    {msg.content ? (
                      renderMessageParagraphs(msg.content)
                    ) : (
                      <span className="inline-flex items-center gap-2 text-slate-500">
                        <Loader2 className="h-3.5 w-3.5 animate-spin text-teal-600" />
                        <span>Thinking...</span>
                      </span>
                    )}
                  </div>

                  {msg.role === 'assistant' && msg.sources && msg.sources.length > 0 && (
                    <div className="mt-3 pt-2 border-t border-slate-200/80 text-xs text-slate-500 flex flex-wrap items-center gap-x-2 gap-y-1">
                      <span className="inline-flex items-center gap-1">
                        <BookOpen className="h-3 w-3" />
                        <span>Sources:</span>
                      </span>
                      {msg.sources.map((src, i) => (
                        <span key={src.id} className="inline-flex items-center gap-1">
                          {i > 0 && <span aria-hidden="true">·</span>}
                          <span className="font-medium text-teal-700">{src.title}</span>
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))
          )}

          {error && (
            <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800">
              {error}
            </div>
          )}

          <div ref={bottomRef} />
        </div>

        {/* Input */}
        <form
          onSubmit={handleSubmit}
          className="p-3.5 border-t border-slate-200 bg-white rounded-b-xl flex items-center gap-2.5 shrink-0"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type your health question..."
            maxLength={2000}
            className="flex-1 px-4 py-2.5 rounded-lg border border-slate-200 bg-slate-50 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-teal-600 text-white text-sm font-medium hover:bg-teal-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0"
          >
            <Send className="h-4 w-4" />
            <span>Send</span>
          </button>
        </form>
      </div>
    </div>
  );
}
