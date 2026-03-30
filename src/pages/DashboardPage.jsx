import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { getMeetings, processMeeting } from '../services/api';
import { useAuth } from '../context/AuthContext';

const sentimentColor = {
  positive: 'bg-emerald-500/20 text-emerald-400',
  neutral: 'bg-slate-500/20 text-slate-400',
  negative: 'bg-red-500/20 text-red-400',
};

export default function DashboardPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [meetings, setMeetings] = useState([]);
  const [loadingMeetings, setLoadingMeetings] = useState(true);
  const [transcript, setTranscript] = useState('');
  const [processing, setProcessing] = useState(false);
  const [processError, setProcessError] = useState('');
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    getMeetings()
      .then((res) => setMeetings(res.data))
      .catch(console.error)
      .finally(() => setLoadingMeetings(false));
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const handleProcess = async (e) => {
    e.preventDefault();
    if (!transcript.trim()) return;
    setProcessing(true);
    setProcessError('');
    try {
      const res = await processMeeting(transcript);
      setMeetings((prev) => [res.data, ...prev]);
      setTranscript('');
      setShowForm(false);
    } catch (err) {
      setProcessError(err.response?.data?.error || 'Failed to process meeting.');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0a0f] text-slate-100">
      {/* Navbar */}
      <nav className="bg-[#0d0d14] border-b border-white/10 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center">
            <span className="text-white text-xs font-bold">MI</span>
          </div>
          <span className="font-semibold text-white">Meeting Insight AI</span>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-sm text-slate-400 hidden sm:block">{user?.email}</span>
          <button
            onClick={handleLogout}
            className="text-sm text-slate-400 hover:text-white transition-colors border border-white/10 px-3 py-1.5 rounded-lg hover:border-white/20"
          >
            Log out
          </button>
        </div>
      </nav>

      <div className="max-w-5xl mx-auto px-6 py-10">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-white">Your Meetings</h1>
            <p className="text-slate-400 text-sm mt-1">{meetings.length} meeting{meetings.length !== 1 ? 's' : ''} processed</p>
          </div>
          <motion.button
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => setShowForm((v) => !v)}
            className="bg-violet-600 hover:bg-violet-500 text-white text-sm font-semibold px-5 py-2.5 rounded-xl shadow-lg shadow-violet-900/30 transition-colors flex items-center gap-2"
          >
            <span className="text-lg leading-none">+</span>
            New Meeting
          </motion.button>
        </div>

        {/* Process Form */}
        <AnimatePresence>
          {showForm && (
            <motion.div
              initial={{ opacity: 0, y: -16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.25 }}
              className="mb-8 bg-[#111118] border border-white/10 rounded-2xl p-6"
            >
              <h2 className="text-base font-semibold text-white mb-4">Process a new meeting transcript</h2>

              {processError && (
                <div className="mb-4 px-4 py-3 bg-red-500/10 border border-red-500/20 rounded-xl text-sm text-red-400">
                  {processError}
                </div>
              )}

              <form onSubmit={handleProcess} className="space-y-4">
                <textarea
                  value={transcript}
                  onChange={(e) => setTranscript(e.target.value)}
                  placeholder="Paste your meeting transcript here..."
                  rows={8}
                  required
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-slate-200 placeholder-slate-600 outline-none focus:border-violet-500/50 focus:ring-1 focus:ring-violet-500/20 transition-all resize-none"
                />
                <div className="flex items-center gap-3">
                  <motion.button
                    type="submit"
                    disabled={processing}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="bg-violet-600 hover:bg-violet-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold px-6 py-2.5 rounded-xl transition-colors flex items-center gap-2 text-sm"
                  >
                    {processing && <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />}
                    {processing ? 'Processing with AI...' : 'Analyze Meeting'}
                  </motion.button>
                  <button
                    type="button"
                    onClick={() => { setShowForm(false); setProcessError(''); }}
                    className="text-sm text-slate-400 hover:text-white transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Meetings List */}
        {loadingMeetings ? (
          <div className="flex items-center justify-center py-20">
            <div className="w-8 h-8 border-2 border-violet-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : meetings.length === 0 ? (
          <div className="text-center py-20 bg-[#111118] border border-white/10 rounded-2xl">
            <div className="text-4xl mb-4">🎙️</div>
            <p className="text-white font-semibold mb-2">No meetings yet</p>
            <p className="text-slate-400 text-sm mb-6">Click "New Meeting" to process your first transcript with AI.</p>
            <button
              onClick={() => setShowForm(true)}
              className="bg-violet-600 hover:bg-violet-500 text-white text-sm font-semibold px-5 py-2.5 rounded-xl transition-colors"
            >
              Process your first meeting
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {meetings.map((m, i) => (
              <motion.div
                key={m.id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
              >
                <Link
                  to={`/meetings/${m.id}`}
                  className="block bg-[#111118] border border-white/10 hover:border-violet-500/30 rounded-2xl p-5 transition-all group"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-white font-medium leading-relaxed line-clamp-2 group-hover:text-violet-200 transition-colors">
                        {m.summary || 'No summary available'}
                      </p>
                      <p className="text-xs text-slate-500 mt-2">
                        {new Date(m.created_at).toLocaleDateString('en-US', {
                          year: 'numeric', month: 'short', day: 'numeric',
                          hour: '2-digit', minute: '2-digit',
                        })}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {m.sentiment && (
                        <span className={`text-xs px-2.5 py-1 rounded-full font-medium capitalize ${sentimentColor[m.sentiment] || sentimentColor.neutral}`}>
                          {m.sentiment}
                        </span>
                      )}
                      <svg className="w-4 h-4 text-slate-600 group-hover:text-violet-400 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                      </svg>
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
