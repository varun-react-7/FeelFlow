<div align="center">
  <img src="public/logofeelflow.jpg" alt="FeelFlow Logo" width="88" />
  <h1>FeelFlow</h1>
  <p><strong>An AI-powered health, mood, fitness, and productivity web app built with React, Vite, and Supabase.</strong></p>

  <p>
    <img src="https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white" alt="React 19" />
    <img src="https://img.shields.io/badge/Vite-7-646CFF?logo=vite&logoColor=white" alt="Vite 7" />
    <img src="https://img.shields.io/badge/Supabase-Backend-3ECF8E?logo=supabase&logoColor=white" alt="Supabase" />
    <img src="https://img.shields.io/badge/Bootstrap-5-7952B3?logo=bootstrap&logoColor=white" alt="Bootstrap 5" />
    <img src="https://img.shields.io/badge/Chart.js-4-FF6384?logo=chartdotjs&logoColor=white" alt="Chart.js 4" />
    <img src="https://img.shields.io/badge/PWA-Ready-5A0FC8" alt="PWA Ready" />
  </p>
</div>

---

## Overview

**FeelFlow** helps you track daily wellbeing, manage tasks with smart reminders, plan and log workouts, follow curated health news, and chat with a multi-provider AI wellbeing assistant — all inside a responsive, light/dark-themed Progressive Web App.

## Key Features

- **Daily Wellbeing Check-In (`/`)** — Log mood, water intake (glasses), sleep (hours), workout duration (minutes), and daily steps with live progress charts.
- **Analytics Dashboard (`/dashboard`)** — Visualize weekly trends (Monday–Sunday) for steps, water, sleep, workout minutes, and mood using interactive Chart.js graphs with today highlighted.
- **Task Management & Reminders (`/tasks`)** — Create, update, complete, and delete tasks with due dates, configurable reminder intervals, browser/service-worker notifications (desktop & mobile), and IndexedDB offline caching.
- **Workout Management System (`/workouts`)** — Full fitness module backed by Supabase:
  - Custom workout plans with difficulty levels and weekly schedules
  - Predefined exercise library (Upper Body, Lower Body, Core, Cardio)
  - Real-time workout timer and multi-activity running/cardio timer (distance, pace, laps)
  - Session logging (sets, reps, weight, duration, calories)
  - Weekly, monthly, and yearly workout statistics
- **AI Wellbeing Assistant (`/assistant`)** — Conversational guidance for sleep, mood, depression, anxiety management, nutrition, yoga, and fitness with quick-prompt suggestions and support for free, local, and paid AI providers.
- **Curated Wellness News (`/news`)** — Latest health, workout, and mental health articles pulled from Google News RSS (via `rss2json`) with daily `localStorage` caching and hard-reload refresh.
- **Authentication** — Email/password sign-up and sign-in powered by Supabase Auth with persistent sessions.
- **Light / Dark Mode** — Global theme toggle persisted in `localStorage`.
- **PWA Support** — Installable web app with web app manifest (`public/manifest.json`) and service worker (`public/sw.js`).

## Tech Stack

| Layer | Technology |
| --- | --- |
| Frontend | React 19, Vite 7, React Router DOM 6 |
| Styling | Bootstrap 5, Inter font, Animate.css, custom light/dark CSS themes |
| Charts | Chart.js 4, `react-chartjs-2` |
| Backend & Auth | Supabase (`@supabase/supabase-js`) |
| AI Providers | Groq, Hugging Face, Cohere, Ollama (local), OpenAI |
| Offline & Alerts | Service Worker, Web Notifications API, IndexedDB, `localStorage` |

## Project Structure

```text
FeelFlow/
├── public/
│   ├── logofeelflow.jpg          # App icon & logo
│   ├── manifest.json             # PWA manifest
│   └── sw.js                     # Service worker for caching & notifications
├── src/
│   ├── Components/
│   │   ├── AIAssistant.jsx       # Multi-provider AI wellbeing chat
│   │   ├── Auth.jsx              # Supabase login / sign-up screen
│   │   ├── Dashboard.jsx         # Weekly analytics charts
│   │   ├── ExerciseSelector.jsx  # Exercise picker modal
│   │   ├── Homepage.jsx          # Daily check-in & progress charts
│   │   ├── Navbar.jsx            # Navigation bar & theme toggle
│   │   ├── News.jsx              # Curated health/workout/mental health news
│   │   ├── RunningTimer.jsx      # Cardio & running timer
│   │   ├── TaskManagement.jsx    # Tasks CRUD & reminder notifications
│   │   ├── WorkoutManagement.jsx # Workout module container
│   │   ├── WorkoutPlanForm.jsx   # Create / edit workout plans
│   │   ├── WorkoutPlans.jsx      # Workout plans list
│   │   ├── WorkoutSessions.jsx   # Logged workout history
│   │   ├── WorkoutStats.jsx      # Workout statistics dashboard
│   │   └── WorkoutTimer.jsx      # Live workout session timer
│   ├── contexts/
│   │   └── ThemeContext.jsx      # Light / dark theme provider
│   ├── lib/
│   │   ├── ai.js                 # AI provider abstraction
│   │   ├── auth.js               # Supabase auth helpers
│   │   ├── health.js             # Daily & weekly health data service
│   │   ├── news.js               # Google News RSS fetcher with caching
│   │   ├── supabaseClient.js     # Supabase client initialization
│   │   ├── tasks.js              # Tasks CRUD, notifications & IndexedDB
│   │   └── workouts.js           # Workout plans, sessions & stats service
│   ├── App.jsx                   # Routes & shared health/mood state
│   ├── index.css                 # Global & theme styles
│   └── main.jsx                  # Entry point
├── workout_database_schema.sql   # Supabase SQL schema for workouts
└── vite.config.js                # Vite configuration (host: 0.0.0.0, port: 5173)
```

