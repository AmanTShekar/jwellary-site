# Build & Dev Commands

| Task              | Command              |
|-------------------|----------------------|
| Dev server        | `npm run dev`        |
| Build             | `npm run build`      |
| Start production  | `npm start`          |
| Lint              | `npm run lint`       |
| Sanity Studio dev | `npm run sanity`     |
| Sanity Studio build| `npm run sanity:build`|
| Prisma migrate    | `npx prisma migrate dev --name init` |
| Prisma studio     | `npx prisma studio`  |
| Generate client   | `npx prisma generate`|

## Stack
- Next.js 16 (App Router, src dir) + TypeScript + Tailwind v4
- Prisma + PostgreSQL
- NextAuth v5 (credentials provider)
- pdfkit (PDF export)
- lucide-react (icons)

## Structure
- `src/app` — pages & API routes
- `src/components` — UI components
- `src/lib` — db client, auth, utils
- `src/services` — business logic (framework-free)
- `prisma/schema.prisma` — database schema

## Admin Dashboard (localhost:3000/admin)
- **Analytics** — Revenue (MTD/total), order counts, status breakdown, recent orders
- **Orders** — List all orders, change status dropdown, PDF export, add tracking number
- **Bookings** — List/manage bookings, change status
- **Custom Orders** — List/manage custom design requests, change status
- **Products** — CRUD: add/edit/delete products with price, material, collection assignment
- **Collections** — CRUD: add/edit/delete collections with product counts
- **Messages** — Inbox with read/unread status, view message detail, delete

## Sanity CMS
- `npm run sanity` starts Studio at localhost:3333
- Schemas: **Page** (hero + rich content sections), **Collection**, **Product** (images, pricing, SEO)
- After adding content in Sanity, set `NEXT_PUBLIC_SANITY_PROJECT_ID` in `.env.local` to wire frontend

## Notes
- Run `npx prisma generate` after cloning.
- Copy `.env.example` to `.env.local` and fill values before running dev.
- Admin credentials: admin@levor.com / admin1234 (seed)
- User credentials: user@levor.com / user1234 (seed)
- Email notifications log to console by default. Set `RESEND_API_KEY` in `.env.local` for production sending. `ADMIN_EMAIL` env var controls the admin notification recipient (default: admin@levor.com). `FROM_EMAIL` env var controls the sender address (default: noreply@levor.com).
