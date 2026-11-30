# VOXERA AI
### Speak Naturally. Think Intelligently. Live Easily.

A voice-first personal AI companion for India — built with **React Native + Expo + TypeScript**.
Understands **Telugu, English, and mixed (Tenglish)** requests, sets reminders, manages tasks,
remembers what you approve, and plans your day. Runs cross-platform (iOS, Android, Web).

## ✨ Features
- **Voice-first assistant** with an animated voice orb and 5 states (idle, listening, processing, speaking, error).
- **On-device intelligence engine** (`lib/nlp.ts`) — intent classification, language detection, and natural date/time
  resolution (understands "repu morning 9 ki", "tomorrow at 6pm", "next week", etc.).
- **Confirm-before-acting**: every reminder / task / memory is shown and confirmed before saving.
- **Reminders** — create (voice/text), edit, snooze, complete, recurring (daily/weekly/monthly), delivery status
  and a background scheduler that fires notifications.
- **Tasks** — priority, status (pending / in progress / completed / overdue), due dates, search, filter, sort, progress bar.
- **Calendar** — day / week / month views with task & reminder events.
- **Consent-first memory** — add / edit / delete / enable-disable, with source + consent tracking.
- **Conversation history** — multiple chats, rename, search, delete, copy responses.
- **Recommendations**, **notification center**, **profile & settings**, **privacy & security**, **help**.
- **Light (pastel) & dark themes**, glassmorphism, gradient lighting, smooth animations.
- **Secure local auth** (register / login / forgot password) with per-user data isolation.
<img width="4587" height="3440" alt="mNt7GvkEhG2CTGZaZqdKVsMu1SugkxUq1GDAlC62mAPKLY5oaYNqINdQT14EPxD47lRerN1cnECQ910aOWHdyG5pGaZPCSROFQddl7gPDSI4D8ECjVf1uIznFaGMv2bYcgEKW3c0gbmLEARhVmG7SyFzkbHnv7mK17e_7cqkRs2nnNN-bQYXXSRbSE8D5wv4" src="https://github.com/user-attachments/assets/8cd2b57f-8316-4b21-8de7-66feb37480ac" />

## 🏗️ Architecture
- `App.tsx` — navigation + providers (theme, store, fonts).
- `lib/` — `theme`, `store` (AsyncStorage persistence), `nlp` (intelligence), `brain` (responses),
  `voice` (Web Speech STT/TTS), `useConversation` (turn engine), `types`.
- `components/` — `VoiceOrb`, `TabBar`, `Screen`, `MessageBubble`, `DateTimeField`, `ui`.
- `screens/` — Landing, Auth, Dashboard, Assistant, Chat, Tasks, Reminders, Calendar, Memory,
  History, Recommendations, Notifications, Settings, Privacy, Help.

## 🎙️ Voice
Voice capture uses the browser **Web Speech API** (best in Chrome/Edge desktop or Android). When unavailable,
the UI shows a clear message and you can type requests instead — no fake functionality. Speech is only captured
during an active session you start; there is **no background recording**.
<img width="1792" height="1024" alt="5YnBvx8g1QF_i-RcnzDz8NGy2-8k81l173VIl0uv7PMxy3AEBd40l02jehLH8flBbXhGAG31ICczHKp93ui1aGHims5kJEeEZh2PMETVd-_7BNa4MznMKDjSdZjDyvnZuw_wfewVp7_vp35uJWjZB2hQBgnPj_FsMOQuc76cVRPfPmdXEDUAxr6LwBk1nUXO" src="https://github.com/user-attachments/assets/4139995e-86b5-4683-bd5f-14ff894e13ee" />

## 🚀 Run locally
```bash
npm install
npx expo start        # press w for web, or scan QR for device
```

## 📦 Build / export
```bash
npx expo export --platform all
```

## 🔐 Configuration
The app works with no keys. To integrate external cloud AI/voice providers, copy `.env.example` → `.env`
and wire them through a backend (never expose secrets in the client).

## 🧪 Tested scenarios
English / Telugu / mixed input, ambiguous dates (asks to confirm the time), reminder & task CRUD,
memory deletion, confirm-before-save on every sensitive action, empty/loading/error states.