## Getting Started

### Prerequisites

- **Node.js** 18+ and **npm**
- A **Supabase** project (for authentication and data storage)
- An API key for your chosen AI provider — or a local [Ollama](https://ollama.ai/) installation

### 1. Clone and Install

```bash
git clone https://github.com/varun-react-7/FeelFlow.git
cd FeelFlow
npm install
```

### 2. Configure Environment Variables

Create a `.env` file in the project root:

```env
# Supabase (required)
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key

# AI Provider Selection: groq | huggingface | cohere | ollama | openai
VITE_AI_PROVIDER=groq

# Groq (default — free tier)
VITE_GROQ_API_KEY=your_groq_api_key

# Optional alternative AI providers
VITE_HUGGINGFACE_API_KEY=your_huggingface_api_key
VITE_COHERE_API_KEY=your_cohere_api_key
VITE_OPENAI_API_KEY=your_openai_api_key
VITE_OPENAI_BASE_URL=https://api.openai.com/v1
```

> **Security Note:** Never commit your `.env` file to Git. Consider adding `.env` to `.gitignore` before pushing if you store keys locally.

### 3. Set Up Supabase Database

1. **Workout tables** — Run the contents of [`workout_database_schema.sql`](workout_database_schema.sql) in your Supabase SQL Editor. This creates:
   - `workout_plans`
   - `exercises` (pre-seeded with Upper Body, Lower Body, Core, and Cardio exercises)
   - `workout_sessions`
   - `exercise_sets`
   - `workout_plan_exercises`
   - `cardio_sessions`
   - Row Level Security (RLS) policies and indexes

2. **Health & Tasks tables** — Ensure your Supabase project also has the following tables (with RLS enabled for `auth.uid() = user_id`):
   - `daily_health` — `user_id`, `date` (`YYYY-MM-DD`, unique with `user_id`), `mood`, `water_glasses`, `sleep_hours`, `workout_minutes`, `steps`
   - `tasks` — `id`, `user_id`, `title`, `notes`, `due_at`, `reminder_minutes`, `is_completed`, `reminder_sent`, `due_notified`, `created_at`

### 4. Run the App

```bash
npm run dev
```

The dev server starts at `http://localhost:5173` (bound to `0.0.0.0` so it is also reachable on your local network for mobile testing).

## AI Provider Options

Switch providers anytime by updating `VITE_AI_PROVIDER` in `.env` and restarting the dev server.

| Provider | Env Value | Default Model | Cost / Setup |
| --- | --- | --- | --- |
| **Groq** *(recommended)* | `groq` | `llama-3.3-70b-versatile` | Free tier — get a key at [console.groq.com](https://console.groq.com/keys) |
| **Hugging Face** | `huggingface` | `microsoft/DialoGPT-medium` | Free tier with limits — [huggingface.co/settings/tokens](https://huggingface.co/settings/tokens) |
| **Cohere** | `cohere` | `command` | Free trial — [dashboard.cohere.ai](https://dashboard.cohere.ai/api-keys) |
| **Ollama** | `ollama` | `llama3.2` | 100% free & local — install [Ollama](https://ollama.ai/) and run `ollama pull llama3.2` |
| **OpenAI** | `openai` | `gpt-4o-mini` | Paid — supports custom `VITE_OPENAI_BASE_URL` |

## Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm run build` | Build the production bundle into `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run ESLint across the project |

## Additional Documentation

- [`WORKOUT_SYSTEM_README.md`](WORKOUT_SYSTEM_README.md) — Detailed workout management system guide
- [`MOBILE_SETUP.md`](MOBILE_SETUP.md) — Testing and installing FeelFlow on mobile devices
- [`NOTIFICATION_TROUBLESHOOTING.md`](NOTIFICATION_TROUBLESHOOTING.md) — Fixing browser/service-worker notification issues
- [`BACKGROUND_TROUBLESHOOTING.md`](BACKGROUND_TROUBLESHOOTING.md) — Animated background troubleshooting

## Disclaimer

The AI assistant provides general, supportive wellbeing information and is **not** a substitute for professional medical or mental health care. For urgent concerns or severe symptoms, please contact local emergency services or a licensed healthcare professional.

## Author

Built by [@varun-react-7](https://github.com/varun-react-7)
