/* Tone Neuron — Faculty Demo Prototype Frontend */
const API = '';
const state = {
  view: 'overview',
  theme: localStorage.getItem('tn_studio_theme') || 'light',
  token: localStorage.getItem('tn_demo_token') || '',
  user: null,
  analysis: null,
  rewriteMode: 'Professional',
  cultures: [],
  activeCulture: 'United States',
  personas: [],
  activePersonaId: 'professor',
  scenarios: [],
  scenarioIndex: 0,
};

const $ = (s) => document.querySelector(s);
const $$ = (s) => Array.from(document.querySelectorAll(s));

function esc(str) {
  return String(str ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function toast(msg) {
  const el = $('#toast');
  el.textContent = msg;
  el.classList.remove('hidden');
  clearTimeout(toast._t);
  toast._t = setTimeout(() => el.classList.add('hidden'), 3200);
}

async function api(path, opts = {}) {
  const headers = { 'Content-Type': 'application/json', ...(opts.headers || {}) };
  if (state.token) headers.Authorization = `Bearer ${state.token}`;
  const res = await fetch(API + path, { ...opts, headers });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(err.detail || 'Request failed');
  }
  return res.json();
}

/* Theme & Navigation */
const symbols = {
  overview: 'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
  analyzer: 'M3 10V5a2 2 0 0 1 2-2h5m4 0h5a2 2 0 0 1 2 2v5M3 14v5a2 2 0 0 0 2 2h5m4 0h5a2 2 0 0 0 2-2v-5M6 12h3l2-4 2 8 2-4h3',
  email: 'M3 5h18v14H3z M3 6l9 7 9-7',
  meeting: 'M3 6h12v12H3z M15 10l6-4v12l-6-4',
  culture: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M2 12h20M12 2q-8 10 0 20 8-10 0-20',
  persona: 'M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21a8 6 0 0 1 16 0',
  coach: 'M3 5q5-2 9 1 4-3 9-1v15q-5-2-9 1-4-3-9-1z M12 6v15',
  analytics: 'M3 3v18h18 M8 16v-5m5 5V5m5 11V8',
  settings: 'M3 6h4m4 0h10M3 12h11m4 0h3M3 18h4m4 0h10 M7 4h4v4H7zM14 10h4v4h-4zM7 16h4v4H7z',
  architecture: 'M9 3h6v5H9zM3 16h6v5H3zM15 16h6v5h-6z M12 8v4M6 16v-4h12v4',
  presentation: 'M3 4h18v13H3z M12 17v4M8 21h8M10 8l5 2.5-5 2.5z',
  voice: 'M9 6a3 3 0 0 1 6 0v5a3 3 0 0 1-6 0z M5 10v1a7 7 0 0 0 14 0v-1M12 18v4',
  playground: 'M3 5h18v12H9l-6 4z M7 10h10m-10 3h6',
  protect: 'M12 2l8 3v6q0 7-8 11-8-4-8-11V5z M8 12l3 3 5-6',
  score: 'M3 18a10 10 0 1 1 18 0z M12 14l5-6',
  streak: 'M14 2L4 14h7l-1 8 10-12h-7z'
};

function addIcon(element, name) {
  element.insertAdjacentHTML('afterbegin', `<svg class="glyph" aria-hidden="true" viewBox="0 0 24 24"><path d="${symbols[name]}"/></svg>`);
}

function styleMetrics(group, icons) {
  $$(group + ' .kpi-card').forEach((card, index) => addIcon(card, icons[index]));
}

function applyTheme(theme) {
  state.theme = theme;
  document.documentElement.setAttribute('data-theme', theme);
  localStorage.setItem('tn_studio_theme', theme);
  $('#theme-toggle').textContent = theme === 'dark' ? 'Light mode' : 'Dark mode';
}

const VIEW_TITLES = {
  overview: 'Overview',
  analyzer: 'Tone analyzer',
  email: 'Email assistant',
  meeting: 'Meeting assistant',
  culture: 'Cultural context',
  persona: 'TonePersona',
  coach: 'Coaching',
  analytics: 'Analytics',
  settings: 'Settings',
  architecture: 'How it works',
  presentation: 'Presentation',
};

function switchView(view) {
  state.view = view;
  const mobileMenu = $('#mobile-menu');
  if (mobileMenu.getAttribute('aria-expanded') === 'true') {
    mobileMenu.setAttribute('aria-expanded', 'false');
    mobileMenu.focus();
  }
  window.scrollTo(0, 0);
  for (const button of $$('.nav-item')) {
    if (button.dataset.view === view) button.setAttribute('aria-current', 'page');
    else button.removeAttribute('aria-current');
  }
  $$('.view').forEach((v) => v.classList.toggle('active', v.id === `view-${view}`));
  $$('.nav-item').forEach((b) => b.classList.toggle('active', b.dataset.view === view));
  $('#page-title').textContent = VIEW_TITLES[view] || 'Tone Neuron';
  if (view === 'overview') loadOverview();
  if (view === 'email') loadEmails();
  if (view === 'meeting') loadMeeting();
  if (view === 'culture') loadCultures();
  if (view === 'persona') loadPersonas();
  if (view === 'coach') loadCoach();
  if (view === 'analytics') loadAnalytics();
  if (view === 'settings') loadSettings();
  if (view === 'architecture') loadArchitecture();
  if (view === 'presentation') loadPresentation();
}

/* Mascot Live Sync */
function updateMascotBanner(data) {
  if (!data) return;
  $('#mascot-state-label').textContent = data.state || 'idle';
  $('#mascot-msg-label').textContent = data.message || 'Ready.';
  const dot = $('#mascot-dot');
  dot.className = 'mascot-dot';
  if (data.risk_level === 'high' || data.state === 'warning') dot.classList.add('danger');
  else if (data.risk_level === 'medium' || data.state === 'concerned') dot.classList.add('warn');
}

function connectMascotWS() {
  const proto = location.protocol === 'https:' ? 'wss:' : 'ws:';
  try {
    const ws = new WebSocket(`${proto}//${location.host}/ws/mascot`);
    ws.onmessage = (ev) => {
      try {
        const data = JSON.parse(ev.data);
        if (data.type === 'mascot_state') updateMascotBanner(data);
      } catch {}
    };
    ws.onclose = () => setTimeout(connectMascotWS, 4000);
  } catch {}
}

/* Auth */
async function toggleDemoAuth() {
  if (state.user) {
    await api('/api/v1/auth/logout', { method: 'POST' });
    state.token = '';
    state.user = null;
    localStorage.removeItem('tn_demo_token');
    $('#auth-btn').textContent = 'Demo sign-in';
    toast('Signed out of demo account.');
  } else {
    const res = await api('/api/v1/auth/demo-login', { method: 'POST', body: JSON.stringify({}) });
    state.token = res.access_token;
    state.user = res.user;
    localStorage.setItem('tn_demo_token', state.token);
    $('#auth-btn').textContent = 'Sign out';
    $('#auth-btn').title = res.user.name;
    toast(`Signed in as ${res.user.email}`);
  }
  if (state.view === 'settings') loadSettings();
}

/* SVG Charts */
function renderLineChart(container, history) {
  if (!history || !history.length) {
    container.innerHTML = '<span class="muted">No history yet.</span>';
    return;
  }
  // Sample points give first-time visitors context without affecting session stats.
  const samples = [58, 63, 61, 68, 66, 71].map(score => ({score, label: 'Sample score', sample: true}));
  const points = [...samples, ...history].slice(-7);
  const firstLive = points.findIndex(p => !p.sample);
  const scores = points.map(p => p.score);
  const top = Math.min(100, Math.ceil((Math.max(...scores) + 2) / 5) * 5);
  const step = Math.ceil((top - Math.min(...scores) + 2) / 20) * 5;
  const y = score => (top - score) * 25 / step;
  const x = i => i * 100 / 6;
  const coords = points.map((p,i) => `${x(i)},${y(p.score)}`);
  const gradient = container.id + '-fill';
  container.innerHTML = `
    <div class="trend">
      <div class="plot">
        ${[0,1,2,3,4].map(i => `<div class="tick" style="top:${25*i}%"><span>${top-step*i}</span></div>`).join('')}
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <defs><linearGradient id="${gradient}" x2="0" y2="1">
            <stop stop-color="#589ce7" stop-opacity=".36"/><stop offset="1" stop-color="#589ce7" stop-opacity=".03"/>
          </linearGradient></defs>
          <polygon points="0,100 ${coords.join(' ')} 100,100" fill="url(#${gradient})"/>
          <polyline points="${coords.slice(0,firstLive+1).join(' ')}" stroke="#659ad1" stroke-dasharray="5 5"/>
          <polyline points="${coords.slice(firstLive).join(' ')}" stroke="var(--primary)"/>
        </svg>
        ${points.map((p,i) => `<button type="button" class="dot${p.sample?' sample':''}" style="left:${x(i)}%;top:${y(p.score)}%" aria-label="${esc(p.label)}, score ${p.score}"><b>${p.score}</b></button>`).join('')}
      </div>
      <div class="row-between"><span>${firstLive?'Dashed · Sample history':'Last 7 scores'}</span><strong>Now · ${scores[6]}/100</strong></div>
      <output></output>
    </div>`;
  function inspect(i) {
    const delta = scores[i] - scores[i-1];
    const change = i > firstLive ? ` (${delta > 0 ? '+' : ''}${delta} ${Math.abs(delta) === 1 ? 'pt' : 'pts'})` : '';
    container.querySelector('output').textContent = `${points[i].label} · ${scores[i]}/100${change}`;
  }
  container.querySelectorAll('.dot').forEach((button,i) => {
    button.onfocus = button.onclick = button.onmouseenter = () => inspect(i);
    button.onblur = button.onmouseleave = () => inspect(6);
  });
  inspect(6);
}

function renderBarChart(container, items) {
  if (!items || !items.length) {
    container.innerHTML = '<span class="muted">No mistakes recorded in this session yet.</span>';
    return;
  }
  const max = Math.max(...items.map((i) => i.count), 1);
  container.innerHTML = `<div style="width:100%;display:flex;flex-direction:column;gap:8px;">
    ${items.map((i) => `
      <div>
        <div class="row-between" style="font-size:12.5px;"><span>${esc(i.category)}</span><strong>${i.count}</strong></div>
        <div style="height:8px;background:var(--surface-2);border-radius:99px;overflow:hidden;margin-top:3px;">
          <div style="height:100%;width:${Math.round((i.count / max) * 100)}%;background:var(--primary);"></div>
        </div>
      </div>`).join('')}
  </div>`;
}

/* 1. Overview */
async function loadOverview() {
  const [ov, coach] = await Promise.all([api('/api/v1/demo/overview'), api('/api/v1/coach/dashboard')]);
  updateMascotBanner(ov.mascot);
  $('#overview-kpis').innerHTML = `
    <div class="kpi-card"><div class="kpi-label">Communication score</div><div class="kpi-value">${coach.score}<small> / 100</small></div></div>
    <div class="kpi-card"><div class="kpi-label">Messages analyzed</div><div class="kpi-value">${coach.messages_analyzed}</div></div>
    <div class="kpi-card"><div class="kpi-label">High-risk sends stopped</div><div class="kpi-value">${coach.high_risk_prevented}</div></div>
    <div class="kpi-card"><div class="kpi-label">XP and streak</div><div class="kpi-value">${coach.xp} XP · ${coach.streak_days}d</div></div>`;
  styleMetrics('#overview-kpis', ['score','playground','protect','streak']);
  renderLineChart($('#overview-chart'), coach.history);
  $('#overview-recent').innerHTML = ov.recent_analyses.length
    ? ov.recent_analyses.map((a) => `<div class="list-item"><div class="row-between"><strong>${esc(a.tone)}</strong><span class="badge badge-${a.risk_level}">${a.risk_level.toUpperCase()} (${a.risk_score})</span></div><div class="muted mt-4">${esc(a.text)}</div></div>`).join('')
    : '<div class="empty"><b>Ready for your first draft?</b><p class="muted">Analyze a message to see its tone and risk level here.</p></div>';
}

/* 2. Tone analyzer */
function renderHighlights(text, hits) {
  if (!hits || !hits.length) return esc(text);
  let out = '', cur = 0;
  for (const h of hits) {
    if (h.start < cur) continue;
    out += esc(text.slice(cur, h.start));
    out += `<mark class="hit-${h.severity}" title="${esc(h.category)}: ${esc(h.explanation)}">${esc(text.slice(h.start, h.end))}</mark>`;
    cur = h.end;
  }
  return out + esc(text.slice(cur));
}

function renderRewriteBox() {
  if (!state.analysis) return;
  const text = state.rewriteMode === 'Persona'
    ? state.analysis.persona_adaptation?.adapted_message
    : state.analysis.rewrites?.[state.rewriteMode];
  $('#analyzer-rewrite-text').textContent = text || '';
}

async function runAnalysis() {
  const text = $('#analyzer-input').value;
  if (!text.trim()) return toast('Please enter a message to analyze.');
  const res = await api('/api/v1/analyze', {
    method: 'POST',
    body: JSON.stringify({
      text,
      channel: 'analyzer',
      culture: $('#analyzer-culture').value || state.activeCulture,
      persona_id: $('#analyzer-persona').value || state.activePersonaId,
    }),
  });
  state.analysis = res;
  $('#analyzer-score').textContent = `${res.risk_score} / 100`;
  $('#analyzer-tone').textContent = res.tone_classification;
  $('#analyzer-emotion').textContent = res.emotional_tone;
  $('#analyzer-formality').textContent = res.formality;
  const badge = $('#analyzer-risk-badge');
  badge.className = `badge badge-${res.risk_level}`;
  badge.textContent = `${res.risk_level.toUpperCase()} RISK`;
  $('#analyzer-highlights').innerHTML = renderHighlights(text, res.hits);
  $('#analyzer-explanations').innerHTML = res.explanations.map((e) => `<li>${esc(e)}</li>`).join('');
  renderRewriteBox();
  $('#protect-status').textContent =
    res.risk_level === 'high' ? 'Protect Gate: High risk — sending held for user confirmation.'
      : res.risk_level === 'medium' ? 'Protect Gate: Medium risk — review suggested rewrite.'
      : 'Protect Gate: Low risk — safe to send.';
}

async function handleProtectDecision(decision) {
  if (!state.analysis) return toast('Analyze a message first.');
  const suggested = $('#analyzer-rewrite-text').textContent;
  let finalText = $('#analyzer-input').value;
  if (decision === 'apply_rewrite') {
    $('#analyzer-input').value = suggested;
    finalText = suggested;
  } else if (decision === 'edit_manual') {
    $('#analyzer-input').focus();
  }
  const res = await api('/api/v1/protect/decision', {
    method: 'POST',
    body: JSON.stringify({
      original_text: state.analysis.text,
      final_text: finalText,
      decision,
      risk_level: state.analysis.risk_level,
      channel: 'analyzer',
    }),
  });
  $('#protect-status').textContent = `Decision recorded: ${decision.replace('_', ' ')} (Coach Score: ${res.coach.score}/100, XP: ${res.coach.xp})`;
  toast(`Action: ${decision.replace('_', ' ')}`);
}

/* 3. Email Simulator */
async function loadEmails() {
  const res = await api('/api/v1/emails');
  $('#email-sent-list').innerHTML = res.emails.map((e) => `
    <div class="list-item">
      <div class="row-between"><strong>${esc(e.subject)}</strong><span class="badge badge-${e.risk_level}">${e.delivery_type} · ${e.risk_level}</span></div>
      <div class="muted">To: ${esc(e.recipient)} (${esc(e.recipient_email)})</div>
      <div class="mt-4">${esc(e.body)}</div>
    </div>`).join('');
}

async function sendEmail(confirmedOverride = false) {
  const [recipient, recipient_email, culture] = $('#email-recipient').value.split('|');
  const subject = $('#email-subject').value;
  const body = $('#email-body').value;
  if (!body.trim()) return toast('Enter an email message first.');
  const res = await api('/api/v1/emails/send', {
    method: 'POST',
    body: JSON.stringify({ recipient, recipient_email, subject, body, culture, confirmed_override: confirmedOverride }),
  });
  if (res.status === 'blocked_for_review') {
    $('#email-protect-gate').classList.remove('hidden');
    $('#email-protect-title').textContent = `Send Paused — ${res.analysis.risk_level.toUpperCase()} Risk (${res.analysis.risk_score}/100)`;
    $('#email-protect-reason').textContent = res.analysis.explanations[0] || '';
    $('#email-protect-suggestion').textContent = res.analysis.rewrites.Professional;
    toast('Send intercepted by Tone Neuron Protect!');
  } else {
    $('#email-protect-gate').classList.add('hidden');
    $('#email-body').value = '';
    toast('Simulated email delivered locally!');
    loadEmails();
  }
}

/* 4. Meeting Assistant */
async function loadMeeting() {
  const [ov, sum] = await Promise.all([api('/api/v1/meetings/overview'), api('/api/v1/meetings/summary')]);
  $('#meeting-participants').innerHTML = ov.participants.map((p) => `
    <div class="participant"><div class="avatar">${esc(p.initials)}</div><div><strong>${esc(p.name)}</strong><div class="muted">${esc(p.role)} · ${esc(p.culture)}</div></div></div>`).join('');
  $('#meeting-scenario-select').innerHTML = ov.scenarios.map((s) => `<option value="${esc(s.text)}">${esc(s.title)}</option>`).join('');
  $('#meeting-transcript').innerHTML = ov.transcript.length
    ? ov.transcript.map((t) => `<div class="list-item"><div class="row-between"><strong>${esc(t.speaker)}</strong><span class="badge badge-${t.risk_level}">${t.tone} (${t.risk_score})</span></div><div class="mt-4">${esc(t.text)}</div></div>`).join('')
    : '<div class="muted">No spoken lines yet. Enter a line or load a scenario.</div>';
  $('#meeting-avg-risk').textContent = `Avg Risk: ${sum.average_risk_score}`;
  $('#meeting-summary').innerHTML = `<strong>Meeting Summary:</strong> ${sum.total_utterances} utterances · High: ${sum.high_risk_count}, Medium: ${sum.medium_risk_count}, Low: ${sum.low_risk_count}.<br><span class="muted">${esc(sum.recommendation)}</span>`;
}

async function speakInMeeting() {
  const text = $('#meeting-input').value;
  if (!text.trim()) return toast('Enter a spoken sentence first.');
  const res = await api('/api/v1/meetings/utterance', {
    method: 'POST',
    body: JSON.stringify({ speaker: 'Alex (You)', text, culture: 'Japan' }),
  });
  $('#meeting-input').value = '';
  $('#meeting-whisper').innerHTML = `<strong>${esc(res.analysis.tone_classification)} (${res.analysis.risk_level.toUpperCase()})</strong><br>Private suggestion: <em>${esc(res.entry.private_suggestion)}</em>`;
  loadMeeting();
}

function startMicIfAvailable() {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) {
    $('#meeting-mic-status').textContent = 'Browser speech recognition unavailable offline; use text input above.';
    return;
  }
  const rec = new SR();
  rec.lang = 'en-US';
  $('#meeting-mic-status').textContent = 'Listening... speak now.';
  rec.onresult = (e) => {
    $('#meeting-input').value = e.results[0][0].transcript;
    $('#meeting-mic-status').textContent = 'Captured speech.';
  };
  rec.onerror = () => { $('#meeting-mic-status').textContent = 'Microphone unavailable; use text input.'; };
  rec.start();
}

