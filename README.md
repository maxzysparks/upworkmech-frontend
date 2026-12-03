# UpworkMech Frontend

Frontend for the UpworkMech automotive service marketplace (React + TypeScript).

## Live

- **Production**: [https://upworkmech-frontend.vercel.app](https://upworkmech-frontend.vercel.app)
- **Backend API**: separate repository – [maxzysparks/Mech](https://github.com/maxzysparks/Mech)

## Overview

UpworkMech is an automotive service marketplace that connects vehicle owners with
mechanics in Nigeria. The frontend covers mechanic search, job posting, chat,
wallet and payments, analytics, and dispute resolution.

## Tech Stack

| Area | Technology |
|------|------------|
| Framework | React 19 with TypeScript 4.9 |
| Build tool | Create React App (`react-scripts` 5) |
| Styling | Tailwind CSS **3.4** (see [Troubleshooting](#troubleshooting)) plus per-component CSS |
| Routing | React Router DOM 7 |
| Server state | TanStack Query 5 |
| Authentication | [Clerk](https://clerk.com) (`@clerk/clerk-react`) |
| Icons | Lucide React |
| Hosting | Vercel |

## Project Structure

```text
src/
├── components/
│   ├── Pages/            # Page-level components
│   ├── analytics/        # Analytics and earnings views
│   ├── auth/             # Authentication components
│   ├── chat/             # Chat and messaging
│   ├── dashboard/        # Dashboard layouts
│   ├── dispute/          # Dispute management
│   ├── filemanagement/   # File upload and management
│   ├── jobs/             # Job-related components
│   ├── payment/          # Payments and escrow
│   ├── ui/               # Shared UI (modals, support widget, ...)
│   └── verification/     # User verification
├── context/              # React contexts (incl. ClerkAuthContext)
├── hooks/                # Custom hooks
├── pages/                # Route pages
├── services/             # API clients
├── types/                # TypeScript types
└── utils/                # Utilities (incl. service worker / PWA)
api/
└── health.js             # Health-check function served at /health
```

## Getting Started

### Prerequisites

- Node.js 18 or newer (builds are tested on Node 22)
- npm
- Git
- A [Clerk](https://clerk.com) application (for the publishable key)

### Installation

1. **Clone the repository**

   ```bash
   git clone https://github.com/maxzysparks/upworkmech-frontend.git
   cd upworkmech-frontend
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Set up environment variables**

   ```bash
   cp .env.example .env
   ```

   Then edit `.env`:

   ```env
   REACT_APP_API_URL=http://localhost:5000/api
   REACT_APP_CLERK_PUBLISHABLE_KEY=pk_test_your_key_here
   REACT_APP_CHAT_BACKEND_ENABLED=false
   REACT_APP_WEBSOCKET_ENABLED=false
   ```

4. **Start the development server**

   ```bash
   npm start
   ```

   The app is served at `http://localhost:3000`.

To run against the deployed backend instead of a local one, set
`REACT_APP_API_URL=https://mech-xi.vercel.app/api`.

## Available Scripts

| Command | What it does |
|---------|--------------|
| `npm start` | Start the development server |
| `npm run build` | Create a production build in `build/` |
| `npm test` | Run tests |
| `npm run deploy` | Build, then deploy with the Vercel CLI (`vercel --prod`) |
| `npm run eject` | Eject from Create React App (irreversible) |

## Configuration

### Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `REACT_APP_API_URL` | Backend API base URL, including `/api` | Yes |
| `REACT_APP_CLERK_PUBLISHABLE_KEY` | Clerk publishable key (`pk_test_…` or `pk_live_…`) | Yes |
| `REACT_APP_CHAT_BACKEND_ENABLED` | Set to `true` to enable chat features | No (default off) |
| `REACT_APP_WEBSOCKET_ENABLED` | Set to `true` to enable WebSocket features | No (default off) |
| `REACT_APP_WS_URL` | WebSocket URL, used when WebSockets are enabled | No |
| `REACT_APP_ANALYTICS_ENDPOINT` | Optional analytics endpoint | No |

> **Never put secrets in `REACT_APP_*` variables.** Create React App embeds
> them in the public JavaScript bundle. Only public values (such as the Clerk
> *publishable* key) belong here. Secret keys (payment, SMS, banking, etc.) must
> live in the backend.

### Vercel Configuration

`vercel.json` provides:

- Long-lived caching for `/static/*` assets
- SPA routing (all routes fall back to `index.html`)
- Security headers (`X-Content-Type-Options`, `X-Frame-Options`, `X-XSS-Protection`)
- `/health` routed to `api/health.js`

## Deployment

### Vercel

1. Import the GitHub repository into Vercel (it is detected as a Create React App project).
2. In **Project Settings → Environment Variables**, add `REACT_APP_API_URL` and
   `REACT_APP_CLERK_PUBLISHABLE_KEY` (plus any feature flags you use).
   For production, use a **live** Clerk key (`pk_live_…`) and add your production
   domain in the Clerk dashboard.
3. Deploy by pushing to `main` (auto-deploys), or with the CLI:

   ```bash
   npm i -g vercel
   npm run deploy
   ```

> Variables prefixed `REACT_APP_` are read at **build time**. After changing one in
> Vercel, trigger a new deployment for it to take effect.

### Manual Deployment

```bash
npm run build
```

Serve the `build/` folder from any static host and make sure all routes fall back
to `index.html`.

## Progressive Web App

The app registers a service worker for offline support. The "Install UpworkMech"
prompt is intentionally unobtrusive: it only appears from a visitor's second visit,
after about 30 seconds on the site, and **Not now** hides it for 14 days.
The logic lives in `src/utils/serviceWorker.ts`.

## Troubleshooting

**Build fails with** *"It looks like you're trying to use `tailwindcss` directly as a
PostCSS plugin"*
Keep Tailwind on **3.x** (`tailwindcss@^3.4`). Create React App ignores
`postcss.config.js` and loads `tailwindcss` itself, which Tailwind 4 does not
support. Do not upgrade to Tailwind 4 or add `@tailwindcss/postcss` unless you also
move off `react-scripts`.

**I deployed a fix but the live site looks unchanged**
The service worker can serve cached files. Hard-refresh with `Ctrl+Shift+R`, or in
DevTools open *Application → Service Workers → Unregister* and reload.

**Sign-in buttons or other buttons look wrong after adding a new stylesheet**
Create React App bundles all CSS globally, so an unscoped `.btn` / `.btn-primary`
rule in one file affects the whole app. Scope new rules under a component class.
The header/auth buttons are protected by the `.auth-buttons`, `.auth-gate-buttons`
and `.mobile-auth-buttons` rules in `src/App.css`.

**Pages that need a user show "Authentication Required"**
Make sure `REACT_APP_CLERK_PUBLISHABLE_KEY` is set and that the current domain is
allowed in your Clerk application.
