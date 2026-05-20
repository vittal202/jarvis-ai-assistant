// ── commands.js — Intent parser & built-in command handler ──

// ═══════════════════════════════════════════════
// INTENT MATCHING
// ═══════════════════════════════════════════════
const INTENTS = [
  // Time & Date
  { pattern: /\b(what('s| is) the time|current time|what time is it)\b/i, handler: () => getCurrentTime() },
  { pattern: /\b(what('s| is) today('s| the)? date|what date is it|today('s)? date)\b/i, handler: () => getCurrentDate() },
  { pattern: /\b(what('s| is)? (the )?day today|what day is it)\b/i, handler: () => getCurrentDate() },

  // Weather
  {
    pattern: /\bweather\s+(in|for|at|of)?\s*(.+)/i,
    handler: (m) => getWeather(m[2] ? m[2].trim() : 'New Delhi')
  },
  {
    pattern: /\bweather\b/i,
    handler: () => getWeather('New Delhi')
  },

  // Jokes
  { pattern: /\b(tell (me )?a joke|joke|make me laugh|funny)\b/i, handler: () => getJoke() },

  // Timer
  {
    pattern: /\b(set|start)?\s*(?:a\s+)?timer\s+(?:for\s+)?(\d+)\s*(minute|min|second|sec)/i,
    handler: (m) => {
      const val = parseInt(m[2]);
      const unit = m[3];
      if (/sec/.test(unit)) {
        // seconds timer
        let remaining = val;
        const interval = setInterval(() => {
          remaining--;
          if (remaining <= 0) {
            clearInterval(interval);
            jarvisSpeak(`Your ${val} second timer is done, sir.`);
          }
        }, 1000);
        return `Timer set for ${val} seconds, sir.`;
      }
      startTimer(val);
      return `Timer set for ${val} minute${val > 1 ? 's' : ''}, sir.`;
    }
  },
  { pattern: /\bstop timer\b/i, handler: () => { stopTimer(); return 'Timer stopped, sir.'; } },

  // Calculator
  {
    pattern: /\b(calculate|compute|what is|what'?s)\s+(.+)/i,
    handler: (m) => {
      const expr = m[2].replace(/[^\d+\-*/().^% ]/g, '').trim();
      if (expr) return calculate(expr);
      return null;
    }
  },

  // Web Search
  {
    pattern: /\b(search|google|look up|find)\s+(for\s+)?(.+)/i,
    handler: (m) => webSearch(m[3] || m[2])
  },

  // Open websites
  {
    pattern: /\b(open|launch|go to|navigate to|take me to)\s+(?:the\s+|a\s+)?(youtube|github|google|gmail|twitter|x|linkedin|reddit|netflix|spotify|wikipedia|chatgpt|whatsapp|instagram|facebook|stackoverflow|stackoverflow|tiktok)\b/i,
    handler: (m) => openSite(m[2])
  },
  {
    pattern: /\b(open|launch|go to|navigate to|take me to)\s+(.+)/i,
    handler: (m) => openSite(m[2])
  },

  // System
  {
    pattern: /\b(clear|reset|wipe|delete)\s+(chat|conversation|history|memory)\b/i,
    handler: () => { clearMemory(); return 'Conversation memory wiped, sir.'; }
  },
  {
    pattern: /\b(who are you|what are you|introduce yourself)\b/i,
    handler: () => 'I am JARVIS — Just A Rather Very Intelligent System. Your personal AI assistant, built and developed by Vitthal Khavatagoppa.'
  },
  {
    pattern: /\b(who (made|built|created|developed|programmed|coded) you|who is your (creator|developer|maker|owner))\b/i,
    handler: () => 'I was developed by Vitthal Khavatagoppa, sir. A highly skilled developer with a passion for intelligent systems and futuristic technology.'
  },
  {
    pattern: /\b(hello|hi|hey jarvis|good morning|good afternoon|good evening)\b/i,
    handler: () => {
      const greets = [
        'Hello, sir. All systems operational. How may I assist?',
        'Good to hear from you, sir. What do you need?',
        'At your service, sir. What can I do for you?'
      ];
      return greets[Math.floor(Math.random() * greets.length)];
    }
  },
  {
    pattern: /\b(thank you|thanks|cheers|great job)\b/i,
    handler: () => 'Always a pleasure, sir.'
  },
  {
    pattern: /\b(stop|stop talking|quiet|silence|shut up)\b/i,
    handler: () => { window.speechSynthesis.cancel(); return 'Voice output silenced, sir.'; }
  },

  // Battery (browser API)
  {
    pattern: /\b(battery|power level|charge)\b/i,
    handler: async () => {
      try {
        if (navigator.getBattery) {
          const bat = await navigator.getBattery();
          const level = Math.round(bat.level * 100);
          const charging = bat.charging ? 'and currently charging' : 'not charging';
          return `Battery is at ${level}% ${charging}, sir.`;
        }
      } catch { }
      return `Battery information unavailable in this browser, sir.`;
    }
  },

  // Help
  {
    pattern: /\b(help|what can you do|commands|capabilities)\b/i,
    handler: () => `I can help you with: checking the time and date, weather forecasts, telling jokes, setting timers, doing calculations, opening websites, web searches, and much more. Just speak naturally, sir.`
  },
];


// ═══════════════════════════════════════════════
// COMMAND PARSER
// ═══════════════════════════════════════════════
async function parseCommand(input) {
  const text = input.trim();
  if (!text) return null;

  for (const intent of INTENTS) {
    const match = text.match(intent.pattern);
    if (match) {
      const result = intent.handler(match);
      // Handle async handlers
      if (result && typeof result.then === 'function') {
        return await result;
      }
      if (result !== null && result !== undefined) {
        return result;
      }
    }
  }
  return null; // No match — send to AI
}
