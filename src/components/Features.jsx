import React from 'react';
import { motion } from 'framer-motion';
import { useInView } from '../hooks/useInView';

const features = [
  {
    icon: '📝',
    title: 'AI Meeting Summaries',
    desc: 'Convert long, rambling meetings into concise, structured summaries in seconds.',
    gradient: 'from-violet-500/20 to-indigo-500/20',
    border: 'border-violet-500/20',
  },
  {
    icon: '✅',
    title: 'Smart Action Item Extraction',
    desc: 'Automatically detect tasks, assign owners, and capture deadlines — no manual note-taking.',
    gradient: 'from-emerald-500/20 to-teal-500/20',
    border: 'border-emerald-500/20',
  },
  {
    icon: '⚠️',
    title: 'Risk Detection',
    desc: 'Identify blockers, delays, and red flags from conversations before they become problems.',
    gradient: 'from-red-500/20 to-orange-500/20',
    border: 'border-red-500/20',
  },
  {
    icon: '🎯',
    title: 'Priority Intelligence',
    desc: 'Highlight urgent and critical tasks so your team always knows what to tackle first.',
    gradient: 'from-amber-500/20 to-yellow-500/20',
    border: 'border-amber-500/20',
  },
  {
    icon: '💬',
    title: 'Ask Your Meeting',
    desc: 'Chat with your meeting data. Ask "Who owns the login bug?" and get instant answers.',
    gradient: 'from-blue-500/20 to-cyan-500/20',
    border: 'border-blue-500/20',
  },
  {
    icon: '🔁',
    title: 'Follow-up Tracking',
    desc: 'Track pending, completed, and overdue tasks across meetings with a unified dashboard.',
    gradient: 'from-pink-500/20 to-rose-500/20',
    border: 'border-pink-500/20',
  },
];

function FeatureCard({ feature, index }) {
  const [ref, inView] = useInView(0.15);

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 40 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.5, delay: index * 0.08 }}
      whileHover={{ scale: 1.02, y: -4 }}
      className={`bg-gradient-to-br ${feature.gradient} border ${feature.border} rounded-2xl p-6 backdrop-blur-sm cursor-default`}
    >
      <div className="text-3xl mb-4">{feature.icon}</div>
      <h3 className="text-base font-semibold text-white mb-2">{feature.title}</h3>
      <p className="text-sm text-slate-400 leading-relaxed">{feature.desc}</p>
    </motion.div>
  );
}

export default function Features() {
  const [headRef, headInView] = useInView(0.2);

  return (
    <section id="features" className="py-28 relative">
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-indigo-600/5 rounded-full blur-[100px]"></div>
      </div>
      <div className="relative max-w-7xl mx-auto px-6">
        <motion.div
          ref={headRef}
          initial={{ opacity: 0, y: 30 }}
          animate={headInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <p className="text-violet-400 text-sm font-semibold uppercase tracking-widest mb-3">Features</p>
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-4">Everything your team needs</h2>
          <p className="text-slate-400 text-lg max-w-xl mx-auto">From raw transcript to structured intelligence — powered by AI that understands context.</p>
        </motion.div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {features.map((f, i) => (
            <FeatureCard key={i} feature={f} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}
