# CaterPro Client

Next.js (App Router) + BetterAuth frontend for the CaterPro catering management platform.

## Setup
1. `npm install`
2. Create `.env.local` (never commit it) with: `BETTER_AUTH_URL`, `NEXT_PUBLIC_APP_URL`, `NEXT_PUBLIC_API_URL`, `BETTER_AUTH_SECRET`, `MONGODB_URI`, `DB_NAME`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME`, `NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET`, `SEED_ADMIN_NAME`, `SEED_ADMIN_EMAIL`, `SEED_ADMIN_PASSWORD`.
3. `npm run dev`
4. Create the admin once: `npm run seed:admin`

## Auth overview
- `src/lib/auth.ts` BetterAuth (MongoDB adapter, email/password, Google, JWT plugin). `role` and `isActive` cannot be set from user input.
- `src/lib/session.ts` server helpers: `getSession()`, `requireRole()`.
- `src/lib/api.ts` / `api-client.ts` call the Express API with a fresh JWT.
- `src/proxy.ts` redirects signed-out visitors away from `/dashboard/*`.

## Admin features
- `/dashboard/admin/managers` list, search, activate or deactivate, and `/new` to create a manager (admin only, no session switch).
- `/dashboard/admin/customers` list, search, activate or deactivate.
- Deactivating a user ends their sessions, hides a manager's packages from the public, and blocks API access immediately.

## Public pages
- `/` home: hero search, featured packages, occasions, how it works
- `/packages` backend filtered list (search, category, price, guests, sort, pagination)
- `/packages/[id]` printed-menu details with a live guest estimator
- The "Book This Package" button goes to `/book/[id]` (booking form). Signed-out visitors are sent to sign in first.

## Bookings
- `/book/[id]` booking request form (customers only)
- `/dashboard/{customer|manager|admin}/bookings` list and `/[id]` details with the course tracker
- Notification bell in the dashboard header (polls every 30 seconds and shows a toast for new items)

## Payments
- Customers see a Pay button on completed, unpaid bookings. Only the booking id is sent; the server decides the amount.
- `/payment/status` re-checks with the server and shows paid, pending or failed.
- `/dashboard/{customer|manager}/payments` and `/dashboard/admin/transactions` list payments with a verified-only total.

## Package and category management
- Manager: `/dashboard/manager/packages` list, `/new` and `/[id]/edit` with Cloudinary upload (unsigned preset). Without Cloudinary keys the form still works by pasting image links.
- Admin: `/dashboard/admin/categories` (create, edit, deactivate, delete) and `/dashboard/admin/packages` (hide, delete).
- Packages that already have bookings are archived when deleted, so old bookings keep their menu and price.

## Dashboards and assistant
- Overview pages for customer, manager and admin show stats, status distribution, monthly revenue or spending, popular packages, and recent bookings.
- The "Ask CaterPro" chat widget appears on public pages and the customer dashboard.

## Reviews and profile
- Review form appears on a completed, paid booking. Reviews show on the package page and as home page testimonials.
- `/dashboard/profile`: details, manager business details, change password.

## CaterPro
CaterPro is a catering service management platform: customers book packages and pay after the service is completed.

- Live site: https://cater-pro-client-eight.vercel.app
- Server API: https://cater-pro-server-cfzw.vercel.app

## Key features
- Role-based dashboards for Admin, Catering Manager and Customer
- Package search, filtering, sorting and booking
- SSLCommerz payment after service completion
- AI catering assistant, wishlist, PDF quotation and event calendar

## npm packages
Dependencies: @radix-ui/react-alert-dialog, @vercel/functions, @radix-ui/react-label, @radix-ui/react-slot, class-variance-authority, clsx, tailwind-merge, better-auth, jspdf, mongodb, motion, next, react, react-dom, server-only, sonner, zod

Dev dependencies: @tailwindcss/turbopack, @types/node, @types/react, @types/react-dom, eslint, eslint-config-next, tailwindcss, tsx, typescript

## UI library
shadcn/ui components (button, input, label, card) in `src/components/ui`, styled with the CaterPro colours.
