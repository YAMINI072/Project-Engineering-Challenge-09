require('dotenv').config();
const express = require('express');
const cors = require('cors');
const db = require('./db');

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(cors());
app.use(express.json());

const selectAll = db.prepare('SELECT * FROM study_sessions ORDER BY studied_at DESC, id DESC');
const selectOne = db.prepare('SELECT * FROM study_sessions WHERE id = ?');
const insertSession = db.prepare(`INSERT INTO study_sessions (topic, minutes, confidence, notes, studied_at)
  VALUES (@topic, @minutes, @confidence, @notes, @studied_at)`);
const updateSession = db.prepare(`UPDATE study_sessions SET topic=@topic, minutes=@minutes,
  confidence=@confidence, notes=@notes, studied_at=@studied_at WHERE id=@id`);
const deleteSession = db.prepare('DELETE FROM study_sessions WHERE id = ?');

function validateSession(input) {
  const topic = typeof input.topic === 'string' ? input.topic.trim() : '';
  const minutes = Number(input.minutes);
  const confidence = Number(input.confidence);
  const notes = typeof input.notes === 'string' ? input.notes.trim() : '';
  const studied_at = typeof input.studied_at === 'string' && input.studied_at ? input.studied_at : new Date().toISOString();
  if (topic.length < 2) return { error: 'Topic must be at least 2 characters.' };
  if (!Number.isInteger(minutes) || minutes < 1 || minutes > 1440) return { error: 'Minutes must be a whole number from 1 to 1440.' };
  if (!Number.isInteger(confidence) || confidence < 1 || confidence > 5) return { error: 'Confidence must be a whole number from 1 to 5.' };
  return { value: { topic, minutes, confidence, notes, studied_at } };
}

app.get('/health', (_req, res) => res.json({ status: 'ok' }));
app.get('/sessions', (_req, res) => res.json(selectAll.all()));
app.post('/sessions', (req, res) => {
  const result = validateSession(req.body || {});
  if (result.error) return res.status(400).json({ error: result.error });
  const info = insertSession.run(result.value);
  return res.status(201).json(selectOne.get(info.lastInsertRowid));
});
app.put('/sessions/:id', (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) return res.status(400).json({ error: 'Invalid session id.' });
  if (!selectOne.get(id)) return res.status(404).json({ error: 'Study session not found.' });
  const result = validateSession(req.body || {});
  if (result.error) return res.status(400).json({ error: result.error });
  updateSession.run({ id, ...result.value });
  return res.json(selectOne.get(id));
});
app.delete('/sessions/:id', (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) return res.status(400).json({ error: 'Invalid session id.' });
  const info = deleteSession.run(id);
  if (!info.changes) return res.status(404).json({ error: 'Study session not found.' });
  return res.status(204).send();
});
app.use((_req, res) => res.status(404).json({ error: 'Route not found.' }));
if (require.main === module) app.listen(PORT, () => console.log(`Study Sprint API listening on port ${PORT}`));
module.exports = { app, validateSession };