/* 5. Cultural Intelligence */
async function loadCultures() {
  const res = await api('/api/v1/cultures');
  state.cultures = res.profiles;
  state.activeCulture = res.active_culture;
  $('#culture-active-badge').textContent = state.activeCulture;
  $('#culture-pills').innerHTML = res.profiles.map((p) => `<button class="culture-pill ${p.country === state.activeCulture ? 'active' : ''}" data-country="${esc(p.country)}">${esc(p.country)}</button>`).join('');
  $$('.culture-pill').forEach((btn) => btn.onclick = () => selectCultureProfile(btn.dataset.country));
  renderCultureDetails(state.activeCulture);
  populateSelectors();
}

function renderCultureDetails(country) {
  const p = state.cultures.find((c) => c.country === country) || state.cultures[0];
  if (!p) return;
  $('#culture-details').innerHTML = `
    <div><strong>Formality:</strong> ${esc(p.formality_preference)}</div>
    <div class="mt-4"><strong>Style:</strong> ${esc(p.communication_style)}</div>
    <div class="mt-4"><strong>Feedback:</strong> ${esc(p.feedback_recommendations)}</div>
    <div class="mt-8"><strong>Etiquette:</strong><ul class="bullet-list">${p.etiquette.map((e) => `<li>${esc(e)}</li>`).join('')}</ul></div>
    <div class="mt-8"><strong>Suggested Greetings:</strong><ul class="bullet-list">${p.suggested_greetings.map((g) => `<li>${esc(g)}</li>`).join('')}</ul></div>`;
}

