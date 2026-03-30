const axios = require('axios');

const OPENROUTER_API_URL = 'https://openrouter.ai/api/v1/chat/completions';

const HEADERS = () => ({
  Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
  'Content-Type': 'application/json',
  'HTTP-Referer': 'https://meeting-insight-ai.local',
  'X-Title': 'Meeting Insight AI',
});

async function callLLM(messages, temperature = 0.3) {
  const response = await axios.post(
    OPENROUTER_API_URL,
    { model: 'openai/gpt-3.5-turbo', messages, temperature },
    { headers: HEADERS() }
  );
  return response.data.choices[0].message.content.trim();
}

function parseJSON(content) {
  const jsonStr = content.replace(/^```(?:json)?\n?/, '').replace(/\n?```$/, '').trim();
  return JSON.parse(jsonStr);
}

// ── 1. Analyze transcript ────────────────────────────────────────────────────
exports.analyzeTranscript = async (transcript) => {
  const content = await callLLM([
    {
      role: 'system',
      content: `You are a meeting analysis assistant. Analyze the meeting transcript and return a JSON object with exactly these fields:
{
  "summary": "concise summary of the meeting",
  "sentiment": "positive | neutral | negative",
  "action_items": [
    { "task": "task description", "owner": "person name or null", "deadline": "date string or null", "priority": "high | medium | low" }
  ],
  "risks": [
    { "description": "risk description" }
  ]
}
Respond with valid JSON only, no extra text.`,
    },
    { role: 'user', content: `Meeting transcript:\n\n${transcript}` },
  ]);

  let parsed;
  try { parsed = parseJSON(content); }
  catch { throw new Error(`Failed to parse AI response as JSON: ${content.slice(0, 200)}`); }

  if (!parsed.summary || !parsed.sentiment) throw new Error('AI response missing required fields');

  return {
    summary: String(parsed.summary),
    sentiment: ['positive', 'neutral', 'negative'].includes(parsed.sentiment) ? parsed.sentiment : 'neutral',
    action_items: Array.isArray(parsed.action_items) ? parsed.action_items : [],
    risks: Array.isArray(parsed.risks) ? parsed.risks : [],
  };
};

// ── 2. Generate AI suggestions ───────────────────────────────────────────────
exports.generateSuggestions = async (summary, actionItems, risks) => {
  const context = `
Meeting Summary: ${summary}
Action Items: ${actionItems.map((a) => `- ${a.task} (owner: ${a.owner || 'unassigned'}, priority: ${a.priority})`).join('\n')}
Risks: ${risks.map((r) => `- ${r.description}`).join('\n')}
  `.trim();

  const content = await callLLM([
    {
      role: 'system',
      content: `You are a strategic meeting advisor. Based on the meeting context provided, return a JSON array of actionable suggestions. Each suggestion must have:
{
  "category": "prioritization | risk_mitigation | communication | process | follow_up",
  "title": "short title",
  "suggestion": "specific actionable recommendation (1-2 sentences)"
}
Return 3-5 suggestions as a JSON array. No extra text.`,
    },
    { role: 'user', content: context },
  ], 0.5);

  try {
    const parsed = parseJSON(content);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

// ── 3. Chat with meeting ─────────────────────────────────────────────────────
exports.chatWithMeeting = async (question, meeting) => {
  const context = `
Meeting Summary: ${meeting.summary}
Sentiment: ${meeting.sentiment}
Action Items:
${(meeting.action_items || []).map((a) => `- Task: "${a.task}" | Owner: ${a.owner || 'unassigned'} | Deadline: ${a.deadline || 'none'} | Priority: ${a.priority} | Status: ${a.status}`).join('\n')}
Risks:
${(meeting.risks || []).map((r) => `- ${r.description}`).join('\n')}
Full Transcript:
${meeting.transcript}
  `.trim();

  const answer = await callLLM([
    {
      role: 'system',
      content: `You are a helpful meeting assistant. Answer questions about the meeting based ONLY on the provided meeting data. Be concise and specific. If the answer is not in the meeting data, say so clearly.`,
    },
    { role: 'user', content: `Meeting data:\n${context}\n\nQuestion: ${question}` },
  ], 0.4);

  return answer;
};
