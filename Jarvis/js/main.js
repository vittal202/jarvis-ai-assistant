// ── main.js — App bootstrap, input handler, quick commands ──

// ═══════════════════════════════════════════════
// PROCESS INPUT (shared by voice + text)
// ═══════════════════════════════════════════════
async function processInput(text) {
  if (!text || !text.trim()) return;

  // Clear interim display
  document.getElementById('interimText').textContent = '';

  // Show user message
  appendMessage('user', text);
  sysLog(`User: ${text.substring(0, 50)}${text.length > 50 ? '…' : ''}`);

  // Try built-in commands first
  const commandResult = await parseCommand(text);
  if (commandResult) {
    showTypingIndicator();
    await delay(400);
    removeTypingIndicator();
    appendMessage('assistant', commandResult);
    jarvisSpeak(commandResult);
    sysLog('Response: built-in command', 'ok');
    return;
  }

  // Send to AI
  showTypingIndicator();
  document.getElementById('voiceState').textContent = 'PROCESSING...';
  document.getElementById('aiStatus').textContent = 'THINKING';

  try {
    const aiResponse = await getAIResponse(text);
    removeTypingIndicator();
    appendMessage('assistant', aiResponse);
    jarvisSpeak(aiResponse);
    sysLog('Response: AI generated', 'ok');
    document.getElementById('aiStatus').textContent = 'ACTIVE';
  } catch (err) {
    removeTypingIndicator();
    const msg = 'I encountered an error processing your request, sir.';
    appendMessage('assistant', msg);
    jarvisSpeak(msg);
    sysLog('AI response error', 'error');
    document.getElementById('aiStatus').textContent = 'ERROR';
  }

  document.getElementById('voiceState').textContent =
    isListening ? 'LISTENING...' : 'CLICK MIC TO SPEAK';
}


// ═══════════════════════════════════════════════
// TEXT INPUT HANDLER
// ═══════════════════════════════════════════════
function sendText() {
  const input = document.getElementById('textInput');
  const text = input.value.trim();
  if (!text) return;
  input.value = '';
  processInput(text);
}

document.addEventListener('DOMContentLoaded', () => {
  const input = document.getElementById('textInput');
  if (input) {
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        sendText();
      }
    });
  }
});


// ═══════════════════════════════════════════════
// QUICK COMMANDS
// ═══════════════════════════════════════════════
function quickCommand(cmd) {
  processInput(cmd);
}


// ═══════════════════════════════════════════════
// KEYBOARD SHORTCUTS
// ═══════════════════════════════════════════════
document.addEventListener('keydown', (e) => {
  // Space = toggle mic (when not focused on input)
  if (e.code === 'Space' && document.activeElement.tagName !== 'INPUT' &&
      document.activeElement.tagName !== 'TEXTAREA') {
    e.preventDefault();
    toggleMic();
  }
  // Escape = close settings / stop speech
  if (e.code === 'Escape') {
    document.getElementById('settingsOverlay').classList.remove('open');
    window.speechSynthesis.cancel();
  }
});


// ═══════════════════════════════════════════════
// SAVE SETTINGS ON CHANGE
// ═══════════════════════════════════════════════
document.addEventListener('DOMContentLoaded', () => {
  // ── API key: enter your Groq key in the Settings panel ──
  // Keys are stored in localStorage and never sent to any server.
  if (!localStorage.getItem('jarvis_provider')) {
    localStorage.setItem('jarvis_provider', 'groq');
  }
  // Show active status
  const aiStatusEl = document.getElementById('aiStatus');
  if (aiStatusEl) { aiStatusEl.textContent = 'ACTIVE'; aiStatusEl.className = 'status-ok'; }
  const apiKeyInput = document.getElementById('apiKeyInput');
  if (apiKeyInput) apiKeyInput.value = localStorage.getItem('jarvis_key_groq') || '';

  document.getElementById('speechRate')?.addEventListener('change', e =>
    localStorage.setItem('jarvis_rate', e.target.value));
  document.getElementById('speechPitch')?.addEventListener('change', e =>
    localStorage.setItem('jarvis_pitch', e.target.value));
  document.getElementById('speechVol')?.addEventListener('change', e =>
    localStorage.setItem('jarvis_vol', e.target.value));
  document.getElementById('aiProvider')?.addEventListener('change', e =>
    localStorage.setItem('jarvis_provider', e.target.value));
  document.getElementById('systemPrompt')?.addEventListener('change', e =>
    localStorage.setItem('jarvis_system_prompt', e.target.value));

  // Startup greeting
  setTimeout(() => {
    const hour = new Date().getHours();
    const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
    jarvisSpeak(`${greeting}, sir. JARVIS online. All systems operational. How may I assist you?`);
    sysLog('Startup greeting delivered', 'ok');
  }, 1200);
});


// ═══════════════════════════════════════════════
// UTILITY
// ═══════════════════════════════════════════════
function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}
