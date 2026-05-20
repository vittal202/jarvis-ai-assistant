// ── voice.js — Web Speech API: STT + TTS ──

// ═══════════════════════════════════════════════
// TEXT-TO-SPEECH
// ═══════════════════════════════════════════════
let selectedVoice = null;
let isSpeaking = false;

function populateVoices() {
  const voices = window.speechSynthesis.getVoices();
  const select = document.getElementById('voiceSelect');
  if (!select) return;
  select.innerHTML = '';

  // Prefer deep/male voices
  const preferred = ['Google UK English Male', 'Microsoft David', 'Microsoft Mark', 'Alex', 'Daniel'];

  voices.forEach((voice, idx) => {
    const opt = document.createElement('option');
    opt.value = idx;
    opt.textContent = `${voice.name} (${voice.lang})`;
    select.appendChild(opt);
  });

  // Auto-select best voice
  let bestIdx = 0;
  for (const name of preferred) {
    const idx = voices.findIndex(v => v.name.includes(name));
    if (idx !== -1) { bestIdx = idx; break; }
  }

  const savedVoice = localStorage.getItem('jarvis_voice');
  select.value = savedVoice !== null ? savedVoice : bestIdx;
  selectedVoice = voices[parseInt(select.value)] || null;

  select.addEventListener('change', () => {
    selectedVoice = voices[parseInt(select.value)];
    localStorage.setItem('jarvis_voice', select.value);
    jarvisSpeak('Voice updated, sir.');
  });
}

if (window.speechSynthesis) {
  window.speechSynthesis.onvoiceschanged = populateVoices;
  populateVoices();
}

function jarvisSpeak(text) {
  if (!window.speechSynthesis) return;

  // Chrome bug fix: cancel any stuck speech first
  window.speechSynthesis.cancel();

  // Small delay lets cancel() fully clear before new utterance
  setTimeout(() => {
    const utter = new SpeechSynthesisUtterance(text);

    // Re-fetch voices (Chrome may not have them on first load)
    const voices = window.speechSynthesis.getVoices();
    const savedIdx = localStorage.getItem('jarvis_voice');
    if (savedIdx !== null && voices[parseInt(savedIdx)]) {
      utter.voice = voices[parseInt(savedIdx)];
    } else {
      // Pick best available deep voice
      const preferred = ['Google UK English Male','Microsoft David','Daniel','Alex'];
      for (const name of preferred) {
        const v = voices.find(v => v.name.includes(name));
        if (v) { utter.voice = v; break; }
      }
    }

    utter.rate   = parseFloat(document.getElementById('speechRate')?.value || 1);
    utter.pitch  = parseFloat(document.getElementById('speechPitch')?.value || 0.9);
    utter.volume = parseFloat(document.getElementById('speechVol')?.value || 1);
    utter.lang   = 'en-US';

    utter.onstart = () => {
      isSpeaking = true;
      document.getElementById('voiceState').textContent = 'SPEAKING...';
      document.getElementById('listenStatus').textContent = 'SPEAKING';
    };
    utter.onend = () => {
      isSpeaking = false;
      document.getElementById('voiceState').textContent =
        isListening ? 'LISTENING...' : 'CLICK MIC TO SPEAK';
      document.getElementById('listenStatus').textContent =
        isListening ? 'ACTIVE' : 'IDLE';
    };
    utter.onerror = (e) => {
      isSpeaking = false;
      console.warn('TTS error:', e.error);
    };

    // Chrome bug: speechSynthesis can get stuck in paused state
    if (window.speechSynthesis.paused) window.speechSynthesis.resume();
    window.speechSynthesis.speak(utter);

    // Chrome watchdog: resume if it pauses mid-speech
    const watchdog = setInterval(() => {
      if (!window.speechSynthesis.speaking) { clearInterval(watchdog); return; }
      if (window.speechSynthesis.paused) window.speechSynthesis.resume();
    }, 500);
  }, 100);
}


// ═══════════════════════════════════════════════
// SPEECH-TO-TEXT
// ═══════════════════════════════════════════════
let recognition = null;
let isListening = false;
let audioStream = null;
let wakeWordMode = false;

