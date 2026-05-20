// ── ui.js — Particles, Visualizer, Clock, System Log ──

// ═══════════════════════════════════════════════
// PARTICLE BACKGROUND
// ═══════════════════════════════════════════════
(function initParticles() {
  const canvas = document.getElementById('particleCanvas');
  const ctx = canvas.getContext('2d');
  let particles = [];

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  for (let i = 0; i < 80; i++) {
    particles.push({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      r: Math.random() * 1.5 + 0.3,
      vx: (Math.random() - 0.5) * 0.3,
      vy: (Math.random() - 0.5) * 0.3,
      alpha: Math.random() * 0.5 + 0.1
    });
  }

  function drawParticles() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const accent = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#00d4ff';

    particles.forEach(p => {
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0) p.x = canvas.width;
      if (p.x > canvas.width) p.x = 0;
      if (p.y < 0) p.y = canvas.height;
      if (p.y > canvas.height) p.y = 0;

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(0,212,255,${p.alpha})`;
      ctx.fill();
    });

    // Draw faint connections
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 100) {
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = `rgba(0,212,255,${0.04 * (1 - dist / 100)})`;
          ctx.stroke();
        }
      }
    }
    requestAnimationFrame(drawParticles);
  }
  drawParticles();
})();


// ═══════════════════════════════════════════════
// AUDIO VISUALIZER
// ═══════════════════════════════════════════════
let analyserNode = null;
let visualizerRunning = false;

function initVisualizer(stream) {
  const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  const source = audioCtx.createMediaStreamSource(stream);
  analyserNode = audioCtx.createAnalyser();
  analyserNode.fftSize = 128;
  source.connect(analyserNode);

  const canvas = document.getElementById('visualizerCanvas');
  const ctx = canvas.getContext('2d');
  const bufferLength = analyserNode.frequencyBinCount;
  const dataArray = new Uint8Array(bufferLength);

  canvas.width = canvas.offsetWidth * window.devicePixelRatio;
  canvas.height = canvas.offsetHeight * window.devicePixelRatio;
  ctx.scale(window.devicePixelRatio, window.devicePixelRatio);

  const W = canvas.offsetWidth;
  const H = canvas.offsetHeight;
  const barW = (W / bufferLength) * 1.8;

  visualizerRunning = true;

  function draw() {
    if (!visualizerRunning) return;
    requestAnimationFrame(draw);
    analyserNode.getByteFrequencyData(dataArray);
    ctx.clearRect(0, 0, W, H);

    let x = 0;
    for (let i = 0; i < bufferLength; i++) {
      const barH = (dataArray[i] / 255) * H;
      const hue = (i / bufferLength) * 60 + 180; // cyan-blue range
      ctx.fillStyle = `hsla(${hue}, 100%, 60%, 0.9)`;
      ctx.fillRect(x, H - barH, barW - 1, barH);
      x += barW;
    }

    // Peak frequency
    const maxIdx = dataArray.indexOf(Math.max(...dataArray));
    const freq = Math.round((maxIdx / bufferLength) * 8000);
    const freqEl = document.getElementById('freqInfo');
    if (freqEl) freqEl.textContent = freq + ' Hz';
  }
  draw();
}

function stopVisualizer() {
  visualizerRunning = false;
  analyserNode = null;
  const canvas = document.getElementById('visualizerCanvas');
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  const freqEl = document.getElementById('freqInfo');
  if (freqEl) freqEl.textContent = '0 Hz';
}

// Idle visualizer (fake bars when not listening)
(function idleVisualizer() {
  const canvas = document.getElementById('visualizerCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let frame = 0;

  function drawIdle() {
    if (visualizerRunning) { requestAnimationFrame(drawIdle); return; }
    const W = canvas.offsetWidth; const H = canvas.offsetHeight;
    ctx.clearRect(0, 0, W, H);
    const bars = 32;
    const bw = W / bars;
    for (let i = 0; i < bars; i++) {
      const h = (Math.sin(frame * 0.04 + i * 0.5) * 0.15 + 0.18) * H;
      ctx.fillStyle = `rgba(0,212,255,0.12)`;
      ctx.fillRect(i * bw, H - h, bw - 1, h);
    }
    frame++;
    requestAnimationFrame(drawIdle);
  }
  drawIdle();
})();


// ═══════════════════════════════════════════════
// CLOCK
// ═══════════════════════════════════════════════
function updateClock() {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2,'0');
  const mm = String(now.getMinutes()).padStart(2,'0');
  const ss = String(now.getSeconds()).padStart(2,'0');
  document.getElementById('clockTime').textContent = `${hh}:${mm}:${ss}`;
  document.getElementById('tickerTime').textContent = `${hh}:${mm}:${ss}`;

  const days = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  document.getElementById('clockDate').textContent =
    `${days[now.getDay()]}, ${now.getDate()} ${months[now.getMonth()]} ${now.getFullYear()}`;

  // Greeting
  const greet = now.getHours() < 12 ? 'morning' : now.getHours() < 17 ? 'afternoon' : 'evening';
  const greetEl = document.getElementById('greetTime');
  if (greetEl) greetEl.textContent = greet;
}
setInterval(updateClock, 1000);
updateClock();


// ═══════════════════════════════════════════════
// SYSTEM STATS (animated random fluctuation)
// ═══════════════════════════════════════════════
const statTargets = { neural: 87, power: 94, signal: 72, memory: 58 };
function updateStats() {
  ['neural','power','signal','memory'].forEach(key => {
    const delta = (Math.random() - 0.5) * 4;
    statTargets[key] = Math.max(20, Math.min(99, statTargets[key] + delta));
    const val = Math.round(statTargets[key]);
    const bar = document.getElementById(key + 'Bar');
    const valEl = document.getElementById(key + 'Val');
    if (bar) bar.style.width = val + '%';
    if (valEl) valEl.textContent = val + '%';
  });
}
setInterval(updateStats, 2000);


// ═══════════════════════════════════════════════
// SYSTEM LOG
// ═══════════════════════════════════════════════
function sysLog(msg, type = 'info') {
  const list = document.getElementById('syslogList');
  if (!list) return;
  const now = new Date();
  const t = `${String(now.getHours()).padStart(2,'0')}:${String(now.getMinutes()).padStart(2,'0')}:${String(now.getSeconds()).padStart(2,'0')}`;
  const item = document.createElement('div');
  item.className = `syslog-item log-${type === 'error' ? 'err' : type === 'warn' ? 'warn' : 'ok'}`;
  item.innerHTML = `<span class="log-time">[${t}]</span><span class="log-msg">${msg}</span>`;
  list.insertBefore(item, list.firstChild);
  if (list.children.length > 30) list.removeChild(list.lastChild);
}


// ═══════════════════════════════════════════════
// MEMORY WIDGET
// ═══════════════════════════════════════════════
function updateMemoryWidget(history) {
  const list = document.getElementById('memoryList');
  if (!list) return;
  if (!history || history.length === 0) {
    list.innerHTML = '<div class="memory-empty">No conversation history yet.</div>';
    document.getElementById('memStatus').textContent = '0 CTX';
    return;
  }
  list.innerHTML = '';
  history.slice(-8).forEach(m => {
    const item = document.createElement('div');
    item.className = `memory-item ${m.role === 'user' ? 'user-item' : ''}`;
    item.textContent = `[${m.role.toUpperCase()}] ${m.content.substring(0, 40)}${m.content.length > 40 ? '…' : ''}`;
    list.appendChild(item);
  });
  document.getElementById('memStatus').textContent = history.length + ' CTX';
}


// ═══════════════════════════════════════════════
// CHAT MESSAGES
// ═══════════════════════════════════════════════
function appendMessage(role, text) {
  const container = document.getElementById('chatContainer');
  const welcome = container.querySelector('.chat-welcome');
  if (welcome) welcome.remove();

  const msg = document.createElement('div');
  msg.className = `msg ${role}`;

  const now = new Date();
  const time = `${String(now.getHours()).padStart(2,'0')}:${String(now.getMinutes()).padStart(2,'0')}`;

  const avatarLabel = role === 'user' ? 'YOU' : 'J';
  const nameLabel   = role === 'user' ? 'USER' : 'JARVIS';

  msg.innerHTML = `
    <div class="msg-avatar">${avatarLabel}</div>
    <div class="msg-bubble">
      <div class="msg-name">${nameLabel}</div>
      <div class="msg-content"></div>
      <div class="msg-time">${time}</div>
    </div>`;

  container.appendChild(msg);
  scrollToBottom(container);

  const contentEl = msg.querySelector('.msg-content');
  if (role === 'assistant') {
    typewriterEffect(contentEl, text, container);
  } else {
    contentEl.textContent = text;
    scrollToBottom(container);
  }
  return msg;
}

// ─────────────────────────────────────────────
// SCROLL HELPERS + MutationObserver auto-scroll
// ─────────────────────────────────────────────
let autoScrollEnabled = true;

function scrollChatToBottom() {
  const c = document.getElementById('chatContainer');
  if (c) { c.scrollTop = c.scrollHeight; }
  autoScrollEnabled = true;
  document.getElementById('scrollDownBtn')?.classList.remove('visible');
}

function scrollToBottom(container) {
  if (!autoScrollEnabled) return;
  container.scrollTop = container.scrollHeight;
}

// MutationObserver: fires on every DOM change inside chat
window.addEventListener('DOMContentLoaded', () => {
  const container = document.getElementById('chatContainer');
  if (!container) return;

  // Show/hide scroll button based on scroll position
  container.addEventListener('scroll', () => {
    const distFromBottom = container.scrollHeight - container.scrollTop - container.clientHeight;
    const btn = document.getElementById('scrollDownBtn');
    if (distFromBottom > 80) {
      autoScrollEnabled = false;
      btn?.classList.add('visible');
    } else {
      autoScrollEnabled = true;
      btn?.classList.remove('visible');
    }
  });

  // MutationObserver watches for new content and scrolls
  const observer = new MutationObserver(() => {
    if (autoScrollEnabled) {
      container.scrollTop = container.scrollHeight;
    }
  });
  observer.observe(container, { childList: true, subtree: true, characterData: true });
});

function typewriterEffect(el, text, container, speed = 16) {
  let i = 0;
  el.textContent = '';
  // MutationObserver handles scroll — no need to call scrollToBottom per char
  const interval = setInterval(() => {
    el.textContent += text[i];
    i++;
    if (i >= text.length) {
      clearInterval(interval);
      scrollChatToBottom();
    }
  }, speed);
}

function showTypingIndicator() {
  const container = document.getElementById('chatContainer');
  const el = document.createElement('div');
  el.className = 'msg assistant';
  el.id = 'typingIndicator';
  el.innerHTML = `
    <div class="msg-avatar">J</div>
    <div class="msg-bubble">
      <div class="msg-name">JARVIS</div>
      <div class="typing-indicator">
        <div class="typing-dot"></div>
        <div class="typing-dot"></div>
        <div class="typing-dot"></div>
      </div>
    </div>`;
  container.appendChild(el);
  container.scrollTop = container.scrollHeight;
}

function removeTypingIndicator() {
  const el = document.getElementById('typingIndicator');
  if (el) el.remove();
}


// ═══════════════════════════════════════════════
// TOAST NOTIFICATION
// ═══════════════════════════════════════════════
function showToast(msg, duration = 3000) {
  const toast = document.getElementById('toast');
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), duration);
}


// ═══════════════════════════════════════════════
// ACCENT COLOR
// ═══════════════════════════════════════════════
const ACCENT_MAP = {
  cyan:   '#00d4ff',
  green:  '#00ff88',
  orange: '#ff8c00',
  red:    '#ff3366',
  purple: '#a855f7',
  gold:   '#ffd700'
};

function setAccent(name) {
  const color = ACCENT_MAP[name] || '#00d4ff';
  document.documentElement.style.setProperty('--accent', color);
  // Update glow colors
  const r = parseInt(color.slice(1,3),16);
  const g = parseInt(color.slice(3,5),16);
  const b = parseInt(color.slice(5,7),16);
  document.documentElement.style.setProperty('--accent-dim', `rgba(${r},${g},${b},0.15)`);
  document.documentElement.style.setProperty('--accent-glow', `rgba(${r},${g},${b},0.4)`);
  document.querySelectorAll('.color-opt').forEach(btn => {
    btn.classList.toggle('selected', btn.dataset.color === name);
  });
  localStorage.setItem('jarvis_accent', name);
  showToast(`Accent color set to ${name.toUpperCase()}`);
}

// Load saved accent
const savedAccent = localStorage.getItem('jarvis_accent');
if (savedAccent) setAccent(savedAccent);


// ═══════════════════════════════════════════════
// SETTINGS PANEL
// ═══════════════════════════════════════════════
function toggleSettings() {
  document.getElementById('settingsOverlay').classList.toggle('open');
}
function closeSettings(e) {
  if (e.target === document.getElementById('settingsOverlay')) toggleSettings();
}
function toggleApiKeyVisibility() {
  const inp = document.getElementById('apiKeyInput');
  inp.type = inp.type === 'password' ? 'text' : 'password';
}
function saveApiKey() {
  const key = document.getElementById('apiKeyInput').value.trim();
  const provider = document.getElementById('aiProvider').value;
  if (!key) { showToast('⚠ Please enter an API key'); return; }
  localStorage.setItem(`jarvis_key_${provider}`, key);
  document.getElementById('aiStatus').textContent = 'ACTIVE';
  document.getElementById('aiStatus').className = 'status-ok';
  showToast('✓ API Key saved securely');
  sysLog('API key configured for ' + provider.toUpperCase(), 'ok');
}
function updateAIProvider() {
  const provider = document.getElementById('aiProvider').value;
  const saved = localStorage.getItem(`jarvis_key_${provider}`);
  if (saved) document.getElementById('apiKeyInput').value = saved;
  else document.getElementById('apiKeyInput').value = '';
  sysLog('Provider switched to ' + provider.toUpperCase());
}

// Load settings on startup
window.addEventListener('DOMContentLoaded', () => {
  const provider = localStorage.getItem('jarvis_provider') || 'groq';
  document.getElementById('aiProvider').value = provider;
  const savedKey = localStorage.getItem(`jarvis_key_${provider}`);
  if (savedKey) {
    document.getElementById('apiKeyInput').value = savedKey;
    document.getElementById('aiStatus').textContent = 'ACTIVE';
    document.getElementById('aiStatus').className = 'status-ok';
  }
  // Load system prompt
  const sp = localStorage.getItem('jarvis_system_prompt');
  if (sp) document.getElementById('systemPrompt').value = sp;

  // Load speech settings
  const rate = localStorage.getItem('jarvis_rate') || '1';
  const pitch = localStorage.getItem('jarvis_pitch') || '0.9';
  const vol = localStorage.getItem('jarvis_vol') || '1';
  document.getElementById('speechRate').value = rate;
  document.getElementById('speechPitch').value = pitch;
  document.getElementById('speechVol').value = vol;
  document.getElementById('rateVal').textContent = rate;
  document.getElementById('pitchVal').textContent = pitch;
  document.getElementById('volVal').textContent = vol;

  sysLog('JARVIS OS initialized', 'ok');
  sysLog('All subsystems online', 'ok');
});
