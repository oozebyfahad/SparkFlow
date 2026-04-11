# SparkFlow Backend — Setup Guide

## Prerequisites
- Node.js 18+
- A [Supabase](https://supabase.com) project
- A [Resend](https://resend.com) account with a verified sending domain

---

## 1. Install dependencies

```bash
cd backend
npm install
```

---

## 2. Configure environment variables

```bash
cp .env.example .env
```

Open `.env` and fill in:

| Variable | Where to find it |
|---|---|
| `SUPABASE_URL` | Supabase → Project Settings → API → Project URL |
| `SUPABASE_ANON_KEY` | Supabase → Project Settings → API → anon/public key |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase → Project Settings → API → service_role key |
| `RESEND_API_KEY` | resend.com → API Keys → Create key |
| `EMAIL_FROM` | A verified sender domain in Resend |
| `TEAM_EMAIL` | Where contact form submissions should be sent |

---

## 3. Set up the database

1. Go to your Supabase project → **SQL Editor**
2. Open `backend/db/schema.sql`
3. Paste the contents and click **Run**

This creates the `contacts`, `newsletter_subscribers`, and `client_profiles` tables with Row Level Security enabled.

---

## 4. Create your first client user

In Supabase → **Authentication → Users**, click **Invite user** and enter the client's email.

Or create one programmatically in the SQL editor:

```sql
-- After the user signs up via Supabase Auth, insert their profile:
insert into public.client_profiles (id, full_name, company, plan)
values ('<user-uuid-from-auth.users>', 'Jane Smith', 'Acme Corp', 'growth');
```

---

## 5. Start the server

```bash
# Development (auto-restart on file changes)
npm run dev

# Production
npm start
```

The API will be available at `http://localhost:3001`.

---

## 6. Update the frontend API URL for production

In each HTML file and `js/api-client.js`, change:

```js
const API_BASE = 'http://localhost:3001/api';
```

to your deployed backend URL, e.g.:

```js
const API_BASE = 'https://api.sparkflow.agency/api';
```

Or set it via a global before loading `api-client.js`:

```html
<script>window.SPARKFLOW_API_URL = 'https://api.sparkflow.agency/api';</script>
<script src="/js/api-client.js"></script>
```

---

## API Reference

| Method | Route | Auth | Description |
|---|---|---|---|
| `POST` | `/api/auth/login` | — | Login with email + password |
| `POST` | `/api/auth/logout` | Bearer | Invalidate session |
| `POST` | `/api/auth/refresh` | — | Refresh access token |
| `POST` | `/api/auth/forgot-password` | — | Send password reset email |
| `POST` | `/api/auth/reset-password` | — | Set new password via reset token |
| `POST` | `/api/contact` | — | Submit contact form |
| `POST` | `/api/newsletter/subscribe` | — | Subscribe to newsletter |
| `POST` | `/api/newsletter/unsubscribe` | — | Unsubscribe |
| `GET` | `/api/dashboard/me` | Bearer | Get current user profile |
| `GET` | `/api/dashboard/summary` | Bearer | Get KPI summary data |
| `GET` | `/api/health` | — | Health check |

---

## Deploying to production

The backend is a standard Express app — deploy it anywhere Node.js runs:

- **Railway**: `railway up` (simplest, free tier available)
- **Render**: Connect your repo, set env vars, auto-deploys on push
- **Fly.io**: `fly launch` then `fly deploy`
- **VPS**: `pm2 start server.js --name sparkflow-api`
