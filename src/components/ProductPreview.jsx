import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useInView } from '../hooks/useInView';

const actionItems = [
  { task: 'Redesign login flow', owner: 'Priya S.', due: 'Apr 2', priority: 'High', status: 'In Progress' },
  { task: 'Fix API rate limit bug', owner: 'James K.', due: 'Mar 31', priority: 'Critical', status: 'Open' },
  { task: 'Update dashboard docs', owner: 'Sofia M.', due: 'Apr 5', priority: 'Medium', status: 'Open' },
  { task: 'QA smoke testing', owner: 'Ravi T.', due: 'Apr 3', priority: 'Low', status: 'Done' },
];

const priorityBadge = {
  Critical: 'bg-red-500/20 text-red-400 border-red-500/30',
  High: 'bg-orange-500/20 text-orange-400 border-orange-500/30',
  Medium: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
  Low: 'bg-slate-500/20 text-slate-400 border-slate-500/30',
};

const statusBadge = {
  'In Progress': 'bg-blue-500/20 text-blue-400',
  Open: 'bg-violet-500/20 text-violet-400',
  Done: 'bg-emerald-500/20 text-emerald-400',
};

export default function ProductPreview() {
  const [ref, inView] = useInView(0.1);
  const [chatInput, setChatInput] = useState('');
  const [chatResponse, setChatResponse] = useState('');
  const [chatAsked, setChatAsked] = useState(false);

  const handleAsk = () => {
    if (!chatInput.trim()) return;
    setChatAsked(true);
    setChatResponse('James K. is responsible for fixing the API rate limit bug — due March 31. Status: Open, Priority: Critical.');
    setChatInput('');
  };

  return (
    <section className="py-28 relative overflow-hidden">
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-violet-600/6 rounded-full blur-[120px]"></div>
      </div>

      <div className="relative max-w-7xl mx-auto px-6">
        <motion.div
          ref={ref}
          initial={{ opacity: 0, y: 30 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <p className="text-violet-400 text-sm font-semibold uppercase tracking-widest mb-3">Product Preview</p>
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-4">See it in action</h2>
          <p className="text-slate-400 text-lg max-w-lg mx-auto">This is exactly what Meeting Insight AI produces from a single meeting transcript.</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7, delay: 0.2 }}
          className="bg-[#111118] border border-white/10 rounded-3xl overflow-hidden shadow-2xl"
        >
          {/* Title bar */}
          <div className="flex items-center gap-2 px-5 py-3 bg-[#0d0d14] border-b border-white/10">
            <div className="w-3 h-3 rounded-full bg-red-500/70"></div>
            <div className="w-3 h-3 rounded-full bg-yellow-500/70"></div>
            <div className="w-3 h-3 rounded-full bg-green-500/70"></div>
            <span className="ml-4 text-xs text-slate-500">Q2 Product Kickoff — Meeting Insights</span>
          </div>

          <div className="grid md:grid-cols-5 divide-y md:divide-y-0 md:divide-x divide-white/10">
            {/* Left panel */}
            <div className="md:col-span-3 p-6 space-y-6">
              {/* Summary */}
              <div>
                <p className="text-xs font-semibold text-violet-400 uppercase tracking-widest mb-3">AI Summary</p>
                <p className="text-sm text-slate-300 leading-relaxed bg-violet-500/5 border border-violet-500/15 rounded-xl px-4 py-3">
                  Team aligned on Q2 roadmap priorities during the kickoff. Login redesign was moved to sprint 1 as a high-priority item. A critical risk was flagged regarding API rate limits potentially blocking the analytics module mid-sprint. Next sync scheduled for April 4th.
                </p>
              </div>

              {/* Action Items Table */}
              <div>
                <p className="text-xs font-semibold text-emerald-400 uppercase tracking-widest mb-3">Action Items</p>
                <div className="rounded-xl border border-white/10 overflow-hidden">
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="bg-white/5 text-slate-500 text-left">
                        <th className="px-3 py-2 font-medium">Task</th>
                        <th className="px-3 py-2 font-medium">Owner</th>
                        <th className="px-3 py-2 font-medium">Due</th>
                        <th className="px-3 py-2 font-medium">Priority</th>
                        <th className="px-3 py-2 font-medium">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {actionItems.map((item, i) => (
                        <tr key={i} className="hover:bg-white/3 transition-colors">
                          <td className="px-3 py-2.5 text-slate-300">{item.task}</td>
                          <td className="px-3 py-2.5 text-slate-400">{item.owner}</td>
                          <td className="px-3 py-2.5 text-slate-400">{item.due}</td>
                          <td className="px-3 py-2.5">
                            <span className={`px-2 py-0.5 rounded-full border text-xs font-medium ${priorityBadge[item.priority]}`}>
                              {item.priority}
                            </span>
                          </td>
                          <td className="px-3 py-2.5">
                            <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${statusBadge[item.status]}`}>
                              {item.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            {/* Right panel */}
            <div className="md:col-span-2 p-6 space-y-5">
              {/* Risk Alert */}
              <div>
                <p className="text-xs font-semibold text-red-400 uppercase tracking-widest mb-3">Risk Alerts</p>
                <div className="bg-red-500/8 border border-red-500/20 rounded-xl p-4">
                  <div className="flex items-start gap-3">
                    <span className="text-xl mt-0.5">⚠️</span>
                    <div>
                      <p className="text-sm font-semibold text-red-400 mb-1">API Rate Limit Risk</p>
                      <p className="text-xs text-slate-400 leading-relaxed">Rate limits may block the analytics module before sprint end. Escalation recommended.</p>
                      <span className="inline-block mt-2 text-xs bg-red-500/20 text-red-400 px-2 py-0.5 rounded-full">Critical · Sprint 1</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* AI Chat */}
              <div>
                <p className="text-xs font-semibold text-blue-400 uppercase tracking-widest mb-3">Ask Your Meeting</p>
                <div className="bg-[#0d0d14] border border-white/10 rounded-xl p-4 min-h-[120px] flex flex-col justify-between">
                  {chatAsked && (
                    <motion.div
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="text-xs text-slate-300 leading-relaxed mb-3 bg-white/5 rounded-lg px-3 py-2"
                    >
                      🤖 {chatResponse}
                    </motion.div>
                  )}
                  {!chatAsked && (
                    <p className="text-xs text-slate-500 mb-3 italic">Try: "Who is responsible for the login issue?"</p>
                  )}
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={chatInput}
                      onChange={e => setChatInput(e.target.value)}
                      onKeyDown={e => e.key === 'Enter' && handleAsk()}
                      placeholder="Ask something about this meeting..."
                      className="flex-1 bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-xs text-slate-300 placeholder-slate-600 outline-none focus:border-violet-500/50 transition-colors"
                    />
                    <button
                      onClick={handleAsk}
                      className="bg-violet-600 hover:bg-violet-500 text-white p-2 rounded-lg transition-colors"
                    >
                      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                      </svg>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
