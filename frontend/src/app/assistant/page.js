'use client';

import { useRef, useState } from 'react';
import toast from 'react-hot-toast';
import ProtectedRoute from '@/components/ProtectedRoute';
import { inputClass } from '@/components/FormField';
import api from '@/lib/api';

const suggestions = [
  'I need a gaming laptop under $2000',
  'Best laptop for a student on a tight budget',
  'Lightweight laptop for business travel',
  'Laptop for video editing and 3D rendering',
];

function AssistantContent() {
  const [messages, setMessages] = useState([
    { role: 'assistant', content: "Hi! Tell me what you'll use the laptop for and your budget, and I'll recommend the best configuration from our catalog." },
  ]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const endRef = useRef(null);

  const send = async (text) => {
    const message = text ?? input;
    if (!message.trim()) return;

    const history = messages.map((m) => ({ role: m.role, content: m.content }));
    setMessages((prev) => [...prev, { role: 'user', content: message }]);
    setInput('');
    setSending(true);

    try {
      const { data } = await api.post('/genai/chat', { message, history });
      setMessages((prev) => [...prev, { role: 'assistant', content: data.data.reply }]);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Assistant failed to respond');
    } finally {
      setSending(false);
      setTimeout(() => endRef.current?.scrollIntoView({ behavior: 'smooth' }), 50);
    }
  };

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="mb-1 text-2xl font-semibold text-white">AI Configuration Assistant</h1>
      <p className="mb-6 text-slate-400">Describe your needs and get a laptop recommendation from our live catalog.</p>

      <div className="mb-4 flex flex-wrap gap-2">
        {suggestions.map((s) => (
          <button
            key={s}
            onClick={() => send(s)}
            className="rounded-full border border-slate-700 px-3 py-1.5 text-xs text-slate-300 hover:border-brand-400 hover:text-white"
          >
            {s}
          </button>
        ))}
      </div>

      <div className="mb-4 h-[420px] overflow-y-auto rounded-xl border border-slate-800 bg-slate-900 p-4">
        {messages.map((m, i) => (
          <div key={i} className={`mb-3 flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div
              className={`max-w-[80%] whitespace-pre-wrap rounded-lg px-3 py-2 text-sm ${
                m.role === 'user' ? 'bg-brand-600 text-white' : 'bg-slate-800 text-slate-100'
              }`}
            >
              {m.content}
            </div>
          </div>
        ))}
        {sending && <div className="text-sm text-slate-500">Assistant is typing...</div>}
        <div ref={endRef} />
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          send();
        }}
        className="flex gap-2"
      >
        <input
          className={inputClass}
          placeholder="e.g. I need a laptop for photo editing under $1500"
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />
        <button
          type="submit"
          disabled={sending}
          className="rounded-md bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-500 disabled:opacity-50"
        >
          Send
        </button>
      </form>
    </div>
  );
}

export default function AssistantPage() {
  return (
    <ProtectedRoute>
      <AssistantContent />
    </ProtectedRoute>
  );
}
