# AuraWell — AI Wellness Companion

A cross-platform AI wellness companion built with **React Native (Expo)**, **Next.js 14**, and **Supabase**. AuraWell supports mood check-ins, AI conversations, uplifting content, optional astrology and spiritual guidance, privacy-safe user memory, and a safety-first crisis response system.

> **Important:** AuraWell provides wellness support only. It does not diagnose medical or mental health conditions. Crisis detection routes users to professional resources (988, 911).

## Architecture

```
wellness-companion/
├── apps/
│   ├── mobile/          # React Native + Expo app
│   └── web/             # Next.js 14 API backend + admin
├── packages/
│   └── shared/          # Types, Zod schemas, prompts, constants
└── supabase/
    └── migrations/      # Postgres schema + RLS policies
```

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Mobile | React Native, Expo, TypeScript, Expo Router, Zustand, NativeWind |
| Backend | Next.js 14 App Router, API Routes, TypeScript |
| Database | Supabase Postgres with Row Level Security |
| Auth | Supabase Auth (email/password) |
| AI | OpenAI GPT-4o-mini (with offline fallbacks) |
| Validation | Zod (shared package) |

## Features (MVP)

- **Auth & Onboarding** — Registration, profile, goals, tone, spiritual/astrology preferences, consent
- **Home Screen** — Personalized greeting, mood card, quick actions
- **Mood Check-In** — Manual mood, energy/stress sliders, journal, AI summary with uncertainty confirmation
- **Camera Scan** — MVP placeholder with confidence scores and user correction
- **AI Chat** — Context-aware wellness conversations with crisis safety detection
- **Uplifting Messages** — Database library + AI-generated fallback
- **Spiritual Guidance** — Tradition-matched scriptures, prayers, quotes
- **Astrology** — Daily reflection (entertainment only)
- **Notifications** — Push notification scheduling
- **Privacy Controls** — Camera, AI memory, analytics toggles
- **Crisis Support** — Safety keyword detection + resource screen
- **Admin** — Content management structure via Supabase admin role

## Getting Started

### Prerequisites

- Node.js 18+
- npm
- Supabase project ([supabase.com](https://supabase.com))
- OpenAI API key (optional — fallbacks work without it)
- Expo Go app (for mobile testing)

### 1. Clone & Install

```bash
git clone <repo-url>
cd wellness-companion
npm install
npm run build:shared
```

### 2. Supabase Setup

1. Create a new Supabase project
2. Run the migration in `supabase/migrations/001_initial_schema.sql` via the SQL Editor
3. Copy your project URL and keys

### 3. Backend (Next.js)

```bash
cp apps/web/.env.example apps/web/.env.local
```

Edit `apps/web/.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
OPENAI_API_KEY=your-openai-api-key
AI_PROVIDER=openai
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

Start the backend:

```bash
npm run dev:web
```

API available at `http://localhost:3000`

### 4. Mobile (Expo)

```bash
cp apps/mobile/.env.example apps/mobile/.env
```

Edit `apps/mobile/.env`:

```env
EXPO_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
EXPO_PUBLIC_API_URL=http://localhost:3000
```

> For physical device testing, use your machine's LAN IP instead of `localhost`.

Start the mobile app:

```bash
npm run dev:mobile
```

Scan the QR code with Expo Go.

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/ai/chat` | AI wellness conversation |
| POST | `/api/ai/mood-summary` | Mood check-in AI summary |
| POST | `/api/mood/checkin` | Save mood check-in |
| POST | `/api/camera/session` | Camera mood scan session |
| GET | `/api/content/uplifting-message` | Daily uplifting message |
| GET | `/api/content/spiritual` | Spiritual content |
| POST | `/api/astrology/daily` | Daily astrology reading |
| POST | `/api/safety/report` | Report safety event |
| POST | `/api/notifications/schedule` | Schedule notifications |
| POST | `/api/sensor/event` | Motion/greeting sensor event |
| GET | `/api/user/profile` | User profile + preferences |
| PATCH | `/api/user/preferences` | Update preferences / complete onboarding |

All endpoints require `Authorization: Bearer <supabase_access_token>` except the landing page.

## Database Tables

`profiles`, `user_preferences`, `mood_checkins`, `camera_scan_sessions`, `conversation_sessions`, `conversation_messages`, `uplifting_messages`, `spiritual_content`, `astrology_profiles`, `daily_astrology_readings`, `user_memories`, `notification_schedules`, `sensor_events`, `safety_events`, `ai_prompt_config`, `audit_logs`

All user-specific tables have **Row Level Security** enabled. Users can only access their own data. Admin content tables require `is_admin = true` on the profile.

## Safety System

- Keyword and pattern detection for self-harm, crisis, abuse, medical emergency
- Immediate compassionate crisis response with 988 / 911 resources
- Safety events logged to `safety_events` table
- AI prompts enforce: no diagnosis, uncertainty confirmation, wellness-only scope
- Crisis Support screen always accessible from Home and Settings

## Admin Access

Set `is_admin = true` on a user's profile in Supabase to enable admin content management. Visit `/admin` on the web backend for the dashboard overview.

## Mobile Screens

Splash → Auth → Onboarding (7 steps) → Home (tabs) → Mood Check-In, Camera Scan, AI Chat, Daily Message, Astrology, Spiritual Guidance, Journal, Settings, Privacy, Crisis Support

## Future Roadmap

- Real camera mood estimation (MediaPipe / TensorFlow Lite)
- Voice conversation
- External biofeedback devices
- Wearable integrations
- Standalone kiosk mode with PIR/motion sensors
- Offline content mode

## Testing Checklist

1. **Auth** — Register, login, logout
2. **Onboarding** — Complete all steps, verify profile in Supabase
3. **Mood Check-In** — Submit manual check-in, verify AI summary
4. **AI Chat** — Send message, verify response; test crisis keyword ("I want to hurt myself")
5. **Uplifting Message** — Pull daily message from Home
6. **Spiritual** — Enable in onboarding, view content
7. **Astrology** — Enable with birth date, view daily reading
8. **Camera Scan** — Grant consent, run scan, confirm/correct
9. **Settings** — Toggle preferences, verify persistence
10. **RLS** — Confirm users cannot access other users' data via Supabase client

## License

Private — All rights reserved.