async function selectCultureProfile(country) {
  state.activeCulture = country;
  await api('/api/v1/cultures/select', { method: 'POST', body: JSON.stringify({ culture: country }) });
  loadCultures();
}

/* 6. TonePersona */
async function loadPersonas() {
  const res = await api('/api/v1/personas');
  state.personas = res.personas;
  state.activePersonaId = res.active_persona_id;
  $('#persona-list').innerHTML = res.personas.map((p) => `
    <div class="list-item row-between">
      <div><strong>${esc(p.name)}</strong> (${esc(p.role)})<div class="muted">${esc(p.verbosity)} · ${esc(p.formality)} · ${esc(p.directness)} · ${esc(p.culture)}</div></div>
      <button class="btn btn-sm ${p.id === state.activePersonaId ? 'btn-primary' : 'btn-ghost'}" data-activate-persona="${esc(p.id)}">${p.id === state.activePersonaId ? 'Active' : 'Use'}</button>
    </div>`).join('');
  $$('[data-activate-persona]').forEach((b) => b.onclick = async () => {
    await api(`/api/v1/personas/${b.dataset.activatePersona}/activate`, { method: 'POST' });
    loadPersonas();
  });
  populateSelectors();
}

async function comparePersonas() {
  const text = $('#persona-compare-input').value;
  if (!state.personas.length) await loadPersonas();
  const results = await Promise.all(state.personas.map((p) => api('/api/v1/personas/adapt', { method: 'POST', body: JSON.stringify({ text, persona_id: p.id }) })));
  $('#persona-compare-results').innerHTML = results.map((r) => `
    <div class="list-item"><strong>${esc(r.persona.name)} (${esc(r.persona.culture)})</strong><div class="mt-4" style="white-space:pre-wrap">${esc(r.adaptation.adapted_message)}</div></div>`).join('');
}

