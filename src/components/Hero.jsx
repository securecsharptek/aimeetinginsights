import React from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 30 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.6, delay },
});

function MockInsightCard() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 40, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.8, delay: 0.6 }}
      className="relative w-full max-w-md mx-auto bg-[#13131a] border border-white/10 rounded-2xl shadow-2xl overflow-hidden"
    >
      {/* Header */}
      <div className="px-5 pt-5 pb-4 border-b border-white/10">
        <div className="flex items-center gap-2 mb-1">
          <div className="w-2 h-2 rounded-full bg-violet-500"></div>
          <span className="text-xs text-slate-400 font-medium uppercase tracking-widest">Meeting Insight</span>
        </div>
        <p className="text-sm text-slate-300 font-medium">Q2 Product Kickoff — Mar 29, 2026</p>
      </div>

      {/* Summary */}
      <div className="px-5 py-4 border-b border-white/10">
        <p className="text-xs text-violet-400 font-semibold uppercase tracking-widest mb-2">Summary</p>
        <p className="text-sm text-slate-300 leading-relaxed">
          Team aligned on Q2 roadmap priorities. Login redesign moved to sprint 1. Risk flagged around API rate limits for the analytics module.
        </p>
      </div>

      {/* Action Items */}
      <div className="px-5 py-4 border-b border-white/10">
        <p className="text-xs text-emerald-400 font-semibold uppercase tracking-widest mb-3">Action Items</p>
        <div className="space-y-2">
          {[
            { task: 'Redesign login flow', owner: 'Priya', priority: 'High', color: 'bg-red-500/20 text-red-400' },
            { task: 'Fix API rate limit bug', owner: 'James', priority: 'Critical', color: 'bg-orange-500/20 text-orange-400' },
            { task: 'Update dashboard docs', owner: 'Sofia', priority: 'Medium', color: 'bg-yellow-500/20 text-yellow-400' },
          ].map((item, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.9 + i * 0.1 }}
              className="flex items-center justify-between text-xs"
            >
              <div className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
                <span className="text-slate-300">{item.task}</span>
                <span className="text-slate-500">· {item.owner}</span>
              </div>
              <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${item.color}`}>
                {item.priority}
              </span>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Risk Alert */}
      <div className="px-5 py-4">
        <div className="flex items-start gap-3 bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3">
          <span className="text-red-400 text-base mt-0.5">⚠</span>
          <div>
            <p className="text-xs font-semibold text-red-400 mb-0.5">Risk Detected</p>
            <p className="text-xs text-slate-400">API rate limits may block analytics module by end of sprint.</p>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

export default function Hero() {
  const navigate = useNavigate();
  return (
    <section className="relative min-h-screen flex items-center pt-16 overflow-hidden">
      {/* Background glow */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] bg-violet-600/10 rounded-full blur-[120px]"></div>
        <div className="absolute top-2/3 right-1/4 w-[400px] h-[400px] bg-indigo-600/8 rounded-full blur-[100px]"></div>
      </div>

      <div className="relative max-w-7xl mx-auto px-6 py-24 grid md:grid-cols-2 gap-16 items-center">
        {/* Left — copy */}
        <div>
          <motion.div {...fadeUp(0.1)} className="inline-flex items-center gap-2 bg-violet-500/10 border border-violet-500/20 text-violet-400 text-xs font-medium px-3 py-1.5 rounded-full mb-6">
            <span className="w-1.5 h-1.5 bg-violet-400 rounded-full animate-pulse"></span>
            AI-powered meeting intelligence
          </motion.div>

          <motion.h1 {...fadeUp(0.2)} className="text-5xl md:text-6xl font-extrabold leading-tight mb-6 tracking-tight">
            Turn Your Meetings into{' '}
            <span className="bg-gradient-to-r from-violet-400 to-indigo-400 bg-clip-text text-transparent">
              Actionable Insights
            </span>
          </motion.h1>

          <motion.p {...fadeUp(0.35)} className="text-lg text-slate-400 leading-relaxed mb-10 max-w-lg">
            Automatically extract summaries, tasks, risks, and decisions using AI — so your team can focus on what actually matters.
          </motion.p>

          <motion.div {...fadeUp(0.45)} className="flex flex-wrap gap-4">
            <motion.button
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => navigate('/signup')}
              className="bg-violet-600 hover:bg-violet-500 text-white font-semibold px-7 py-3.5 rounded-xl shadow-lg shadow-violet-900/40 transition-colors"
            >
              Get Started Free
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' })}
              className="flex items-center gap-2 border border-white/15 text-slate-300 hover:text-white hover:border-white/30 font-medium px-7 py-3.5 rounded-xl transition-colors"
            >
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                <path d="M6.3 2.841A1.5 1.5 0 004 4.11V15.89a1.5 1.5 0 002.3 1.269l9.344-5.89a1.5 1.5 0 000-2.538L6.3 2.84z"/>
              </svg>
              See How It Works
            </motion.button>
          </motion.div>

          <motion.div {...fadeUp(0.55)} className="mt-10 flex items-center gap-6 text-sm text-slate-500">
            <span>✓ No credit card required</span>
            <span>✓ 5 free meetings/month</span>
            <span>✓ Setup in 2 minutes</span>
          </motion.div>
        </div>

        {/* Right — mock card */}
        <div className="flex justify-center">
          <MockInsightCard />
        </div>
      </div>
    </section>
  );
}
