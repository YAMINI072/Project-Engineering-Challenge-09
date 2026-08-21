const BACKEND_URL = (window.APP_CONFIG && window.APP_CONFIG.BACKEND_URL) || 'http://localhost:3000';
const form = document.querySelector('#sessionForm');
const list = document.querySelector('#sessionList');
const statusEl = document.querySelector('#status');
const countEl = document.querySelector('#sessionCount');
const totalMinutesEl = document.querySelector('#totalMinutes');
const formTitle = document.querySelector('#formTitle');
const submitButton = document.querySelector('#submitButton');
const cancelButton = document.querySelector('#cancelButton');
let editingId = null;
let sessions = [];

function setStatus(message, error = false) { statusEl.textContent = message; statusEl.className = `status${error ? ' error' : ''}`; }
function escapeHtml(value) { return String(value).replace(/[&<>'"]/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#039;', '"': '&quot;' }[char])); }
function formatDate(value) { return new Date(value).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }); }
function render() {
  countEl.textContent = `${sessions.length} ${sessions.length === 1 ? 'entry' : 'entries'}`;
  totalMinutesEl.textContent = sessions.reduce((sum, session) => sum + session.minutes, 0);
  if (!sessions.length) { list.innerHTML = '<div class="empty">No sessions yet. Your next breakthrough can start here.</div>'; return; }
  list.innerHTML = sessions.map(session => `<article class="session-card"><div class="session-meta"><span class="session-topic">${escapeHtml(session.topic)}</span><span class="session-date">${formatDate(session.studied_at)}</span></div><div class="session-details"><span class="pill">${session.minutes} min</span><span class="pill">Confidence ${session.confidence}/5</span></div>${session.notes ? `<p class="note">${escapeHtml(session.notes)}</p>` : ''}<div class="card-actions"><button data-edit="${session.id}">Edit entry</button><button class="delete" data-delete="${session.id}">Delete</button></div></article>`).join('');
}
async function api(path, options = {}) { const response = await fetch(`${BACKEND_URL}${path}`, { headers: { 'Content-Type': 'application/json' }, ...options }); if (!response.ok) { const body = await response.json().catch(() => ({})); throw new Error(body.error || 'The API returned an error.'); } return response.status === 204 ? null : response.json(); }
async function loadSessions() { setStatus('Loading your history…'); try { sessions = await api('/sessions'); render(); setStatus('Your history is up to date.'); } catch (error) { setStatus(`Could not connect to the backend. ${error.message}`, true); } }
function resetForm() { editingId = null; form.reset(); document.querySelector('#confidence').value = '3'; formTitle.textContent = 'Log a study session'; submitButton.innerHTML = 'Save session <span>→</span>'; cancelButton.classList.add('hidden'); }
function startEdit(session) { if (!session) return; editingId = session.id; document.querySelector('#topic').value = session.topic; document.querySelector('#minutes').value = session.minutes; document.querySelector('#confidence').value = session.confidence; document.querySelector('#notes').value = session.notes; formTitle.textContent = 'Update your session'; submitButton.innerHTML = 'Save changes <span>→</span>'; cancelButton.classList.remove('hidden'); document.querySelector('#topic').focus(); }
form.addEventListener('submit', async event => { event.preventDefault(); const data = { topic: document.querySelector('#topic').value, minutes: document.querySelector('#minutes').value, confidence: document.querySelector('#confidence').value, notes: document.querySelector('#notes').value, studied_at: new Date().toISOString() }; submitButton.disabled = true; setStatus(editingId ? 'Updating your entry…' : 'Saving your session…'); try { const saved = await api(editingId ? `/sessions/${editingId}` : '/sessions', { method: editingId ? 'PUT' : 'POST', body: JSON.stringify(data) }); if (editingId) sessions = sessions.map(item => item.id === saved.id ? saved : item); else sessions = [saved, ...sessions]; render(); resetForm(); setStatus('Saved. Your future self will thank you.'); } catch (error) { setStatus(error.message, true); } finally { submitButton.disabled = false; } });
cancelButton.addEventListener('click', resetForm);
list.addEventListener('click', async event => { const editId = event.target.dataset.edit; const deleteId = event.target.dataset.delete; if (editId) startEdit(sessions.find(session => session.id === Number(editId))); if (deleteId) { if (!window.confirm('Delete this study session?')) return; try { setStatus('Deleting entry…'); await api(`/sessions/${deleteId}`, { method: 'DELETE' }); sessions = sessions.filter(session => session.id !== Number(deleteId)); render(); setStatus('Entry deleted.'); } catch (error) { setStatus(error.message, true); } } });
loadSessions();