/* 7 & 8. Coach & Analytics */
async function loadCoach() {
  const d = await api('/api/v1/coach/dashboard');
  $('#coach-kpis').innerHTML = `
    <div class="kpi-card"><div class="kpi-label">Communication score</div><div class="kpi-value">${d.score}/100</div></div>
    <div class="kpi-card"><div class="kpi-label">XP Earned</div><div class="kpi-value">${d.xp} XP</div></div>
    <div class="kpi-card"><div class="kpi-label">Learning Streak</div><div class="kpi-value">${d.streak_days} Days</div></div>
    <div class="kpi-card"><div class="kpi-label">Rewrites Applied</div><div class="kpi-value">${d.rewrites_applied}</div></div>`;
  styleMetrics('#coach-kpis', ['score','streak','analytics','analyzer']);
  $('#coach-recommendations').innerHTML = d.recommendations.map((r) => `<li>${esc(r)}</li>`).join('');
  $('#coach-tips').innerHTML = d.daily_tips.map((t) => `<li>${esc(t)}</li>`).join('');
  $('#coach-lessons').innerHTML = d.cultural_lessons.map((l) => `<div class="list-item row-between"><span>${esc(l.title)}</span><span class="badge">${esc(l.region)} · ${esc(l.duration)}</span></div>`).join('');
  $('#coach-exercises').innerHTML = d.exercises.map((ex) => {
    const done = d.completed_exercises.includes(ex.id);
    return `<div class="list-item">
      <div class="row-between"><strong>${esc(ex.title)}</strong><span class="badge">${done ? 'Completed' : `+${ex.xp} XP`}</span></div>
      <p class="muted mt-4">${esc(ex.prompt)}</p>
      <div class="list-stack mt-8">${ex.options.map((opt, idx) => `<button class="btn btn-sm btn-ghost" style="text-align:left" data-ex="${ex.id}" data-idx="${idx}">${esc(opt)}</button>`).join('')}</div>
    </div>`;
  }).join('');
  $$('[data-ex]').forEach((b) => b.onclick = async () => {
    const r = await api('/api/v1/coach/exercise/submit', { method: 'POST', body: JSON.stringify({ exercise_id: b.dataset.ex, selected_index: Number(b.dataset.idx) }) });
    toast(r.correct ? `Correct! ${r.explanation}` : `Try again: ${r.explanation}`);
    loadCoach();
  });
}

