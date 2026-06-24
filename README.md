# AuraMind — AI Wellness Companion

Cross-platform AI wellness companion built with **React Native (Expo)**, **Next.js 14+**, and **Supabase**.

> **Safety first:** AuraMind provides wellness support only. It does not diagnose medical or mental health conditions. Crisis content triggers safety responses with professional resource links.

## Monorepo structure

```
/apps/mobile     — React Native + Expo + NativeWind + Zustand
/apps/web        — Next.js App Router API backend + admin
/packages/shared — Types, Zod schemas, constants, AI prompts
/supabase        — Postgres schema, RLS policies, seed data
```

## Features (MVP)

| Feature | Status |
|---------|--------|
| Supabase Auth (email/password) | ✅ |
| Onboarding (profile, goals, tone, spiritual, astrology, consent) | ✅ |
| Home screen (greeting, mood card, daily message) | ✅ |
| Mood check-in (manual + sliders + journal) | ✅ |
| Camera mood scan (MVP placeholder + user confirmation) | ✅ |
| AI wellness chat (OpenAI + crisis detection) | ✅ |
| Uplifting messages (DB + API) | ✅ |
| Spiritual content (tradition-matched) | ✅ |
| Astrology daily reflection (entertainment disclaimer) | ✅ |
| Push notification scheduling | ✅ |
| Privacy controls + AI memory consent | ✅ |
| Sensor events (app_open, motion, webhook-ready) | ✅ |
| Admin content structure + seed data | ✅ |
| Row Level Security on all user tables | ✅ |

## Prerequisites

- Node.js 20+
- pnpm 9+
- Supabase project
- OpenAI API key (optional — fallback responses without it)

## Setup

### 1. Install dependencies

```bash
pnpm install
pnpm build:shared
```

### 2. Supabase

1. Create a project at [supabase.com](https://supabase.com)
2. Run the migration: `supabase/migrations/001_initial_schema.sql` in the SQL editor
3. Enable Email auth in Authentication settings

### 3. Backend environment

```bash
cp apps/web/.env.example apps/web/.env.local
```

Fill in:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY` (server only — never in mobile)
- `OPENAI_API_KEY`

### 4. Mobile environment

```bash
cp apps/mobile/.env.example apps/mobile/.env
```

Fill in:
- `EXPO_PUBLIC_SUPABASE_URL`
- `EXPO_PUBLIC_SUPABASE_ANON_KEY`
- `EXPO_PUBLIC_API_URL` (e.g. `http://localhost:3000` or your deployed backend)

### 5. Run

```bash
# Terminal 1 — API backend
pnpm dev:web

# Terminal 2 — Mobile app
pnpm dev:mobile
```

## API routes

| Method | Route | Description |
|--------|-------|-------------|
| POST | `/api/ai/chat` | Context-aware wellness chat |
| POST | `/api/ai/mood-summary` | AI mood summary + confirmation |
| POST | `/api/mood/checkin` | Save mood check-in |
| POST | `/api/camera/session` | Camera scan session (MVP) |
| GET | `/api/content/uplifting-message` | Daily/uplifting message |
| GET | `/api/content/spiritual` | Spiritual content by preference |
| POST | `/api/astrology/daily` | Daily astrology reflection |
| POST | `/api/safety/report` | Log safety event |
| POST/GET | `/api/notifications/schedule` | Notification schedules |
| POST | `/api/sensor/event` | Sensor/motion/webhook events |
| GET/PATCH | `/api/user/profile` | Profile + onboarding |
| GET/PATCH | `/api/user/preferences` | User preferences |

## Database tables

`profiles`, `user_preferences`, `mood_checkins`, `camera_scan_sessions`, `conversation_sessions`, `conversation_messages`, `uplifting_messages`, `spiritual_content`, `astrology_profiles`, `daily_astrology_readings`, `user_memories`, `notification_schedules`, `sensor_events`, `safety_events`, `audit_logs`, `ai_prompt_config`

## Security

- **RLS enabled** on all user-specific tables
- Users can only read/write their own data
- Public content (uplifting messages, spiritual content) readable by authenticated users
- Admin tables require `profiles.is_admin = true`
- Service role key used only in Next.js server routes
- Mobile app uses anon key + Bearer token auth

## Testing checklist

1. **Auth:** Sign up / sign in on mobile
2. **Onboarding:** Complete all steps; verify profile in Supabase
3. **Mood check-in:** Submit manual check-in; confirm AI summary
4. **AI chat:** Send message; verify context-aware response
5. **Crisis:** Type crisis keyword; verify safety screen + event logged
6. **Camera:** Enable consent; run scan; confirm uncertainty prompt
7. **Spiritual/Astrology:** Enable in settings; load content screens
8. **API:** `curl -H "Authorization: Bearer <token>" http://localhost:3000/api/user/profile`

## Future features

- Real camera mood estimation (MediaPipe / TensorFlow Lite)
- Voice conversation
- External biofeedback / wearable integrations
- Standalone kiosk mode with PIR/motion sensors
- Offline content mode

## License

Private — AuraMind AI Wellness Companion
