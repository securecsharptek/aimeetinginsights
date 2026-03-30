import React, { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { getMeeting, updateActionItem, chatMeeting, regenerateSuggestions } from '../services/api';

// ── Helpers ──────────────────────────────────────────────────────────────────
const priorityColor = {
  high:   'bg-red-500/20 text-red-400 border-red-500/30',
  medium: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
  low:    'bg-slate-500/20 text-slate-400 border-slate-500/30',
};

const STATUS_CYCLE = ['pending', 'in_progress', 'done'];
const statusConfig = {
  pending:     { label: 'Pending',     color: 'bg-violet-500/20 text-violet-400 border-violet-500/30' },
  in_progress: { label: 'In Progress', color: 'bg-blue-500/20 text-blue-400 border-blue-500/30' },
  done:        { label: 'Done',        color: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' },
};

const sentimentConfig = {
  positive: { color: 'text-emerald-400', bg: 'bg-emerald-500/10 border-emerald-500/20', icon: '😊' },
  neutral:  { color: 'text-slate-400',   bg: 'bg-slate-500/10 border-slate-500/20',     icon: '😐' },
  negative: { color: 'text-red-400',     bg: 'bg-red-500/10 border-red-500/20',         icon: '😟' },
};

const suggestionCategoryConfig = {
  prioritization:   { icon: '🎯', color: 'text-violet-400', bg: 'bg-violet-500/10 border-violet-500/20' },
  risk_mitigation:  { icon: '🛡️', color: 'text-red-400',    bg: 'bg-red-500/10 border-red-500/20' },
  communication:    { icon: '💬', color: 'text-blue-400',   bg: 'bg-blue-500/10 border-blue-500/20' },
  process:          { icon: '⚙️', color: 'text-amber-400',  bg: 'bg-amber-500/10 border-amber-500/20' },
  follow_up:        { icon: '🔁', color: 'text-emerald-400',bg: 'bg-emerald-500/10 border-emerald-500/20' },
};

function isOverdue(item) {
  if (item.status === 'done') return false;
  if (!item.reminder_date) return false;
  return new Date(item.reminder_date) < new Date(new Date().toDateString());
}

// ── Action Item Row ──────────────────────────────────────────────────────────
function ActionItemRow({ item, meetingId, onUpdate }) {
  const [saving, setSaving] = useState(false);
  const [showReminder, setShowReminder] = useState(false);
  const overdue = isOverdue(item);
  const sc = statusConfig[item.status] || statusConfig.pending;

  const cycleStatus = async () => {
    const next = STATUS_CYCLE[(STATUS_CYCLE.indexOf(item.status) + 1) % STATUS_CYCLE.length];
    setSaving(true);
    try {
      const res = await updateActionItem(meetingId, item.id, { status: next });
      onUpdate(res.data);
    } finally { setSaving(false); }
  };

  const saveReminder = async (date) => {
    setSaving(true);
    try {
      const res = await updateActionItem(meetingId, item.id, { reminder_date: date || null });
      onUpdate(res.data);
    } finally { setSaving(false); }
  };

  return (
    <motion.div
      layout
      className={`border rounded-xl px-4 py-3 transition-colors ${
        overdue
          ? 'bg-red-500/8 border-red-500/30'
          : item.status === 'done'
          ? 'bg-white/2 border-white/5 opacity-60'
          : 'bg-white/3 border-white/8'
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3 flex-1 min-w-0">
          {/* Status toggle checkbox */}
          <button
            onClick={cycleStatus}
            disabled={saving}
            title="Click to cycle status"
            className={`mt-0.5 shrink-0 w-5 h-5 rounded-md border-2 flex items-center justify-center transition-all ${
              item.status === 'done'
                ? 'bg-emerald-500 border-emerald-500'
                : item.status === 'in_progress'
                ? 'border-blue-400 bg-blue-500/20'
                : 'border-white/20 bg-transparent hover:border-violet-400'
            }`}
          >
            {item.status === 'done' && (
              <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
              </svg>
            )}
            {item.status === 'in_progress' && <div className="w-2 h-2 rounded-sm bg-blue-400" />}
          </button>

          <div className="flex-1 min-w-0">
            <p className={`text-sm font-medium ${item.status === 'done' ? 'line-through text-slate-500' : 'text-slate-200'}`}>
              {item.task}
            </p>
            <div className="flex flex-wrap items-center gap-3 mt-1.5">
              {item.owner && <span className="text-xs text-slate-500">👤 {item.owner}</span>}
              {item.deadline && <span className="text-xs text-slate-500">📅 {item.deadline}</span>}
              {item.reminder_date && (
                <span className={`text-xs flex items-center gap-1 ${overdue ? 'text-red-400' : 'text-amber-400'}`}>
                  🔔 {overdue ? 'Overdue · ' : ''}{new Date(item.reminder_date).toLocaleDateString()}
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {overdue && (
            <span className="text-xs px-2 py-0.5 rounded-full bg-red-500/20 text-red-400 border border-red-500/30 font-medium animate-pulse">
              Overdue
            </span>
          )}
          <span className={`text-xs px-2.5 py-0.5 rounded-full border font-medium capitalize ${priorityColor[item.priority] || priorityColor.medium}`}>
            {item.priority}
          </span>
          <button
            onClick={cycleStatus}
            disabled={saving}
            className={`text-xs px-2.5 py-0.5 rounded-full border font-medium whitespace-nowrap transition-all hover:opacity-80 ${sc.color}`}
            title="Click to change status"
          >
            {saving ? '...' : sc.label}
          </button>
          <button
            onClick={() => setShowReminder((v) => !v)}
            title="Set reminder"
            className={`p-1.5 rounded-lg transition-colors ${item.reminder_date ? 'text-amber-400 bg-amber-500/10' : 'text-slate-500 hover:text-slate-300 hover:bg-white/5'}`}
          >
            🔔
          </button>
        </div>
      </div>

      <AnimatePresence>
        {showReminder && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="flex items-center gap-3 mt-3 pt-3 border-t border-white/8">
              <span className="text-xs text-slate-400">Set reminder:</span>
              <input
                type="date"
                defaultValue={item.reminder_date ? item.reminder_date.slice(0, 10) : ''}
                onChange={(e) => saveReminder(e.target.value)}
                className="bg-white/5 border border-white/10 rounded-lg px-3 py-1.5 text-xs text-slate-300 outline-none focus:border-violet-500/50 transition-colors"
              />
              {item.reminder_date && (
                <button
                  onClick={() => saveReminder(null)}
                  className="text-xs text-slate-500 hover:text-red-400 transition-colors"
                >
                  Clear
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

// ── Chat Panel ───────────────────────────────────────────────────────────────
function ChatPanel({ meetingId }) {
  const [messages, setMessages] = useState([
    { role: 'ai', text: 'Ask me anything about this meeting — tasks, owners, risks, decisions, or anything in the transcript.' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const send = async () => {
    const q = input.trim();
    if (!q || loading) return;
    setInput('');
    setMessages((m) => [...m, { role: 'user', text: q }]);
    setLoading(true);
    try {
      const res = await chatMeeting(meetingId, q);
      setMessages((m) => [...m, { role: 'ai', text: res.data.answer }]);
    } catch {
      setMessages((m) => [...m, { role: 'ai', text: 'Sorry, I could not process that. Please try again.' }]);
    } finally {
      setLoading(false);
    }
  };

  const SUGGESTIONS = [
    'Who owns the highest priority task?',
    'What are the main risks?',
    'Summarize the action items',
    'What deadlines were mentioned?',
  ];

  return (
    <div className="flex flex-col h-full min-h-[420px]">
      {/* Messages */}
      <div className="flex-1 overflow-y-auto space-y-3 mb-4 pr-1 max-h-[340px]">
        {messages.map((msg, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div className={`max-w-[85%] px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${
              msg.role === 'user'
                ? 'bg-violet-600 text-white rounded-br-sm'
                : 'bg-white/6 border border-white/10 text-slate-300 rounded-bl-sm'
            }`}>
              {msg.role === 'ai' && <span className="text-violet-400 font-medium text-xs block mb-1">🤖 AI</span>}
              {msg.text}
            </div>
          </motion.div>
        ))}
        {loading && (
          <div className="flex justify-start">
            <div className="bg-white/6 border border-white/10 px-4 py-3 rounded-2xl rounded-bl-sm flex items-center gap-2">
              {[0,1,2].map(i => (
                <div key={i} className="w-1.5 h-1.5 bg-violet-400 rounded-full animate-bounce" style={{ animationDelay: `${i*0.15}s` }} />
              ))}
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Quick suggestions */}
      {messages.length <= 1 && (
        <div className="flex flex-wrap gap-2 mb-3">
          {SUGGESTIONS.map((s) => (
            <button
              key={s}
              onClick={() => { setInput(s); }}
              className="text-xs bg-white/5 hover:bg-white/10 border border-white/10 text-slate-400 hover:text-slate-200 px-3 py-1.5 rounded-full transition-colors"
            >
              {s}
            </button>
          ))}
        </div>
      )}

      {/* Input */}
      <div className="flex items-center gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && send()}
          placeholder="Ask about this meeting..."
          className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-slate-200 placeholder-slate-600 outline-none focus:border-violet-500/50 focus:ring-1 focus:ring-violet-500/20 transition-all"
        />
        <motion.button
          onClick={send}
          disabled={loading || !input.trim()}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="bg-violet-600 hover:bg-violet-500 disabled:opacity-40 disabled:cursor-not-allowed text-white p-2.5 rounded-xl transition-colors"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
          </svg>
        </motion.button>
      </div>
    </div>
  );
}

// ── Suggestions Panel ────────────────────────────────────────────────────────
function SuggestionsPanel({ suggestions, meetingId, onSuggestionsUpdate }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleGenerate = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await regenerateSuggestions(meetingId);
      onSuggestionsUpdate(res.data.suggestions);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to generate suggestions.');
    } finally {
      setLoading(false);
    }
  };

  if (!suggestions?.length) return (
    <div className="text-center py-8">
      <div className="text-4xl mb-3">🤖</div>
      <p className="text-slate-300 font-medium mb-1">No suggestions yet</p>
      <p className="text-slate-500 text-sm mb-5">
        This meeting was processed before AI suggestions were added.
      </p>
      {error && <p className="text-red-400 text-sm mb-4">{error}</p>}
      <motion.button
        onClick={handleGenerate}
        disabled={loading}
        whileHover={{ scale: 1.03 }}
        whileTap={{ scale: 0.97 }}
        className="bg-violet-600 hover:bg-violet-500 disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-semibold px-6 py-2.5 rounded-xl transition-colors flex items-center gap-2 mx-auto"
      >
        {loading && <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />}
        {loading ? 'Generating...' : '✨ Generate AI Suggestions'}
      </motion.button>
    </div>
  );

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between mb-1">
        <p className="text-xs text-slate-500">{suggestions.length} recommendations</p>
        <button
          onClick={handleGenerate}
          disabled={loading}
          className="text-xs text-violet-400 hover:text-violet-300 transition-colors flex items-center gap-1 disabled:opacity-50"
        >
          {loading ? <div className="w-3 h-3 border border-violet-400 border-t-transparent rounded-full animate-spin" /> : '↻'}
          Regenerate
        </button>
      </div>
      {suggestions.map((s, i) => {
        const cfg = suggestionCategoryConfig[s.category] || suggestionCategoryConfig.process;
        return (
          <motion.div
            key={i}
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.06 }}
            className={`border rounded-xl px-4 py-3 ${cfg.bg}`}
          >
            <div className="flex items-start gap-3">
              <span className="text-base mt-0.5">{cfg.icon}</span>
              <div>
                <p className={`text-xs font-semibold uppercase tracking-wide mb-1 ${cfg.color}`}>
                  {s.category?.replace('_', ' ')}
                </p>
                <p className="text-sm font-medium text-white mb-0.5">{s.title}</p>
                <p className="text-xs text-slate-400 leading-relaxed">{s.suggestion}</p>
              </div>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}

// ── Reminders Summary ────────────────────────────────────────────────────────
function RemindersPanel({ actionItems }) {
  const withReminders = actionItems
    .filter((i) => i.reminder_date)
    .sort((a, b) => new Date(a.reminder_date) - new Date(b.reminder_date));

  if (!withReminders.length) return (
    <div className="text-center py-8">
      <div className="text-4xl mb-3">🔔</div>
      <p className="text-slate-300 font-medium mb-1">No reminders set</p>
      <p className="text-slate-500 text-sm">
        Go to the <strong className="text-slate-400">Tasks</strong> tab and click the{' '}
        <span className="bg-amber-500/10 text-amber-400 px-1.5 py-0.5 rounded text-xs">🔔</span>{' '}
        icon on any task to set a reminder date.
      </p>
    </div>
  );

  const today = new Date(new Date().toDateString());

  return (
    <div className="space-y-2">
      {withReminders.map((item) => {
        const date = new Date(item.reminder_date);
        const diff = Math.ceil((date - today) / (1000 * 60 * 60 * 24));
        const overdue = diff < 0;
        const today_ = diff === 0;
        const soon = diff > 0 && diff <= 3;

        return (
          <div key={item.id} className={`flex items-start gap-3 rounded-xl px-4 py-3 border ${
            overdue ? 'bg-red-500/8 border-red-500/20' :
            today_ ? 'bg-orange-500/8 border-orange-500/20' :
            soon ? 'bg-amber-500/8 border-amber-500/20' :
            'bg-white/3 border-white/8'
          }`}>
            <span className={`text-base mt-0.5 ${overdue ? 'text-red-400' : today_ ? 'text-orange-400' : 'text-amber-400'}`}>
              🔔
            </span>
            <div className="flex-1 min-w-0">
              <p className="text-sm text-slate-200">{item.task}</p>
              {item.owner && <p className="text-xs text-slate-500 mt-0.5">👤 {item.owner}</p>}
            </div>
            <div className="text-right shrink-0">
              <p className={`text-xs font-medium ${overdue ? 'text-red-400' : today_ ? 'text-orange-400' : soon ? 'text-amber-400' : 'text-slate-400'}`}>
                {overdue ? `${Math.abs(diff)}d overdue` : today_ ? 'Due today' : `in ${diff}d`}
              </p>
              <p className="text-xs text-slate-500">{date.toLocaleDateString()}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ── Main Page ────────────────────────────────────────────────────────────────
export default function MeetingDetailPage() {
  const { id } = useParams();
  const [meeting, setMeeting] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('tasks');

  useEffect(() => {
    getMeeting(id)
      .then((res) => setMeeting(res.data))
      .catch((err) => setError(err.response?.data?.error || 'Failed to load meeting.'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleItemUpdate = (updated) => {
    setMeeting((m) => ({
      ...m,
      action_items: m.action_items.map((i) => (i.id === updated.id ? updated : i)),
    }));
  };

  const handleSuggestionsUpdate = (suggestions) => {
    setMeeting((m) => ({ ...m, suggestions }));
  };

  if (loading) return (
    <div className="min-h-screen bg-[#0a0a0f] flex items-center justify-center">
      <div className="w-8 h-8 border-2 border-violet-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  if (error) return (
    <div className="min-h-screen bg-[#0a0a0f] flex items-center justify-center flex-col gap-4">
      <p className="text-red-400">{error}</p>
      <Link to="/dashboard" className="text-violet-400 hover:text-violet-300 text-sm">← Back to dashboard</Link>
    </div>
  );

  const sentiment = sentimentConfig[meeting.sentiment] || sentimentConfig.neutral;
  const overdueCount = meeting.action_items?.filter(isOverdue).length || 0;
  const doneCount = meeting.action_items?.filter((i) => i.status === 'done').length || 0;
  const total = meeting.action_items?.length || 0;
  const reminderCount = meeting.action_items?.filter((i) => i.reminder_date).length || 0;

  const TABS = [
    { key: 'tasks',       label: 'Tasks',       badge: total > 0 ? `${doneCount}/${total}` : null, alert: overdueCount > 0 },
    { key: 'chat',        label: 'Ask Meeting',  badge: null },
    { key: 'suggestions', label: 'AI Suggestions', badge: meeting.suggestions?.length || null },
    { key: 'reminders',   label: 'Reminders',   badge: reminderCount || null },
  ];

  return (
    <div className="min-h-screen bg-[#0a0a0f] text-slate-100">
      {/* Navbar */}
      <nav className="bg-[#0d0d14] border-b border-white/10 px-6 py-4 flex items-center gap-4">
        <Link to="/dashboard" className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors text-sm">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Dashboard
        </Link>
        <span className="text-slate-700">/</span>
        <span className="text-slate-300 text-sm">Meeting #{meeting.id}</span>
      </nav>

      <div className="max-w-5xl mx-auto px-6 py-8 space-y-6">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-xl font-bold text-white">Meeting Analysis</h1>
            <p className="text-slate-500 text-sm mt-1">
              {new Date(meeting.created_at).toLocaleDateString('en-US', {
                weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
                hour: '2-digit', minute: '2-digit',
              })}
            </p>
          </div>
          <div className="flex items-center gap-2">
            {overdueCount > 0 && (
              <span className="text-xs px-2.5 py-1 rounded-full bg-red-500/20 text-red-400 border border-red-500/30 font-medium animate-pulse">
                ⚠️ {overdueCount} overdue
              </span>
            )}
            <span className={`flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full border font-medium capitalize ${sentiment.bg} ${sentiment.color}`}>
              {sentiment.icon} {meeting.sentiment}
            </span>
          </div>
        </motion.div>

        {/* Summary */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}
          className="bg-[#111118] border border-white/10 rounded-2xl p-6">
          <p className="text-xs font-semibold text-violet-400 uppercase tracking-widest mb-3">AI Summary</p>
          <p className="text-sm text-slate-300 leading-relaxed">{meeting.summary}</p>
        </motion.div>

        {/* Risks */}
        {meeting.risks?.length > 0 && (
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08 }}
            className="bg-[#111118] border border-white/10 rounded-2xl p-6">
            <p className="text-xs font-semibold text-red-400 uppercase tracking-widest mb-4">
              Risks Detected ({meeting.risks.length})
            </p>
            <div className="space-y-2">
              {meeting.risks.map((risk) => (
                <div key={risk.id} className="flex items-start gap-3 bg-red-500/8 border border-red-500/20 rounded-xl px-4 py-3">
                  <span className="text-red-400 mt-0.5">⚠️</span>
                  <p className="text-sm text-slate-300">{risk.description}</p>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Tabbed section */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.12 }}
          className="bg-[#111118] border border-white/10 rounded-2xl overflow-hidden">
          {/* Tab bar */}
          <div className="flex border-b border-white/10 overflow-x-auto">
            {TABS.map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`relative flex items-center gap-2 px-5 py-4 text-sm font-medium whitespace-nowrap transition-colors ${
                  activeTab === tab.key
                    ? 'text-white border-b-2 border-violet-500 bg-violet-500/5'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-white/3'
                }`}
              >
                {tab.label}
                {tab.badge != null && (
                  <span className={`text-xs px-1.5 py-0.5 rounded-full font-medium ${
                    tab.alert ? 'bg-red-500/30 text-red-400' : 'bg-white/10 text-slate-400'
                  }`}>
                    {tab.badge}
                  </span>
                )}
                {tab.alert && <span className="absolute top-3 right-3 w-1.5 h-1.5 bg-red-400 rounded-full" />}
              </button>
            ))}
          </div>

          {/* Tab content */}
          <div className="p-6">
            <AnimatePresence mode="wait">
              {activeTab === 'tasks' && (
                <motion.div key="tasks" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  {meeting.action_items?.length === 0 ? (
                    <p className="text-center py-6 text-slate-500 text-sm">No action items found.</p>
                  ) : (
                    <>
                      {/* Progress bar */}
                      {total > 0 && (
                        <div className="mb-5">
                          <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
                            <span>{doneCount} of {total} completed</span>
                            <span>{Math.round((doneCount / total) * 100)}%</span>
                          </div>
                          <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: `${(doneCount / total) * 100}%` }}
                              transition={{ duration: 0.5 }}
                              className="h-full bg-emerald-500 rounded-full"
                            />
                          </div>
                        </div>
                      )}
                      <div className="space-y-3">
                        {meeting.action_items.map((item) => (
                          <ActionItemRow
                            key={item.id}
                            item={item}
                            meetingId={id}
                            onUpdate={handleItemUpdate}
                          />
                        ))}
                      </div>
                      <p className="text-xs text-slate-600 mt-4 text-center">
                        Click status badge or checkbox to cycle · Click 🔔 to set reminder
                      </p>
                    </>
                  )}
                </motion.div>
              )}

              {activeTab === 'chat' && (
                <motion.div key="chat" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  <ChatPanel meetingId={id} />
                </motion.div>
              )}

              {activeTab === 'suggestions' && (
                <motion.div key="suggestions" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  <SuggestionsPanel
                    suggestions={meeting.suggestions}
                    meetingId={id}
                    onSuggestionsUpdate={handleSuggestionsUpdate}
                  />
                </motion.div>
              )}

              {activeTab === 'reminders' && (
                <motion.div key="reminders" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  <RemindersPanel actionItems={meeting.action_items || []} />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>

        {/* Original Transcript (collapsed) */}
        <TranscriptAccordion transcript={meeting.transcript} />
      </div>
    </div>
  );
}

function TranscriptAccordion({ transcript }) {
  const [open, setOpen] = useState(false);
  return (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
      className="bg-[#111118] border border-white/10 rounded-2xl overflow-hidden">
      <button
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center justify-between px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-widest hover:text-slate-300 transition-colors"
      >
        Original Transcript
        <svg className={`w-4 h-4 transition-transform ${open ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }}
            className="overflow-hidden"
          >
            <pre className="px-6 pb-6 text-xs text-slate-400 leading-relaxed whitespace-pre-wrap font-sans border-t border-white/8 pt-4">
              {transcript}
            </pre>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
