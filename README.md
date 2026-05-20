# J.A.R.V.I.S — Just A Rather Very Intelligent System

> A futuristic AI-powered voice assistant web app inspired by Iron Man's JARVIS — built entirely with vanilla HTML, CSS, and JavaScript.

![JARVIS OS v3.7.1](https://img.shields.io/badge/JARVIS%20OS-v3.7.1-00d4ff?style=for-the-badge)
![Status](https://img.shields.io/badge/Neural%20Net-ONLINE-00ff88?style=for-the-badge)
![License](https://img.shields.io/badge/License-MIT-a855f7?style=for-the-badge)

---

## ✨ Features

| Feature | Description |
|---|---|
| 🎙️ **Voice Recognition** | Real-time speech-to-text using the Web Speech API with interim transcript display |
| 🤖 **AI Chat** | Multi-provider AI backend (Groq, OpenRouter, Google Gemini) with conversation memory |
| ⚡ **Built-in Commands** | 15+ intent-matched commands handled instantly without any API call |
| 🌤️ **Live Weather** | Real-time weather via Open-Meteo (no API key required) |
| ⏱️ **Timer** | Voice-controlled countdown timer with visual display |
| 🧮 **Calculator** | Safe sandboxed math expression evaluator |
| 😄 **Jokes** | Live jokes from JokeAPI with offline fallbacks |
| 🌐 **Web Navigation** | Open 12+ popular sites or search Google by voice |
| 🎨 **Accent Themes** | 6 switchable accent colours (Cyan, Green, Orange, Red, Purple, Gold) |
| 🔊 **Text-to-Speech** | Customisable speech synthesis — rate, pitch, volume, and voice selection |
| 🧠 **Conversation Memory** | Maintains the last 20 exchanges as rolling context for the AI |
| 📋 **System Log** | Real-time activity log panel for every action JARVIS takes |
| 🌌 **Particle HUD** | Animated canvas particle background with a rotating Arc Reactor core |
| 🔴 **Wake Word** | Optional "Hey Jarvis" activation without clicking the mic button |
| 🔒 **Offline Mode** | Graceful offline fallback with smart pre-written responses |

---

## 🏗️ Project Structure

```
Jarvis/
├── index.html          # Single-page HUD layout (three-panel design)
├── css/
│   └── style.css       # Full design system — dark mode, glassmorphism, animations
└── js/
    ├── ui.js           # Particle canvas, clock, visualizer, toast, chat rendering
    ├── tools.js        # Weather, jokes, timer, calculator, web search, open sites
    ├── commands.js     # Intent parser — regex pattern → built-in handler routing
    ├── ai.js           # AI provider clients (Groq / OpenRouter / Gemini / Offline)
    ├── voice.js        # Web Speech API — mic, wake word, audio visualizer
    └── main.js         # Bootstrap, input handler, keyboard shortcuts, settings save
```

---

## 🚀 Getting Started

### Prerequisites

- A modern web browser (Chrome or Edge recommended for full Web Speech API support)
- [XAMPP](https://www.apachefriends.org/) or any local web server (or simply open `index.html` directly)

### Installation

1. **Clone or download** the repository into your web server's root:
   ```bash
   git clone https://github.com/your-username/jarvis.git
   # or place the folder in: C:\xampp\htdocs\Jarvis
   ```

2. **Start your local server** (XAMPP → Apache) or open `index.html` directly in the browser.

3. **Open in browser:**
   ```
   http://localhost/Jarvis/
   ```

4. **Allow microphone access** when prompted — required for voice recognition.

---

## 🔑 API Key Setup

JARVIS ships with a default **Groq** key pre-loaded so it works out of the box. To use your own key or switch providers:

1. Click the **⚙️ Settings** gear icon (bottom-right of the mic).
2. Select your preferred **AI Provider**.
3. Paste your **API Key** and click **SAVE KEY**.

| Provider | Model | Free Tier |
|---|---|---|
| **Groq** | Llama 3.3 70B Versatile | ✅ Yes — [Get Key](https://console.groq.com/keys) |
| **OpenRouter** | Llama 3.3 70B Instruct | ✅ Yes — [Get Key](https://openrouter.ai/keys) |
| **Google Gemini** | Gemini 1.5 Flash | ✅ Yes — [Get Key](https://aistudio.google.com/app/apikey) |
| **Offline Mode** | Built-in responses | ✅ No key needed |

> Keys are stored in `localStorage` — they never leave your browser.

---

## 🗣️ Voice Commands

Speak naturally. JARVIS understands intent — no rigid syntax needed.

### Built-in (instant, no AI needed)

| Say... | Action |
|---|---|
| *"What time is it?"* | Returns current time |
| *"What's today's date?"* | Returns current date |
| *"Weather in Mumbai"* | Live weather for any city |
| *"Tell me a joke"* | Fetches a random joke |
| *"Set a timer for 10 minutes"* | Starts countdown timer |
| *"Stop timer"* | Cancels the timer |
| *"Calculate 45 * 12"* | Evaluates math expression |
| *"Search for black holes"* | Opens Google search |
| *"Open YouTube"* | Opens youtube.com |
| *"Clear chat"* | Wipes conversation memory |
| *"Who made you?"* | Credits Vitthal Khavatagoppa |
| *"Help"* | Lists available capabilities |
| *"Stop talking"* | Cancels speech synthesis |
| *"What's my battery?"* | Reports device battery level |

### AI-powered (anything else)

Any input not matched by built-in intents is forwarded to the configured AI model for a natural language response.

---

## ⌨️ Keyboard Shortcuts

| Key | Action |
|---|---|
| `Space` | Toggle microphone (when not typing) |
| `Enter` | Send typed message |
| `Escape` | Close settings / cancel speech |

---

## ⚙️ Settings

| Setting | Description |
|---|---|
| AI Provider | Switch between Groq, OpenRouter, Gemini, or Offline |
| API Key | Store your provider key locally |
| Voice Selection | Choose any installed system TTS voice |
| Speech Rate | 0.5× to 2.0× playback speed |
| Pitch | 0.5 to 2.0 voice pitch |
| Volume | 0 to 1.0 output volume |
| Wake Word | Enable "Hey Jarvis" hands-free activation |
| Accent Color | Cyan / Green / Orange / Red / Purple / Gold |
| System Prompt | Fully customisable AI personality/context |

---

## 🛠️ Tech Stack

- **HTML5** — Semantic single-page layout
- **Vanilla CSS** — Custom dark-mode design system, glassmorphism, keyframe animations
- **Vanilla JavaScript (ES2020+)** — No frameworks, no build tools
- **Web Speech API** — `SpeechRecognition` + `SpeechSynthesis`
- **Canvas API** — Particle background & real-time audio visualizer
- **Groq API** — Primary AI backend (Llama 3.3 70B)
- **Open-Meteo API** — Key-free weather geocoding & forecasts
- **JokeAPI** — Programming & miscellaneous jokes

---

## 🧩 Architecture Overview

```
User Input (voice / text)
        │
        ▼
  parseCommand()          ← commands.js: regex intent matching
  (built-in match?)
   Yes ──────────────────► formatted response string
        │
       No
        ▼
  getAIResponse()         ← ai.js: provider router
        │
   ┌────┴────┐
  Groq   OpenRouter   Gemini   Offline
        │
        ▼
  appendMessage()         ← ui.js: chat bubble rendering
  jarvisSpeak()           ← voice.js: TTS synthesis
```

---

## 🔧 Customisation

### Add a New Site to the "Open" Command

In `js/tools.js`, add an entry to `SITE_MAP`:
```js
const SITE_MAP = {
  // ...existing entries
  notion: 'https://www.notion.so',
};
```

### Add a New Built-in Command

In `js/commands.js`, add an intent to the `INTENTS` array:
```js
{ pattern: /\bflip a coin\b/i,
  handler: () => Math.random() < 0.5 ? 'Heads, sir.' : 'Tails, sir.' },
```

### Change the AI Personality

Open **Settings → System Prompt** and type your custom personality description. It persists across sessions via `localStorage`.

---

## 👤 Author

**Vitthal Khavatagoppa**  
Full-stack developer with a passion for AI, futuristic UIs, and intelligent systems.

---

## 📄 License

This project is licensed under the [MIT License](LICENSE).

---

> *"At your service, sir."* — J.A.R.V.I.S
