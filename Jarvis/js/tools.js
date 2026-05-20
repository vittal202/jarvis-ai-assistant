// ── tools.js — Built-in tools: weather, jokes, timer, math ──

// ═══════════════════════════════════════════════
// TIMER
// ═══════════════════════════════════════════════
let timerInterval = null;
let timerRemaining = 0;

function startTimer(minutes) {
  if (timerInterval) clearInterval(timerInterval);
  const input = document.getElementById('timerInput');
  const mins = minutes || parseInt(input.value) || 0;
  if (mins <= 0) { showToast('⚠ Enter minutes to set timer'); return; }
  timerRemaining = mins * 60;
  updateTimerDisplay();
  timerInterval = setInterval(() => {
    timerRemaining--;
    updateTimerDisplay();
    if (timerRemaining <= 0) {
      clearInterval(timerInterval);
      timerInterval = null;
      document.getElementById('timerDisplay').textContent = 'DONE!';
      jarvisSpeak(`Your ${mins} minute timer has finished, sir.`);
      showToast(`⏰ Timer finished!`);
      sysLog(`Timer (${mins}m) completed`, 'ok');
    }
  }, 1000);
  sysLog(`Timer set for ${mins} minute(s)`, 'ok');
  showToast(`⏱ Timer set for ${mins} minute(s)`);
}

function stopTimer() {
  if (timerInterval) { clearInterval(timerInterval); timerInterval = null; }
  timerRemaining = 0;
  document.getElementById('timerDisplay').textContent = '00:00';
  showToast('Timer stopped');
}

function updateTimerDisplay() {
  const m = Math.floor(timerRemaining / 60);
  const s = timerRemaining % 60;
  document.getElementById('timerDisplay').textContent =
    `${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;
}


// ═══════════════════════════════════════════════
// WEATHER (Open-Meteo — no key needed)
// ═══════════════════════════════════════════════
async function getWeather(city) {
  try {
    // Geocode city
    const geoRes = await fetch(
      `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1`
    );
    const geoData = await geoRes.json();
    if (!geoData.results || geoData.results.length === 0) {
      return `I couldn't find weather data for "${city}", sir.`;
    }
    const { latitude, longitude, name, country } = geoData.results[0];

    const wRes = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}` +
      `&current_weather=true&hourly=relativehumidity_2m&timezone=auto`
    );
    const wData = await wRes.json();
    const cw = wData.current_weather;
    const humidity = wData.hourly?.relativehumidity_2m?.[0] ?? 'N/A';

    const wCodes = {
      0:'Clear sky', 1:'Mainly clear', 2:'Partly cloudy', 3:'Overcast',
      45:'Fog', 48:'Icy fog', 51:'Light drizzle', 61:'Light rain',
      71:'Light snow', 80:'Rain showers', 95:'Thunderstorm'
    };
    const desc = wCodes[cw.weathercode] || 'Mixed conditions';

    return `Current weather in ${name}, ${country}: ${cw.temperature}°C, ${desc}. Wind speed ${cw.windspeed} km/h. Humidity approximately ${humidity}%.`;
  } catch (e) {
    return `Unable to fetch weather data at this time, sir. Network issue detected.`;
  }
}


// ═══════════════════════════════════════════════
// JOKE API
// ═══════════════════════════════════════════════
async function getJoke() {
  try {
    const res = await fetch('https://v2.jokeapi.dev/joke/Programming,Miscellaneous?blacklistFlags=nsfw,racist,sexist&type=twopart');
    const data = await res.json();
    if (data.type === 'twopart') {
      return `${data.setup} ... ${data.delivery}`;
    }
    return data.joke || 'My humor circuits are temporarily offline, sir.';
  } catch {
    const jokes = [
      "Why do programmers prefer dark mode? Because light attracts bugs.",
      "I told my AI to make me a sandwich. It said: Error 403 — I'm a language model, not a toaster.",
      "Why was the JavaScript developer sad? Because he didn't know how to null his feelings.",
      "My Wi-Fi password is 'incorrect'. So when someone asks for it, I say the password is 'incorrect'."
    ];
    return jokes[Math.floor(Math.random() * jokes.length)];
  }
}


// ═══════════════════════════════════════════════
// CALCULATOR
// ═══════════════════════════════════════════════
function calculate(expr) {
  try {
    // Sanitize — only allow math characters
    const clean = expr.replace(/[^0-9+\-*/()^%.√\s]/g, '').replace(/\^/g,'**');
    if (!clean) return null;
    const result = Function('"use strict"; return (' + clean + ')')();
    if (!isFinite(result)) return 'That results in an undefined value, sir.';
    return `The result of ${expr} is ${result}.`;
  } catch {
    return null;
  }
}


// ═══════════════════════════════════════════════
// WEB SEARCH (opens browser)
// ═══════════════════════════════════════════════
function webSearch(query) {
  window.open(`https://www.google.com/search?q=${encodeURIComponent(query)}`, '_blank');
  return `Searching Google for "${query}", sir.`;
}


// ═══════════════════════════════════════════════
// OPEN URL
// ═══════════════════════════════════════════════
const SITE_MAP = {
  youtube:  'https://youtube.com',
  github:   'https://github.com',
  google:   'https://google.com',
  gmail:    'https://mail.google.com',
  twitter:  'https://twitter.com',
  linkedin: 'https://linkedin.com',
  reddit:   'https://reddit.com',
  netflix:  'https://netflix.com',
  spotify:  'https://open.spotify.com',
  wikipedia:'https://wikipedia.org',
  chatgpt:  'https://chat.openai.com',
};

function openSite(name) {
  // Strip filler words: "the", "a", "an", "my", "some"
  let clean = name.trim()
    .replace(/^(the|a|an|my|some)\s+/i, '')
    .replace(/\s+/g, '')
    .toLowerCase();

  // Check site map
  const url = SITE_MAP[clean];
  if (url) {
    window.open(url, '_blank');
    return `Opening ${clean}, sir.`;
  }

  // Try direct domain
  const directUrl = `https://www.${clean}.com`;
  window.open(directUrl, '_blank');
  return `Attempting to open ${clean}.com, sir.`;
}


// ═══════════════════════════════════════════════
// DATE & TIME
// ═══════════════════════════════════════════════
function getCurrentTime() {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2,'0');
  const mm = String(now.getMinutes()).padStart(2,'0');
  const ampm = now.getHours() < 12 ? 'AM' : 'PM';
  const h12 = now.getHours() % 12 || 12;
  return `The current time is ${h12}:${mm} ${ampm}, sir.`;
}

function getCurrentDate() {
  const now = new Date();
  const days = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
  const months = ['January','February','March','April','May','June','July','August','September','October','November','December'];
  return `Today is ${days[now.getDay()]}, ${now.getDate()} ${months[now.getMonth()]} ${now.getFullYear()}.`;
}
