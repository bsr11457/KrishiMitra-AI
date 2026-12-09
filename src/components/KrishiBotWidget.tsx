import React, { useEffect, useRef, useState } from 'react';
import { MessageSquareText, Mic, MicOff, Send, Trash2, X } from 'lucide-react';
import { useApp } from '../context/AppContext.tsx';
import { api } from '../services/api.ts';
import type { ChatMessageItem } from '../types/index.ts';
import { LANGUAGE_OPTIONS } from '../utils/i18n.ts';

interface BrowserSpeechRecognition {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

export function KrishiBotWidget() {
  const { user, language, t, krishiBotOpen, setKrishiBotOpen } = useApp();
  const [messages, setMessages] = useState<ChatMessageItem[]>([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [listening, setListening] = useState(false);

  const listEndRef = useRef<HTMLDivElement | null>(null);
  const recognitionRef = useRef<BrowserSpeechRecognition | null>(null);

  useEffect(() => {
    if (!krishiBotOpen) return;
    if (user) {
      void api
        .getChatHistory()
        .then((res) => setMessages(res.messages))
        .catch(() => {});
    }
  }, [krishiBotOpen, user]);

  useEffect(() => {
    listEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, krishiBotOpen]);

  const speechAvailable =
    typeof window !== 'undefined' &&
    Boolean(
      (window as unknown as { SpeechRecognition?: unknown; webkitSpeechRecognition?: unknown })
        .SpeechRecognition ||
        (window as unknown as { webkitSpeechRecognition?: unknown }).webkitSpeechRecognition
    );

  const toggleVoiceInput = () => {
    if (listening && recognitionRef.current) {
      recognitionRef.current.stop();
      setListening(false);
      return;
    }

    const SpeechCtor =
      (
        window as unknown as {
          SpeechRecognition?: new () => BrowserSpeechRecognition;
          webkitSpeechRecognition?: new () => BrowserSpeechRecognition;
        }
      ).SpeechRecognition ||
      (
        window as unknown as {
          webkitSpeechRecognition?: new () => BrowserSpeechRecognition;
        }
      ).webkitSpeechRecognition;

    if (!SpeechCtor) {
      setError('Voice input is not supported in this browser. Please type your question.');
      return;
    }

    setError(null);
    const rec = new SpeechCtor();
    const locale = LANGUAGE_OPTIONS.find((l) => l.code === language)?.speechLocale || 'en-IN';
    rec.lang = locale;
    rec.interimResults = false;
    rec.maxAlternatives = 1;

    rec.onresult = (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript || '';
      if (transcript) {
        setInput((prev) => (prev ? `${prev} ${transcript}` : transcript));
      }
    };
    rec.onerror = () => {
      setListening(false);
      setError('Could not capture voice audio. Check microphone permission or type below.');
    };
    rec.onend = () => {
      setListening(false);
    };

    recognitionRef.current = rec;
    setListening(true);
    rec.start();
  };

  const sendMessage = async (textOverride?: string) => {
    const trimmed = (textOverride ?? input).trim();
    if (!trimmed || sending) return;

    setError(null);
    setSending(true);
    const optimisticUser: ChatMessageItem = {
      id: `local-${Date.now()}`,
      role: 'user',
      content: trimmed,
      language,
      createdAt: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, optimisticUser]);
    if (!textOverride) setInput('');

    try {
      const res = await api.sendChat({
        message: trimmed,
        language,
        guestHistory: user ? undefined : messages.slice(-8),
      });
      setMessages((prev) => [
        ...prev.filter((m) => m.id !== optimisticUser.id),
        res.userMessage,
        res.assistantMessage,
      ]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to reach KrishiBot right now.');
    } finally {
      setSending(false);
    }
  };

  const handleClear = async () => {
    setError(null);
    if (user) {
      await api.clearChatHistory().catch(() => {});
    }
    setMessages([]);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendMessage();
  };

  return (
    <>
      {!krishiBotOpen && (
        <button
          type="button"
          onClick={() => setKrishiBotOpen(true)}
          aria-label={`Open ${t.bot.name}`}
          className="fixed bottom-20 right-4 z-40 flex h-12 items-center gap-2.5 rounded-2xl bg-[#166534] px-4 text-sm font-semibold text-white shadow-lg transition-transform hover:scale-[1.02] active:scale-[0.98] lg:bottom-6 lg:right-6"
        >
          <MessageSquareText className="h-5 w-5 shrink-0" />
          <span className="whitespace-nowrap">{t.bot.name}</span>
        </button>
      )}

      {krishiBotOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-end bg-black/30 backdrop-blur-[1px] sm:p-5"
          role="dialog"
          aria-label={t.bot.name}
        >
          <div className="flex h-[82vh] w-full flex-col overflow-hidden rounded-t-3xl border border-[#DCE4D5] bg-white shadow-2xl sm:h-[600px] sm:max-w-[430px] sm:rounded-2xl">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[#E2E8DC] bg-[#166534] px-4 py-3.5 text-white">
              <div className="min-w-0">
                <h2 className="font-display text-base font-bold">{t.bot.name}</h2>
                <p className="truncate text-xs text-white/80">{t.bot.subtitle}</p>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                {messages.length > 0 && (
                  <button
                    type="button"
                    onClick={() => void handleClear()}
                    title={t.bot.clear}
                    aria-label={t.bot.clear}
                    className="flex h-10 w-10 items-center justify-center rounded-xl text-white/85 hover:bg-white/10"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setKrishiBotOpen(false)}
                  aria-label="Close KrishiBot"
                  className="flex h-10 w-10 items-center justify-center rounded-xl text-white/90 hover:bg-white/10"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 space-y-3 overflow-y-auto bg-[#F8FAF5] p-4">
              <div className="rounded-2xl border border-[#E2E8DC] bg-white p-3.5 text-sm leading-relaxed text-[#142419]">
                {t.bot.greeting}
              </div>

              {messages.length === 0 && (
                <div className="space-y-2 pt-1">
                  {[t.bot.starter1, t.bot.starter2, t.bot.starter3].map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => void sendMessage(q)}
                      className="block w-full rounded-xl border border-[#DCE4D5] bg-white px-3.5 py-2.5 text-left text-xs font-medium text-[#166534] transition-colors hover:bg-[#F1F5EC]"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              )}

              {messages.map((m) => (
                <div
                  key={m.id}
                  className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-wrap ${
                      m.role === 'user'
                        ? 'bg-[#166534] text-white'
                        : 'border border-[#E2E8DC] bg-white text-[#142419]'
                    }`}
                  >
                    {m.content}
                  </div>
                </div>
              ))}

              {sending && (
                <div className="flex justify-start">
                  <div className="rounded-2xl border border-[#E2E8DC] bg-white px-4 py-2.5 text-xs text-[#4A5D50]">
                    {t.common.loading}
                  </div>
                </div>
              )}

              {error && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                  {error}
                </div>
              )}
              <div ref={listEndRef} />
            </div>

            {/* Input */}
            <form
              onSubmit={handleSubmit}
              className="flex items-center gap-2 border-t border-[#E2E8DC] bg-white p-3"
            >
              {speechAvailable && (
                <button
                  type="button"
                  onClick={toggleVoiceInput}
                  title={listening ? t.bot.micStop : t.bot.micStart}
                  aria-label={listening ? t.bot.micStop : t.bot.micStart}
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border transition-colors ${
                    listening
                      ? 'border-red-500 bg-red-50 text-red-600'
                      : 'border-[#DCE4D5] bg-[#F8FAF5] text-[#166534] hover:bg-[#EEF3E8]'
                  }`}
                >
                  {listening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                </button>
              )}

              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={t.bot.placeholder}
                className="h-11 min-w-0 flex-1 rounded-xl border border-[#DCE4D5] bg-[#F8FAF5] px-3.5 text-sm text-[#142419] placeholder:text-[#6B7E70] focus:border-[#166534] focus:bg-white focus:outline-none"
              />

              <button
                type="submit"
                disabled={!input.trim() || sending}
                aria-label={t.bot.send}
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#166534] text-white transition-colors hover:bg-[#14532D] disabled:opacity-40"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
