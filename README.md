# Apon Air Travels

A pnpm/Turborepo monorepo containing the public travel website and its admin panel.

| App | URL | Description |
| --- | --- | --- |
| **Web** (public site) | http://localhost:3000 | Customer-facing website |
| **Admin panel** | http://localhost:4000 | CMS / dashboard |

---

## 1. Requirements

- **Node.js 22 or newer** (`node -v`)
- **pnpm 9.15** (`pnpm -v`) — used for dependency installation
- **MongoDB** — either a local instance or a MongoDB Atlas connection string

> `npm run dev` is supported, but dependencies must be installed with **pnpm** first
> (the workspace packages use the `workspace:*` protocol, which npm cannot install).

Enable pnpm if you do not have it:

```bash
corepack enable
corepack prepare pnpm@9.15.0 --activate
# or: npm install -g pnpm@9.15.0
```

---

## 2. Install dependencies

From the project root:

```bash
pnpm install
```

---

## 3. Environment variables

Each app reads its own `.env` file. Copy the examples and fill in real values:

```bash
cp apps/web/.env.example apps/web/.env
cp apps/admin/.env.example apps/admin/.env
cp .env.example .env          # used by the database seed script
```

Important values:

| Variable | Used by | Notes |
| --- | --- | --- |
| `DATABASE_URL` | all | `mongodb://localhost:27017/apon-air-travels` or an Atlas URI |
| `AUTH_SECRET` | web, admin | Long random string |
| `NEXT_PUBLIC_APP_URL` | web, admin | `http://localhost:3000` (web) / `http://localhost:4000` (admin) |
| `CLOUDINARY_*` | web, admin | Media/image uploads |
| `RESEND_API_KEY` | web, admin | Contact form email |

The web app must use `NEXT_PUBLIC_APP_URL=http://localhost:3000`, and the admin app
must use `NEXT_PUBLIC_APP_URL=http://localhost:4000`.

---

## 4. Seed the database

This creates the admin user and sample content:

```bash
npm run db:seed
```

Default admin login created by the seed:

```
Email:    admin@aponairtravels.com
Password: admin123
```

Change this password after the first login in production.

---

## 5. Run the project (development)

```bash
npm run dev
```

This starts **both** apps at the same time:

- Web: **http://localhost:3000**
- Admin: **http://localhost:4000**

Run only one of them if needed:

```bash
npm run dev:web      # web only  -> http://localhost:3000
npm run dev:admin    # admin only -> http://localhost:4000
```

Stop the servers with `Ctrl + C`.

---

## 6. Build and run for production

```bash
npm run build          # builds every app
npm run start:web      # serves the web app on http://localhost:3000
npm run start:admin    # serves the admin app on http://localhost:4000
```

`npm run start` is an alias for `npm run start:web`.

---

## 7. All scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start web + admin in development |
| `npm run dev:web` | Start only the web app (port 3000) |
| `npm run dev:admin` | Start only the admin app (port 4000) |
| `npm run build` | Build all apps and packages |
| `npm run start` / `start:web` | Start the built web app (port 3000) |
| `npm run start:admin` | Start the built admin app (port 4000) |
| `npm run lint` | Lint all packages |
| `npm run typecheck` | Type-check all packages |
| `npm run clean` | Remove build output and `.next` folders |
| `npm run format` | Format the codebase with Prettier |
| `npm run db:seed` | Seed the database using the root `.env` |

---

## 8. Project structure

```
.
├── apps/
│   ├── web/                 # Public website (Next.js, port 3000)
│   └── admin/               # Admin dashboard (Next.js, port 4000)
├── packages/
│   ├── auth/                # Authentication helpers
│   ├── config/              # Shared TypeScript / tooling config
│   ├── database/            # Mongoose models + connection
│   ├── lib/                 # Shared libraries
│   ├── types/               # Shared TypeScript types
│   ├── ui/                  # Shared UI components
│   └── utils/               # Shared utilities
├── scripts/
│   ├── seed.ts              # Database seed script
│   ├── migrate-to-atlas.ts  # Move local data to Atlas
│   └── dev.sh               # Local MongoDB + seed + dev helper
├── turbo.json               # Turborepo task configuration
└── package.json             # Root scripts
```

---

## 9. Using a local MongoDB

If you prefer a local database instead of Atlas:

1. Start MongoDB on port `27017`.
2. Set `DATABASE_URL=mongodb://localhost:27017/apon-air-travels` in
   `apps/web/.env`, `apps/admin/.env`, and the root `.env`.
3. Run `npm run db:seed`.

The helper script `scripts/dev.sh` can start the bundled local MongoDB, seed it,
and launch the dev servers in one step:

```bash
bash scripts/dev.sh
```

---

## 10. Troubleshooting

| Problem | Fix |
| --- | --- |
| `EADDRINUSE: port 3000/4000` | Another dev server is running. Stop it or free the port (`lsof -i:3000`). |
| `pnpm: command not found` | Install pnpm (see Requirements) — Turborepo uses it to run package scripts. |
| Database connection error | Check `DATABASE_URL` in both app `.env` files and that MongoDB/Atlas is reachable. |
| Changes not showing | Restart `npm run dev`, or delete `apps/*/.next` and run `npm run clean`. |
| Admin login fails | Run `npm run db:seed` and use `admin@aponairtravels.com` / `admin123`. |
| Wrong app URL / redirects | Confirm `NEXT_PUBLIC_APP_URL` is `3000` for web and `4000` for admin. |