function initRecognition() {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) {
    sysLog('Speech Recognition not supported in this browser', 'error');
    showToast('⚠ Speech recognition requires Chrome or Edge');
    document.getElementById('voiceStatus').textContent = 'UNSUPPORTED';
    document.getElementById('voiceStatus').className = 'status-err';
    return null;
  }

  const rec = new SR();
  rec.continuous = false;
  rec.interimResults = true;
  rec.lang = 'en-US';
  rec.maxAlternatives = 1;

  rec.onstart = () => {
    isListening = true;
    document.getElementById('micBtn').classList.add('active');
    document.getElementById('voiceState').textContent = 'LISTENING...';
    document.getElementById('listenStatus').textContent = 'ACTIVE';
    document.getElementById('voiceStatus').textContent = 'ACTIVE';
    sysLog('Voice recognition started', 'ok');
  };

  rec.onresult = (event) => {
    let interim = '';
    let final = '';
    for (let i = event.resultIndex; i < event.results.length; i++) {
      const t = event.results[i][0].transcript;
      if (event.results[i].isFinal) final += t;
      else interim += t;
    }
    document.getElementById('interimText').textContent = interim || final;
    if (final) processInput(final.trim());
  };

  rec.onerror = (e) => {
    const ignored = ['no-speech', 'aborted'];
    if (!ignored.includes(e.error)) {
      sysLog(`Voice error: ${e.error}`, 'error');
      showToast(`⚠ Voice error: ${e.error}`);
    }
    stopListening();
  };

  rec.onend = () => {
    if (isListening) {
      // If wake word mode — keep scanning
      if (document.getElementById('wakeWordToggle')?.checked) {
        try { rec.start(); } catch {}
        return;
      }
    }
    stopListening();
  };

  return rec;
}

async function toggleMic() {
  if (isListening) {
    stopListening();
  } else {
    await startListening();
  }
}

async function startListening() {
  if (!recognition) recognition = initRecognition();
  if (!recognition) return;

  // Request mic for visualizer
  try {
    if (!audioStream) {
      audioStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      initVisualizer(audioStream);
    }
  } catch {
    sysLog('Microphone access denied', 'warn');
  }

  try { recognition.start(); } catch {}
}

function stopListening() {
  isListening = false;
  if (recognition) { try { recognition.stop(); } catch {} }
  document.getElementById('micBtn').classList.remove('active');
  document.getElementById('voiceState').textContent = 'CLICK MIC TO SPEAK';
  document.getElementById('listenStatus').textContent = 'IDLE';
  document.getElementById('voiceStatus').textContent = 'READY';
  document.getElementById('interimText').textContent = '';
  stopVisualizer();
}


// ═══════════════════════════════════════════════
// WAKE WORD DETECTION
// ═══════════════════════════════════════════════
let wakeWordRec = null;

function startWakeWordMode() {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) return;
  wakeWordRec = new SR();
  wakeWordRec.continuous = true;
  wakeWordRec.interimResults = true;
  wakeWordRec.lang = 'en-US';

  wakeWordRec.onresult = (event) => {
    const text = event.results[event.results.length - 1][0].transcript.toLowerCase();
    if (/hey jarvis|ok jarvis|jarvis/.test(text)) {
      wakeWordRec.stop();
      showToast('🎤 Wake word detected!');
      jarvisSpeak('Yes, sir?');
      setTimeout(() => startListening(), 1000);
    }
  };
  wakeWordRec.onend = () => {
    if (document.getElementById('wakeWordToggle')?.checked) {
      try { wakeWordRec.start(); } catch {}
    }
  };
  try { wakeWordRec.start(); sysLog('Wake word detection active', 'ok'); } catch {}
}

function stopWakeWordMode() {
  if (wakeWordRec) { try { wakeWordRec.stop(); } catch {} wakeWordRec = null; }
}

document.addEventListener('DOMContentLoaded', () => {
  const toggle = document.getElementById('wakeWordToggle');
  if (toggle) {
    const saved = localStorage.getItem('jarvis_wakeword') === 'true';
    toggle.checked = saved;
    if (saved) startWakeWordMode();

    toggle.addEventListener('change', () => {
      localStorage.setItem('jarvis_wakeword', toggle.checked);
      if (toggle.checked) startWakeWordMode();
      else stopWakeWordMode();
      showToast(`Wake word ${toggle.checked ? 'enabled' : 'disabled'}`);
    });
  }
});
