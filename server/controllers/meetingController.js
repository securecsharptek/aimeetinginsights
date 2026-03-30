const { validationResult } = require('express-validator');
const pool = require('../config/db');
const { analyzeTranscript, generateSuggestions, chatWithMeeting } = require('../services/openrouter');

// ── Process new meeting ──────────────────────────────────────────────────────
exports.processMeeting = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  const { transcript } = req.body;
  const userId = req.user.userId;

  try {
    const analysis = await analyzeTranscript(transcript);
    const suggestions = await generateSuggestions(analysis.summary, analysis.action_items, analysis.risks);

    const meetingResult = await pool.query(
      `INSERT INTO meetings (user_id, transcript, summary, sentiment, suggestions)
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [userId, transcript, analysis.summary, analysis.sentiment, JSON.stringify(suggestions)]
    );
    const meeting = meetingResult.rows[0];

    if (Array.isArray(analysis.action_items)) {
      for (const item of analysis.action_items) {
        await pool.query(
          `INSERT INTO action_items (meeting_id, task, owner, deadline, priority, status)
           VALUES ($1, $2, $3, $4, $5, 'pending')`,
          [meeting.id, item.task, item.owner || null, item.deadline || null, item.priority || 'medium']
        );
      }
    }

    if (Array.isArray(analysis.risks)) {
      for (const risk of analysis.risks) {
        await pool.query(
          `INSERT INTO risks (meeting_id, description) VALUES ($1, $2)`,
          [meeting.id, risk.description || risk]
        );
      }
    }

    const full = await getMeetingById(meeting.id);
    res.status(201).json(full);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message || 'Server error' });
  }
};

// ── List meetings ────────────────────────────────────────────────────────────
exports.getMeetings = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, summary, sentiment, created_at FROM meetings
       WHERE user_id = $1 ORDER BY created_at DESC`,
      [req.user.userId]
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};

// ── Get single meeting ───────────────────────────────────────────────────────
exports.getMeeting = async (req, res) => {
  try {
    const meeting = await getMeetingById(req.params.id);
    if (!meeting) return res.status(404).json({ error: 'Meeting not found' });
    if (meeting.user_id !== req.user.userId) return res.status(403).json({ error: 'Forbidden' });
    res.json(meeting);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};

// ── Update action item (status + reminder) ───────────────────────────────────
exports.updateActionItem = async (req, res) => {
  const { id, itemId } = req.params;
  const { status, reminder_date } = req.body;

  const VALID_STATUSES = ['pending', 'in_progress', 'done'];
  if (status && !VALID_STATUSES.includes(status)) {
    return res.status(400).json({ error: 'Invalid status' });
  }

  try {
    // Verify meeting belongs to user
    const meetingCheck = await pool.query(
      'SELECT id FROM meetings WHERE id = $1 AND user_id = $2',
      [id, req.user.userId]
    );
    if (!meetingCheck.rows.length) return res.status(403).json({ error: 'Forbidden' });

    const fields = [];
    const values = [];
    let idx = 1;

    if (status !== undefined) { fields.push(`status = $${idx++}`); values.push(status); }
    if (reminder_date !== undefined) { fields.push(`reminder_date = $${idx++}`); values.push(reminder_date || null); }

    if (!fields.length) return res.status(400).json({ error: 'Nothing to update' });

    values.push(itemId, id);
    const result = await pool.query(
      `UPDATE action_items SET ${fields.join(', ')}
       WHERE id = $${idx++} AND meeting_id = $${idx} RETURNING *`,
      values
    );

    if (!result.rows.length) return res.status(404).json({ error: 'Action item not found' });
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};

// ── Regenerate suggestions for an existing meeting ───────────────────────────
exports.regenerateSuggestions = async (req, res) => {
  try {
    const meeting = await getMeetingById(req.params.id);
    if (!meeting) return res.status(404).json({ error: 'Meeting not found' });
    if (meeting.user_id !== req.user.userId) return res.status(403).json({ error: 'Forbidden' });

    const suggestions = await generateSuggestions(meeting.summary, meeting.action_items, meeting.risks);

    await pool.query(
      'UPDATE meetings SET suggestions = $1 WHERE id = $2',
      [JSON.stringify(suggestions), meeting.id]
    );

    res.json({ suggestions });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message || 'Server error' });
  }
};

// ── Chat with meeting ────────────────────────────────────────────────────────
exports.chatMeeting = async (req, res) => {
  const { question } = req.body;
  if (!question?.trim()) return res.status(400).json({ error: 'Question is required' });

  try {
    const meeting = await getMeetingById(req.params.id);
    if (!meeting) return res.status(404).json({ error: 'Meeting not found' });
    if (meeting.user_id !== req.user.userId) return res.status(403).json({ error: 'Forbidden' });

    const answer = await chatWithMeeting(question, meeting);
    res.json({ answer });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message || 'Server error' });
  }
};

// ── Internal helper ──────────────────────────────────────────────────────────
async function getMeetingById(id) {
  const meetingResult = await pool.query('SELECT * FROM meetings WHERE id = $1', [id]);
  const meeting = meetingResult.rows[0];
  if (!meeting) return null;

  const actionItems = await pool.query(
    'SELECT * FROM action_items WHERE meeting_id = $1 ORDER BY id',
    [id]
  );
  const risks = await pool.query(
    'SELECT * FROM risks WHERE meeting_id = $1 ORDER BY id',
    [id]
  );

  return {
    ...meeting,
    suggestions: meeting.suggestions || [],
    action_items: actionItems.rows,
    risks: risks.rows,
  };
}