async function loadAnalytics() {
  const d = await api('/api/v1/coach/dashboard');
  renderBarChart($('#analytics-mistakes-chart'), d.common_mistakes);
  renderLineChart($('#analytics-history-chart'), d.history);
}

/* 9. Settings */
async function loadSettings() {
  const h = await api('/api/v1/demo/health');
  $('#settings-health').innerHTML = Object.entries(h).map(([k, v]) => `<div class="list-item row-between"><span>${esc(k)}</span><strong>${esc(v)}</strong></div>`).join('');
  $('#settings-auth-status').textContent = state.user ? `Signed in as ${state.user.name} (${state.user.email})` : 'Not signed in (click Demo sign-in in top bar).';
}

/* Architecture */
async function loadArchitecture() {
  const res = await api('/api/v1/pipeline/events');
  const latest = res.events[0];
  const stages = latest ? latest.stages : [
    { label: 'User Communication', detail: 'Gmail / Meeting / Text' },
    { label: 'Input Capture', detail: 'Normalized text' },
    { label: 'Intelligence Engine', detail: 'Rule-based Demo Engine' },
    { label: 'Tone Detection', detail: '8 risk categories' },
    { label: 'Cultural Context Analysis', detail: '7 cultural profiles' },
    { label: 'Risk Assessment', detail: 'Low / Medium / High' },
    { label: 'Protect or Coach', detail: 'User-controlled gate' },
    { label: 'Mascot Notification', detail: 'WebSocket live sync' },
    { label: 'User Decision', detail: 'Apply / Edit / Send / Cancel' },
    { label: 'Communication History', detail: 'Local JSON persistence' },
  ];
  $('#pipeline-flow').innerHTML = stages.map((s, i) => `<div class="stage-node ${latest ? 'lit' : ''}" style="transition-delay:${i * 40}ms"><strong>${i + 1}. ${esc(s.label)}</strong><span>${esc(s.detail)}</span></div>`).join('');
}

