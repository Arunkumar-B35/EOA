import { useEffect, useState, useRef } from 'react';
import { Sparkles, Send, Trash2, BookOpen, AlertCircle, Bot, User } from 'lucide-react';
import { aiApi } from '../../services/api';
import { useToast } from '../../context/ToastContext';

const SUGGESTED_QUESTIONS = [
  'What documents should I submit when joining?',
  'What are the company working hours?',
  'How do I apply for leave?',
  'How can I request a laptop?',
  'How do I access my official email?',
  'What is the work-from-home policy?',
  'How can I contact HR?',
  'What is the probation period?',
];

export function AiChatbotPage() {
  const toast = useToast();
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [sending, setSending] = useState(false);
  const [errorBanner, setErrorBanner] = useState('');
  const endRef = useRef(null);

  useEffect(() => {
    aiApi
      .history()
      .then((res) => setMessages(res.data?.messages || []))
      .catch(() => {})
      .finally(() => setLoadingHistory(false));
  }, []);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, sending]);

  const sendQuestion = async (questionText) => {
    const trimmed = questionText.trim();
    if (!trimmed || sending) return;

    setErrorBanner('');
    setInput('');
    const optimisticUserMsg = {
      _id: `temp-${Date.now()}`,
      role: 'user',
      content: trimmed,
      citations: [],
      createdAt: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, optimisticUserMsg]);
    setSending(true);

    try {
      const res = await aiApi.ask(trimmed);
      setMessages(res.data?.messages || []);
    } catch (err) {
      setErrorBanner(err.message);
      toast.error(err.message);
    } finally {
      setSending(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendQuestion(input);
  };

  const handleClear = async () => {
    try {
      await aiApi.clearHistory();
      setMessages([]);
      setErrorBanner('');
      toast.success('Conversation cleared');
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-8.5rem)] min-h-[540px] rounded-2xl border border-slate-200/80 bg-white shadow-xs overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4 bg-white">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-base font-bold text-slate-900">Onboarding AI Chatbot</h1>
            <p className="text-xs text-slate-500">
              Ask any question about onboarding, leave policies, IT setup, working hours, or HR support.
            </p>
          </div>
        </div>
        {messages.length > 0 && (
          <button
            onClick={handleClear}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-rose-50 hover:text-rose-600 hover:border-rose-200"
          >
            <Trash2 className="h-3.5 w-3.5" /> Clear Chat
          </button>
        )}
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-6 space-y-5 bg-slate-50/50">
        {loadingHistory ? (
          <p className="text-center text-sm text-slate-400 py-8">Loading conversation...</p>
        ) : messages.length === 0 ? (
          <div className="max-w-2xl mx-auto py-8 text-center space-y-5">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
              <Bot className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-slate-900">Ask about company policies</h2>
              <p className="mt-1 text-sm text-slate-500">
                Try one of the common onboarding questions below or ask anything about our handbooks.
              </p>
            </div>
            <div className="flex flex-wrap justify-center gap-2">
              {SUGGESTED_QUESTIONS.map((q) => (
                <button
                  key={q}
                  onClick={() => sendQuestion(q)}
                  className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:border-indigo-300 hover:bg-indigo-50/60 hover:text-indigo-700 transition-colors text-left"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((msg, idx) => {
            const isUser = msg.role === 'user';
            return (
              <div
                key={msg._id || idx}
                className={`flex gap-3 ${isUser ? 'justify-end' : 'justify-start'}`}
              >
                {!isUser && (
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white mt-1">
                    <Bot className="h-4 w-4" />
                  </div>
                )}
                <div
                  className={`max-w-2xl rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                    isUser
                      ? 'bg-indigo-600 text-white'
                      : 'border border-slate-200/80 bg-white text-slate-800 shadow-2xs'
                  }`}
                >
                  <p className="whitespace-pre-wrap">{msg.content}</p>

                  {!isUser && Array.isArray(msg.citations) && msg.citations.length > 0 && (
                    <div className="mt-3 border-t border-slate-100 pt-3 space-y-2">
                      <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                        <BookOpen className="h-3.5 w-3.5 text-indigo-600" /> Source References
                      </p>
                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                        {msg.citations.map((cit, cIdx) => (
                          <div
                            key={cIdx}
                            className="rounded-xl border border-slate-200/80 bg-slate-50 p-2.5 text-xs"
                          >
                            <div className="flex items-center justify-between gap-2 font-semibold text-slate-800">
                              <span className="truncate">
                                {cit.category || cit.documentTitle || 'Knowledge Base'}
                              </span>
                              <span className="shrink-0 rounded bg-indigo-50 px-1.5 py-0.5 text-[10px] text-indigo-700">
                                {cit.faqId ? cit.faqId : `p.${cit.pageNumber || 1}`}
                              </span>
                            </div>
                            {(cit.question || cit.sectionTitle) && (
                              <p className="text-[11px] text-slate-500 truncate mt-0.5">
                                {cit.question || `Section: ${cit.sectionTitle}`}
                              </p>
                            )}
                            {cit.snippet && (
                              <p className="mt-1 text-[11px] text-slate-600 line-clamp-2 italic">
                                "{cit.snippet}"
                              </p>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
                {isUser && (
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-slate-200 text-slate-700 mt-1">
                    <User className="h-4 w-4" />
                  </div>
                )}
              </div>
            );
          })
        )}

        {sending && (
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-600 text-white">
              <Bot className="h-4 w-4" />
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-500">
              Searching company documents and generating grounded response...
            </div>
          </div>
        )}

        {errorBanner && (
          <div className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{errorBanner}</span>
          </div>
        )}
        <div ref={endRef} />
      </div>

      {/* Input Bar */}
      <form onSubmit={handleSubmit} className="border-t border-slate-100 bg-white p-4">
        <div className="flex items-center gap-3">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask a question about leave policies, remote work, IT setup..."
            disabled={sending}
            className="flex-1 rounded-xl border border-slate-200 px-4 py-2.5 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 disabled:bg-slate-50"
          />
          <button
            type="submit"
            disabled={!input.trim() || sending}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            <Send className="h-4 w-4" />
            <span className="hidden sm:inline">Ask</span>
          </button>
        </div>
      </form>
    </div>
  );
}

