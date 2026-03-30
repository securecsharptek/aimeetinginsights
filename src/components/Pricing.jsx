import React from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useInView } from '../hooks/useInView';

const plans = [
  {
    name: 'Free',
    price: '$0',
    period: 'forever',
    desc: 'Perfect for trying it out.',
    features: [
      '5 meetings / month',
      'Basic AI summaries',
      'Action item extraction',
      'Email export',
    ],
    cta: 'Get Started',
    highlight: false,
  },
  {
    name: 'Pro',
    price: '$19',
    period: 'per month',
    desc: 'For individuals who run on meetings.',
    features: [
      'Unlimited meetings',
      'Full AI insights (tasks, risks, decisions)',
      'AI Chat — Ask Your Meeting',
      'Risk & blocker detection',
      'Priority intelligence',
      'Slack & Notion integrations',
    ],
    cta: 'Start Free Trial',
    highlight: true,
    badge: 'Most Popular',
  },
  {
    name: 'Team',
    price: '$49',
    period: 'per month',
    desc: 'Built for growing teams.',
    features: [
      'Everything in Pro',
      'Shared team dashboard',
      'Collaboration & comments',
      'Role-based access',
      'Priority support',
      'Custom integrations',
    ],
    cta: 'Contact Sales',
    highlight: false,
  },
];

function PlanCard({ plan, index }) {
  const [ref, inView] = useInView(0.15);
  const navigate = useNavigate();
  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 40 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      whileHover={{ scale: plan.highlight ? 1.02 : 1.01, y: -4 }}
      className={`relative rounded-2xl p-7 border transition-all cursor-default ${
        plan.highlight
          ? 'bg-gradient-to-b from-violet-600/20 to-indigo-600/10 border-violet-500/40 shadow-2xl shadow-violet-900/30 scale-[1.03]'
          : 'bg-[#111118] border-white/10'
      }`}
    >
      {plan.badge && (
        <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-violet-500 text-white text-xs font-semibold px-4 py-1 rounded-full shadow-lg">
          {plan.badge}
        </div>
      )}

      <p className={`text-sm font-semibold mb-1 ${plan.highlight ? 'text-violet-300' : 'text-slate-400'}`}>
        {plan.name}
      </p>
      <div className="flex items-end gap-1 mb-1">
        <span className="text-4xl font-extrabold text-white">{plan.price}</span>
        <span className="text-slate-500 text-sm mb-1.5">/{plan.period}</span>
      </div>
      <p className="text-slate-400 text-sm mb-6">{plan.desc}</p>

      <ul className="space-y-3 mb-8">
        {plan.features.map((f, j) => (
          <li key={j} className="flex items-start gap-2.5 text-sm text-slate-300">
            <span className={`mt-0.5 text-base ${plan.highlight ? 'text-violet-400' : 'text-emerald-500'}`}>✓</span>
            {f}
          </li>
        ))}
      </ul>

      <motion.button
        whileHover={{ scale: 1.03 }}
        whileTap={{ scale: 0.97 }}
        onClick={() => navigate('/signup')}
        className={`w-full py-3 rounded-xl font-semibold text-sm transition-colors ${
          plan.highlight
            ? 'bg-violet-600 hover:bg-violet-500 text-white shadow-lg shadow-violet-900/40'
            : 'bg-white/8 hover:bg-white/12 text-slate-200 border border-white/10'
        }`}
      >
        {plan.cta}
      </motion.button>
    </motion.div>
  );
}

export default function Pricing() {
  const [ref, inView] = useInView(0.1);

  return (
    <section id="pricing" className="py-28 bg-[#0d0d14]">
      <div className="max-w-7xl mx-auto px-6">
        <motion.div
          ref={ref}
          initial={{ opacity: 0, y: 30 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <p className="text-violet-400 text-sm font-semibold uppercase tracking-widest mb-3">Pricing</p>
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-4">Simple, transparent pricing</h2>
          <p className="text-slate-400 text-lg max-w-md mx-auto">Start free. Upgrade when you're ready.</p>
        </motion.div>

        <div className="grid md:grid-cols-3 gap-6 items-center">
          {plans.map((plan, i) => (
            <PlanCard key={i} plan={plan} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}
