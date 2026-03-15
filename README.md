# FlowBoard — Agency Project Management SaaS

A production-grade project management platform for agencies managing client work. Built with Next.js 14, Supabase, Stripe, and Tailwind CSS.

---

## Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Local Setup](#local-setup)
- [Supabase Setup](#supabase-setup)
- [Stripe Setup](#stripe-setup)
- [Environment Variables](#environment-variables)
- [Running Locally](#running-locally)
- [Deployment to Vercel](#deployment-to-vercel)
- [Architecture](#architecture)
- [Database Schema](#database-schema)
- [API Routes](#api-routes)
- [Permissions Model](#permissions-model)
- [Realtime Features](#realtime-features)
- [Extending FlowBoard](#extending-flowboard)

---

## Features

### Core
- **Multi-workspace** support — users can belong to many workspaces
- **Kanban boards** with drag-and-drop between lists (dnd-kit)
- **Real-time collaboration** via Supabase Realtime
- **Card detail modal** with description, checklist, labels, priority, due dates, comments, and file attachments
- **Activity log** — full audit trail per board
- **File uploads** to Supabase Storage

### Authentication
- Email/password sign up and login
- Google OAuth
- Password reset via email
- Session managed by Supabase Auth Helpers

### Team & Client Access
- Role-based access: **Owner**, **Admin**, **Member**, **Client**
- Invite members by email (with invite link generation)
- Clients see only boards shared with them; cannot edit workspace settings

### Billing
- Stripe Checkout for Pro plan upgrades
- Stripe Customer Portal for subscription management
- Webhook handler for subscription lifecycle events
- Free plan: 1 workspace, 5 boards, 5 members
- Pro plan ($19/month): unlimited everything + client invites + file attachments

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 14 (App Router, TypeScript) |
| Styling | Tailwind CSS, shadcn/ui |
| Animation | Framer Motion |
| Drag & Drop | dnd-kit |
| Backend/DB | Supabase (PostgreSQL) |
| Auth | Supabase Auth (Email + Google OAuth) |
| Storage | Supabase Storage |
| Realtime | Supabase Realtime |
| Payments | Stripe Checkout + Webhooks |
| State | Zustand |
| Deployment | Vercel |

---

## Project Structure

```
flowboard/
├── src/
│   ├── app/                          # Next.js App Router
│   │   ├── layout.tsx                # Root layout
│   │   ├── page.tsx                  # Landing page
│   │   ├── error.tsx                 # Global error boundary
│   │   ├── not-found.tsx             # 404 page
│   │   ├── login/page.tsx            # Login
│   │   ├── signup/page.tsx           # Sign up
│   │   ├── reset-password/page.tsx   # Password reset
│   │   ├── invite/[token]/page.tsx   # Invite acceptance
│   │   ├── dashboard/                # Main dashboard
│   │   ├── workspace/[workspaceId]/
│   │   │   ├── board/[boardId]/      # Kanban board
│   │   │   ├── settings/             # Workspace settings
│   │   │   └── billing/              # Billing & plans
│   │   └── api/
│   │       ├── auth/callback/        # OAuth callback
│   │       ├── billing/
│   │       │   ├── checkout/         # Stripe Checkout
│   │       │   └── portal/           # Stripe Portal
│   │       ├── webhooks/stripe/      # Stripe webhooks
│   │       ├── notifications/        # Notification CRUD
│   │       ├── cards/[cardId]/       # Card operations
│   │       └── workspaces/[id]/boards/ # Board operations
│   ├── components/
│   │   ├── ui/                       # shadcn/ui primitives
│   │   ├── board/                    # BoardCard, ListColumn
│   │   ├── cards/                    # TaskCard, SortableTaskCard
│   │   ├── dashboard/                # ActivityFeed
│   │   ├── layout/                   # NotificationBell
│   │   ├── modals/                   # TaskModal, InviteMemberModal,
│   │   │                             #   CreateWorkspaceModal, CreateBoardModal
│   │   └── workspace/                # WorkspaceSwitcher
│   ├── hooks/
│   │   ├── useWorkspace.ts
│   │   ├── useRealtimeBoard.ts
│   │   └── useNotifications.ts
│   ├── lib/
│   │   ├── supabase.ts               # Supabase client helpers
│   │   ├── stripe.ts                 # Stripe client + plan config
│   │   ├── store.ts                  # Zustand global store
│   │   └── utils.ts                  # cn(), formatters, constants
│   ├── styles/
│   │   └── globals.css
│   ├── types/
│   │   └── database.ts               # Full TypeScript types from DB
│   └── middleware.ts                 # Auth protection middleware
├── supabase/
│   └── migrations/
│       └── 001_initial_schema.sql    # Complete DB schema + RLS + triggers
├── .env.local.example
├── next.config.js
├── tailwind.config.ts
├── tsconfig.json
└── package.json
```

---

## Local Setup

### Prerequisites

- Node.js 18+
- npm or pnpm
- A Supabase account (free): https://supabase.com
- A Stripe account (free): https://stripe.com

### 1. Clone and install

```bash
git clone <your-repo-url>
cd flowboard
npm install
```

### 2. Copy environment file

```bash
cp .env.local.example .env.local
```

---

## Supabase Setup

### 1. Create a new Supabase project

Go to https://supabase.com → New project. Choose a region close to your users.

### 2. Run the database schema

In the Supabase Dashboard:
1. Navigate to **SQL Editor**
2. Paste the entire contents of `supabase/migrations/001_initial_schema.sql`
3. Click **Run**

This creates all tables, indexes, RLS policies, triggers, storage buckets, and realtime publications.

### 3. Enable Google OAuth (optional)

1. Supabase Dashboard → **Authentication** → **Providers** → Google
2. Enable it and add your **Google Client ID** and **Client Secret**
3. In Google Cloud Console, add your Supabase callback URL: `https://<your-project>.supabase.co/auth/v1/callback`

### 4. Get your API keys

Supabase Dashboard → **Settings** → **API**:

```
NEXT_PUBLIC_SUPABASE_URL=https://xxxxxxxxxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
SUPABASE_SERVICE_ROLE_KEY=eyJ...   ← keep this secret, server-only
```

---

## Stripe Setup

### 1. Create products and prices

In Stripe Dashboard → **Products** → **Add product**:

- Name: `FlowBoard Pro`
- Pricing: `$19.00 USD` / month (recurring)

Copy the **Price ID** (starts with `price_...`).

### 2. Get API keys

Stripe Dashboard → **Developers** → **API keys**:

```
STRIPE_SECRET_KEY=sk_test_...
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_PRO_PRICE_ID=price_...
```

### 3. Set up webhooks

#### For local development:

Install the Stripe CLI:
```bash
brew install stripe/stripe-cli/stripe
stripe login
stripe listen --forward-to localhost:3000/api/webhooks/stripe
```

This will output your `STRIPE_WEBHOOK_SECRET` (starts with `whsec_...`).

#### For production (Vercel):

1. Stripe Dashboard → **Developers** → **Webhooks** → **Add endpoint**
2. Endpoint URL: `https://your-domain.vercel.app/api/webhooks/stripe`
3. Select events:
   - `checkout.session.completed`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`
   - `invoice.payment_failed`
4. Copy the **Signing secret** as `STRIPE_WEBHOOK_SECRET`

### 4. Enable Customer Portal

Stripe Dashboard → **Settings** → **Billing** → **Customer portal** → Configure and save.

---

## Environment Variables

Fill in `.env.local`:

```bash
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://xxxxxxxxxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

# Stripe
STRIPE_SECRET_KEY=sk_test_51...
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_51...
STRIPE_WEBHOOK_SECRET=whsec_...
STRIPE_PRO_PRICE_ID=price_...

# App
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

---

## Running Locally

```bash
npm run dev
```

Open http://localhost:3000.

In a separate terminal, run Stripe webhooks forwarding:
```bash
stripe listen --forward-to localhost:3000/api/webhooks/stripe
```

---

## Deployment to Vercel

### 1. Push to GitHub

```bash
git init
git add .
git commit -m "Initial FlowBoard commit"
git remote add origin https://github.com/yourname/flowboard.git
git push -u origin main
```

### 2. Import on Vercel

1. Go to https://vercel.com/new
2. Import your GitHub repository
3. Framework preset: **Next.js** (auto-detected)
4. Add all environment variables from `.env.local`
   - Change `NEXT_PUBLIC_APP_URL` to your production URL (e.g., `https://flowboard.vercel.app`)

### 3. Update Supabase auth redirect URLs

Supabase Dashboard → **Authentication** → **URL Configuration**:

- **Site URL**: `https://your-domain.vercel.app`
- **Redirect URLs**: Add `https://your-domain.vercel.app/auth/callback`

### 4. Update Stripe webhook endpoint

Replace `localhost:3000` with your Vercel domain in the Stripe Dashboard webhook settings.

### 5. Deploy

```bash
vercel --prod
```

Or it deploys automatically on every push to `main`.

---

## Architecture

### Data Flow

```
User Browser
    │
    ├── Next.js App Router (Client + Server Components)
    │       │
    │       ├── Supabase Client (anon key) ──→ Database (RLS-protected)
    │       │                               ──→ Storage (file uploads)
    │       │                               ──→ Realtime (live updates)
    │       │
    │       └── API Routes (server-side)
    │               ├── Stripe (checkout, portal)
    │               └── Supabase Admin (service role)
    │
    └── Stripe Webhooks ──→ /api/webhooks/stripe ──→ Update workspace plan
```

### Authentication Flow

```
1. User visits /login
2. Chooses email/password or Google OAuth
3. On success → /auth/callback
4. Callback upserts user profile in public.users
5. Redirect to /dashboard
6. Middleware checks session on every protected route
```

### Realtime Architecture

Supabase Realtime subscribes to PostgreSQL logical replication:

```
Board page subscribes to:
  - cards WHERE board_id = {boardId}
  - lists WHERE board_id = {boardId}
  - comments (any change)
  - card_checklist_items (any change)

Dashboard subscribes to:
  - notifications WHERE user_id = {userId}
```

---

## Database Schema

```
users
  id (FK → auth.users)
  email, name, avatar_url
  created_at, updated_at

workspaces
  id, name, slug, description, logo_url
  owner_id → users
  plan (free | pro)
  stripe_customer_id, stripe_subscription_id

workspace_members
  workspace_id → workspaces
  user_id → users
  role (owner | admin | member | client)
  invite_token, invite_accepted

boards
  id, workspace_id → workspaces
  title, description, cover_color
  visibility (workspace | private | client)
  created_by → users

lists
  id, board_id → boards
  title, position, color

cards
  id, list_id → lists, board_id → boards
  title, description, due_date, position
  priority (none | low | medium | high | urgent)
  labels (text array)
  created_by → users

card_members      → cards × users
card_checklist_items → cards
comments          → cards × users
attachments       → cards (Supabase Storage URLs)
activity_logs     → workspaces × boards × cards × users
notifications     → users
```

---

## API Routes

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/notifications` | Get user notifications |
| PATCH | `/api/notifications` | Mark notifications read |
| POST | `/api/billing/checkout` | Create Stripe Checkout session |
| POST | `/api/billing/portal` | Open Stripe Customer Portal |
| POST | `/api/webhooks/stripe` | Stripe webhook handler |
| GET | `/api/workspaces/:id/boards` | List workspace boards |
| POST | `/api/workspaces/:id/boards` | Create board |
| GET | `/api/cards/:id` | Get card with all relations |
| PATCH | `/api/cards/:id` | Update card |
| DELETE | `/api/cards/:id` | Delete card |

Most real-time data operations are done directly with the Supabase client from the browser (protected by RLS policies).

---

## Permissions Model

| Action | Owner | Admin | Member | Client |
|--------|-------|-------|--------|--------|
| Create/delete workspace | ✅ | ❌ | ❌ | ❌ |
| Edit workspace settings | ✅ | ✅ | ❌ | ❌ |
| Invite/remove members | ✅ | ✅ | ❌ | ❌ |
| Create/delete boards | ✅ | ✅ | ✅ | ❌ |
| Create/move cards | ✅ | ✅ | ✅ | ❌ |
| Comment on cards | ✅ | ✅ | ✅ | ✅ |
| Upload files | ✅ | ✅ | ✅ | ✅ |
| View boards | ✅ | ✅ | ✅ | Client boards only |
| Manage billing | ✅ | ❌ | ❌ | ❌ |

---

## Realtime Features

FlowBoard uses Supabase Realtime for live collaboration:

1. **Card movement** — dragging a card to another list updates all connected clients instantly
2. **Comments** — new comments appear live without refresh
3. **Checklist changes** — toggling items syncs in real time
4. **Notifications** — new notifications delivered via Realtime INSERT events

To test realtime: open two browser windows on the same board and drag a card in one window.

---

## Extending FlowBoard

### Add email notifications (Resend)

```typescript
// In your webhook or server action:
import { Resend } from "resend";
const resend = new Resend(process.env.RESEND_API_KEY);

await resend.emails.send({
  from: "FlowBoard <noreply@flowboard.app>",
  to: recipientEmail,
  subject: "You've been assigned a task",
  html: `<p>...</p>`,
});
```

### Add search (full-text)

Supabase supports full-text search. Add a `search_vector` column to cards:

```sql
ALTER TABLE cards ADD COLUMN search_vector tsvector;
CREATE INDEX idx_cards_search ON cards USING gin(search_vector);
CREATE TRIGGER cards_search_update BEFORE INSERT OR UPDATE ON cards
  FOR EACH ROW EXECUTE FUNCTION tsvector_update_trigger(search_vector, 'pg_catalog.english', title, description);
```

### Add board templates

Create a `board_templates` table and a `POST /api/boards/from-template` route that duplicates lists and default cards.

### Add time tracking

Add `time_entries` table with `card_id`, `user_id`, `started_at`, `ended_at`. Display total tracked time in the card modal.

---

## Common Issues

### "Invalid API key" from Stripe
Make sure you're using **test** keys locally (`sk_test_...`) and **live** keys in production.

### Supabase RLS blocking queries
Check that the user is authenticated. Use Supabase Dashboard → **Authentication** → **Logs** to debug.

### Google OAuth redirect mismatch
Make sure your Supabase callback URL is listed in your Google OAuth app's Authorized Redirect URIs.

### Realtime not working
Ensure you've run `ALTER PUBLICATION supabase_realtime ADD TABLE ...` for each table in the migration SQL.

---

## License

MIT — use this as a foundation for your own SaaS product.