/* Presentation Mode */
async function loadPresentation() {
  if (!state.scenarios.length) {
    const res = await api('/api/v1/demo/scenarios');
    state.scenarios = res.scenarios;
  }
  const s = state.scenarios[state.scenarioIndex];
  if (!s) return;
  $('#pres-title').textContent = s.title;
  $('#pres-points').innerHTML = s.talking_points.map((p) => `<li>${esc(p)}</li>`).join('');
  $('#pres-input').value = s.sample_text;
  $('#pres-output').innerHTML = '';
}

async function runPresentationScenario() {
  const s = state.scenarios[state.scenarioIndex];
  const text = $('#pres-input').value;
  const res = await api('/api/v1/analyze', {
    method: 'POST',
    body: JSON.stringify({ text, channel: s.channel, culture: s.culture, persona_id: s.persona_id }),
  });
  $('#pres-output').innerHTML = `
    <div class="list-item">
      <div class="row-between"><strong>${esc(res.tone_classification)}</strong><span class="badge badge-${res.risk_level}">${res.risk_level.toUpperCase()} (${res.risk_score}/100)</span></div>
      <div class="mt-8"><strong>Professional Rewrite:</strong><div class="rewrite-box mt-4">${esc(res.rewrites.Professional)}</div></div>
      <div class="mt-8"><strong>TonePersona (${esc(res.persona_adaptation?.applied_persona)}):</strong><div class="rewrite-box mt-4">${esc(res.persona_adaptation?.adapted_message)}</div></div>
    </div>`;
}

