import React from 'react';
import { motion } from 'framer-motion';
import { useInView } from '../hooks/useInView';

const testimonials = [
  {
    name: 'Sarah Chen',
    role: 'Engineering Lead @ Vercel',
    avatar: 'SC',
    color: 'from-violet-500 to-indigo-600',
    quote:
      "Meeting Insight AI replaced our entire post-meeting ritual. We used to spend 20 minutes writing notes — now it's instant. The risk detection alone has saved us from two sprint disasters.",
    rating: 5,
  },
  {
    name: 'Marcus Rivera',
    role: 'Product Manager @ Linear',
    avatar: 'MR',
    color: 'from-emerald-500 to-teal-600',
    quote:
      "The 'Ask Your Meeting' feature is genuinely magical. My team asks it questions mid-standup and it pulls answers straight from last week's call. It's like having a perfect memory.",
    rating: 5,
  },
  {
    name: 'Aisha Patel',
    role: 'Founder @ Slate Labs',
    avatar: 'AP',
    color: 'from-pink-500 to-rose-600',
    quote:
      "As a solo founder I wear every hat. Meeting Insight AI acts like a silent co-founder that never forgets anything. My investors are impressed by how on top of every commitment I am.",
    rating: 5,
  },
];

function TestimonialCard({ t, index }) {
  const [ref, inView] = useInView(0.15);
  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 40 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      whileHover={{ scale: 1.02, y: -4 }}
      className="bg-[#111118] border border-white/10 rounded-2xl p-6 cursor-default"
    >
      <div className="flex gap-0.5 mb-4">
        {[...Array(t.rating)].map((_, j) => (
          <span key={j} className="text-amber-400 text-sm">★</span>
        ))}
      </div>
      <p className="text-sm text-slate-300 leading-relaxed mb-6">"{t.quote}"</p>
      <div className="flex items-center gap-3">
        <div className={`w-9 h-9 rounded-full bg-gradient-to-br ${t.color} flex items-center justify-center text-white text-xs font-bold`}>
          {t.avatar}
        </div>
        <div>
          <p className="text-sm font-semibold text-white">{t.name}</p>
          <p className="text-xs text-slate-500">{t.role}</p>
        </div>
      </div>
    </motion.div>
  );
}

export default function Testimonials() {
  const [ref, inView] = useInView(0.1);

  return (
    <section className="py-28 relative">
      <div className="max-w-7xl mx-auto px-6">
        <motion.div
          ref={ref}
          initial={{ opacity: 0, y: 30 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <p className="text-violet-400 text-sm font-semibold uppercase tracking-widest mb-3">Testimonials</p>
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-4">Teams love Meeting Insight AI</h2>
        </motion.div>

        <div className="grid md:grid-cols-3 gap-6">
          {testimonials.map((t, i) => (
            <TestimonialCard key={i} t={t} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}
