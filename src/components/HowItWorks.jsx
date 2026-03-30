import React from 'react';
import { motion } from 'framer-motion';
import { useInView } from '../hooks/useInView';

const steps = [
  {
    number: '01',
    icon: '📤',
    title: 'Upload or Paste Transcript',
    desc: 'Drop in a meeting transcript, paste raw text, or connect your video conferencing tool.',
    color: 'text-violet-400',
    bg: 'bg-violet-500/10 border-violet-500/20',
  },
  {
    number: '02',
    icon: '🧠',
    title: 'AI Processes Context',
    desc: 'Our AI reads between the lines — understanding intent, ownership, and risk signals.',
    color: 'text-indigo-400',
    bg: 'bg-indigo-500/10 border-indigo-500/20',
  },
  {
    number: '03',
    icon: '⚡',
    title: 'Get Structured Insights',
    desc: 'Instantly receive summaries, action items, risks, decisions — ready to share or act on.',
    color: 'text-emerald-400',
    bg: 'bg-emerald-500/10 border-emerald-500/20',
  },
];

function StepCard({ step, delay, showConnector, sectionInView }) {
  const [ref, inView] = useInView(0.2);
  return (
    <>
      <motion.div
        ref={ref}
        initial={{ opacity: 0, y: 40 }}
        animate={inView ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.6, delay }}
        className="flex-1 text-center px-6"
      >
        <div className={`inline-flex items-center justify-center w-16 h-16 rounded-2xl border ${step.bg} text-3xl mb-5`}>
          {step.icon}
        </div>
        <div className={`text-xs font-bold uppercase tracking-widest mb-2 ${step.color}`}>{step.number}</div>
        <h3 className="text-xl font-semibold text-white mb-3">{step.title}</h3>
        <p className="text-slate-400 text-sm leading-relaxed">{step.desc}</p>
      </motion.div>

      {showConnector && (
        <div className="hidden md:flex flex-col items-center gap-1 px-2">
          {[...Array(6)].map((_, j) => (
            <motion.div
              key={j}
              initial={{ opacity: 0 }}
              animate={sectionInView ? { opacity: 1 } : {}}
              transition={{ delay: 0.5 + j * 0.08 }}
              className="w-1.5 h-1.5 rounded-full bg-violet-500/30"
            />
          ))}
          <motion.div
            initial={{ opacity: 0 }}
            animate={sectionInView ? { opacity: 1 } : {}}
            transition={{ delay: 1 }}
            className="text-violet-400"
          >
            →
          </motion.div>
        </div>
      )}
    </>
  );
}

export default function HowItWorks() {
  const [ref, inView] = useInView(0.1);

  return (
    <section id="how-it-works" className="py-28 bg-[#0d0d14]">
      <div className="max-w-7xl mx-auto px-6">
        <motion.div
          ref={ref}
          initial={{ opacity: 0, y: 30 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-center mb-20"
        >
          <p className="text-violet-400 text-sm font-semibold uppercase tracking-widest mb-3">How It Works</p>
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-4">Three steps to clarity</h2>
          <p className="text-slate-400 text-lg max-w-lg mx-auto">From messy meeting to clear action plan in under 30 seconds.</p>
        </motion.div>

        <div className="relative flex flex-col md:flex-row items-center gap-8 md:gap-0">
          {steps.map((step, i) => (
            <StepCard
              key={i}
              step={step}
              delay={i * 0.15}
              showConnector={i < steps.length - 1}
              sectionInView={inView}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