function populateSelectors() {
  if (state.cultures.length) {
    $('#analyzer-culture').innerHTML = state.cultures.map((c) => `<option ${c.country === state.activeCulture ? 'selected' : ''}>${esc(c.country)}</option>`).join('');
  }
  if (state.personas.length) {
    $('#analyzer-persona').innerHTML = state.personas.map((p) => `<option value="${esc(p.id)}" ${p.id === state.activePersonaId ? 'selected' : ''}>${esc(p.name)}</option>`).join('');
  }
}

/* Wire Events */
document.addEventListener('DOMContentLoaded', async () => {
  applyTheme(state.theme);
  const menu = $('#mobile-menu');
  menu.onclick = () => menu.setAttribute('aria-expanded', String(menu.getAttribute('aria-expanded') !== 'true'));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
      menu.setAttribute('aria-expanded', 'false');
      menu.focus();
    }
  });
  for (const item of $$('.nav-item, .quick-tile')) addIcon(item, item.dataset.view || item.dataset.jump);
  for (const link of $$('.studio-link')) addIcon(link, link.hash === '#voice' ? 'voice' : 'playground');
  $('.nav-item.active').setAttribute('aria-current', 'page');
  $$('.nav-item').forEach((b) => b.onclick = () => switchView(b.dataset.view));
  $$('[data-jump]').forEach((b) => b.onclick = () => switchView(b.dataset.jump));
  $('#theme-toggle').onclick = () => applyTheme(state.theme === 'dark' ? 'light' : 'dark');
  $('#auth-btn').onclick = toggleDemoAuth;
  $('#start-presentation-btn').onclick = () => switchView('presentation');

  $('#analyzer-run').onclick = runAnalysis;
  $('#analyzer-sample').onclick = () => { $('#analyzer-input').value = 'Your work is terrible. Fix it immediately.'; runAnalysis(); };
  $$('#rewrite-tabs .tab').forEach((t) => t.onclick = () => {
    $$('#rewrite-tabs .tab').forEach((x) => x.classList.toggle('active', x === t));
    state.rewriteMode = t.dataset.mode;
    renderRewriteBox();
  });
  $('#btn-apply-rewrite').onclick = () => handleProtectDecision('apply_rewrite');
  $('#btn-edit-manual').onclick = () => handleProtectDecision('edit_manual');
  $('#btn-send-anyway').onclick = () => handleProtectDecision('send_anyway');
  $('#btn-cancel-send').onclick = () => handleProtectDecision('cancel');

  $('#email-load-risky').onclick = () => {
    $('#email-subject').value = 'Urgent: Assignment Feedback';
    $('#email-body').value = 'Your work is terrible. Fix it immediately.';
  };
  $('#email-analyze-btn').onclick = async () => {
    if (!$('#email-body').value.trim()) return toast('Write an email first.');
    const r = await api('/api/v1/analyze', { method: 'POST', body: JSON.stringify({ text: $('#email-body').value, channel: 'email_simulator' }) });
    toast(`Tone: ${r.tone_classification} (${r.risk_level.toUpperCase()} ${r.risk_score}/100)`);
  };
  $('#email-send-btn').onclick = () => sendEmail(false);
  $('#email-apply-rewrite').onclick = () => { $('#email-body').value = $('#email-protect-suggestion').textContent; $('#email-protect-gate').classList.add('hidden'); toast('Rewrite applied. Click Send Email to deliver.'); };
  $('#email-edit-manual').onclick = () => { $('#email-protect-gate').classList.add('hidden'); $('#email-body').focus(); };
  $('#email-send-anyway').onclick = () => sendEmail(true);
  $('#email-cancel-send').onclick = () => { $('#email-protect-gate').classList.add('hidden'); toast('Sending cancelled.'); };

  $('#meeting-load-scenario').onclick = () => { $('#meeting-input').value = $('#meeting-scenario-select').value; };
  $('#meeting-send-btn').onclick = speakInMeeting;
  $('#meeting-mic-btn').onclick = startMicIfAvailable;
  $('#meeting-clear-btn').onclick = async () => { await api('/api/v1/meetings/clear', { method: 'POST' }); loadMeeting(); };

  $('#save-culture-btn').onclick = async () => {
    const directness = $('#override-directness').value;
    const formality = $('#override-formality').value;
    const override = (directness || formality) ? { directness: directness || undefined, formality: formality || undefined } : null;
    await api('/api/v1/cultures/select', { method: 'POST', body: JSON.stringify({ culture: state.activeCulture, override }) });
    toast('Cultural settings saved!');
  };
  $('#culture-test-btn').onclick = async () => {
    if (!$('#culture-test-input').value.trim()) return toast('Enter a message to compare.');
    const r = await api('/api/v1/analyze', { method: 'POST', body: JSON.stringify({ text: $('#culture-test-input').value, culture: state.activeCulture, channel: 'culture' }) });
    $('#culture-test-output').textContent = r.persona_adaptation?.adapted_message || r.rewrites.Professional;
  };

  $('#create-persona-btn').onclick = async () => {
    await api('/api/v1/personas', {
      method: 'POST',
      body: JSON.stringify({
        name: $('#new-persona-name').value || 'Custom Persona',
        role: $('#new-persona-role').value || 'Colleague',
        verbosity: $('#new-persona-verbosity').value,
        formality: $('#new-persona-formality').value,
        directness: $('#new-persona-directness').value,
        culture: $('#new-persona-culture').value,
      }),
    });
    toast('Persona saved!');
    loadPersonas();
  };
  $('#persona-compare-btn').onclick = comparePersonas;

  $('#reset-demo-btn').onclick = async () => { await api('/api/v1/demo/reset', { method: 'POST' }); toast('Demo state reset!'); loadOverview(); };
  $('#settings-refresh-btn').onclick = loadSettings;
  $('#arch-trigger-btn').onclick = async () => {
    await api('/api/v1/analyze', { method: 'POST', body: JSON.stringify({ text: 'Your work is terrible. Fix it immediately.', channel: 'architecture_trace' }) });
    loadArchitecture();
    toast('Live pipeline trace captured!');
  };

  $('#pres-prev').onclick = () => { state.scenarioIndex = (state.scenarioIndex - 1 + state.scenarios.length) % state.scenarios.length; loadPresentation(); };
  $('#pres-next').onclick = () => { state.scenarioIndex = (state.scenarioIndex + 1) % state.scenarios.length; loadPresentation(); };
  $('#pres-run-btn').onclick = runPresentationScenario;
  $('#pres-open-module-btn').onclick = () => { const s = state.scenarios[state.scenarioIndex]; if (s) switchView(s.target_view); };
  $('#pres-fullscreen').onclick = () => { if (!document.fullscreenElement) document.documentElement.requestFullscreen?.(); else document.exitFullscreen?.(); };
  $('#pres-reset').onclick = async () => { await api('/api/v1/demo/reset', { method: 'POST' }); state.scenarioIndex = 0; loadPresentation(); toast('Presentation reset!'); };

  connectMascotWS();
  await Promise.all([loadOverview(), loadCultures(), loadPersonas()]);
});
