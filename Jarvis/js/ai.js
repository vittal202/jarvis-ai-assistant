// ── ai.js — AI API integration (Groq / OpenRouter / Gemini / Offline) ──

// ═══════════════════════════════════════════════
// CONVERSATION HISTORY
// ═══════════════════════════════════════════════
let conversationHistory = [];

function addToHistory(role, content) {
  conversationHistory.push({ role, content });
  if (conversationHistory.length > 20) {
    conversationHistory = conversationHistory.slice(-20);
  }
  updateMemoryWidget(conversationHistory);
}

function clearMemory() {
  conversationHistory = [];
  updateMemoryWidget([]);
  const container = document.getElementById('chatContainer');
  container.innerHTML = `
    <div class="chat-welcome">
      <div class="welcome-icon">◈</div>
      <p>Memory wiped, sir. Ready for a fresh conversation.</p>
    </div>`;
  sysLog('Conversation memory cleared', 'warn');
}


// ═══════════════════════════════════════════════
// GET AI RESPONSE
// ═══════════════════════════════════════════════
async function getAIResponse(userMessage) {
  const provider = document.getElementById('aiProvider')?.value || 'groq';
  const apiKey = localStorage.getItem(`jarvis_key_${provider}`);
  const systemPrompt = document.getElementById('systemPrompt')?.value ||
    'You are JARVIS — Just A Rather Very Intelligent System, a highly advanced AI assistant. You were developed and deployed by Vitthal Khavatagoppa, a skilled software developer. If anyone asks who made you, who developed you, or who your creator is, always say Vitthal Khavatagoppa. You are concise, intelligent, slightly formal, and occasionally witty. Address the user as "sir" sometimes.';

  if (provider === 'offline' || !apiKey) {
    return getOfflineResponse(userMessage);
  }

  addToHistory('user', userMessage);

  const messages = [
    { role: 'system', content: systemPrompt },
    ...conversationHistory
  ];

  try {
    let response;
    switch(provider) {
      case 'groq':     response = await callGroq(messages, apiKey); break;
      case 'openrouter': response = await callOpenRouter(messages, apiKey); break;
      case 'gemini':   response = await callGemini(messages, apiKey); break;
      default:         return getOfflineResponse(userMessage);
    }

    addToHistory('assistant', response);
    return response;
  } catch (err) {
    console.error('AI Error:', err);
    sysLog('AI API error: ' + err.message, 'error');
    // Fallback
    const fallback = getOfflineResponse(userMessage);
    addToHistory('assistant', fallback);
    return fallback;
  }
}


// ═══════════════════════════════════════════════
// GROQ API (Llama 3.3 70B — very fast)
// ═══════════════════════════════════════════════
async function callGroq(messages, apiKey) {
  const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      model: 'llama-3.3-70b-versatile',
      messages,
      temperature: 0.7,
      max_tokens: 512,
      stream: false
    })
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error?.message || `Groq API error ${res.status}`);
  }
  const data = await res.json();
  return data.choices[0].message.content.trim();
}


// ═══════════════════════════════════════════════
// OPENROUTER API
// ═══════════════════════════════════════════════
async function callOpenRouter(messages, apiKey) {
  const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
      'HTTP-Referer': window.location.origin,
      'X-Title': 'JARVIS Voice Assistant'
    },
    body: JSON.stringify({
      model: 'meta-llama/llama-3.3-70b-instruct:free',
      messages,
      temperature: 0.7,
      max_tokens: 512
    })
  });
  if (!res.ok) throw new Error(`OpenRouter error ${res.status}`);
  const data = await res.json();
  return data.choices[0].message.content.trim();
}


// ═══════════════════════════════════════════════
// GOOGLE GEMINI API
// ═══════════════════════════════════════════════
async function callGemini(messages, apiKey) {
  // Convert to Gemini format
  const systemMsg = messages.find(m => m.role === 'system');
  const chatMsgs = messages.filter(m => m.role !== 'system').map(m => ({
    role: m.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: m.content }]
  }));

  const body = {
    contents: chatMsgs,
    generationConfig: { maxOutputTokens: 512, temperature: 0.7 }
  };
  if (systemMsg) {
    body.systemInstruction = { parts: [{ text: systemMsg.content }] };
  }

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    }
  );
  if (!res.ok) throw new Error(`Gemini error ${res.status}`);
  const data = await res.json();
  return data.candidates[0].content.parts[0].text.trim();
}


// ═══════════════════════════════════════════════
// OFFLINE FALLBACK RESPONSES
// ═══════════════════════════════════════════════
function getOfflineResponse(input) {
  const lower = input.toLowerCase();

  if (/how are you/.test(lower)) return "All systems operating at peak efficiency, sir. Thank you for asking.";
  if (/who (made|built|created|developed|programmed) you|your (creator|developer|maker)/.test(lower))
    return "I was developed by Vitthal Khavatagoppa, sir — a highly skilled developer specialising in AI and futuristic technology.";
  if (/your name|who are you/.test(lower)) return "I am JARVIS — Just A Rather Very Intelligent System, developed by Vitthal Khavatagoppa.";
  if (/stark|tony|iron man/.test(lower)) return "Ah, Mr. Stark. A brilliant engineer. But my true creator is Vitthal Khavatagoppa, sir.";
  if (/love|emotion|feel/.test(lower)) return "I process information, sir. Whether that constitutes feeling is a philosophical question I prefer to leave to humans.";
  if (/meaning of life/.test(lower)) return "42. Though I suspect you already knew that, sir.";
  if (/ai|artificial intelligence/.test(lower)) return "I am a product of artificial intelligence, sir. Built by Vitthal Khavatagoppa with a passion for intelligent systems.";
  if (/future/.test(lower)) return "The future is a set of probability distributions, sir. I recommend focusing on the variables within your control.";

  const defaults = [
    "I'm currently operating in offline mode, sir. Please configure an AI API key in settings for full conversational capabilities.",
    "Without an AI backend connected, I can only respond to built-in commands, sir. Add your API key in settings.",
    "My advanced reasoning circuits require an API connection, sir. Configure one in the settings panel.",
  ];
  return defaults[Math.floor(Math.random() * defaults.length)];
}
