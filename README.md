# Urban Platter

Premium QR-based dine-in restaurant ordering app built with Next.js 15 App Router, TypeScript, Tailwind CSS, Firebase-ready services, Zustand, React Hook Form, Zod, Framer Motion and PWA assets.

## Features

- Secure table QR routes: `/order/[tableId]?token=secureRandomToken`
- Table token validation, session creation, 2-hour session expiry model
- Guest ordering with optional Firebase Google authentication hook
- Menu search, category filters, veg/non-veg filters, sorting, favorites and item notes
- Cart with quantity controls, GST and grand total
- UPI QR payment workflow with transaction ID and optional screenshot field
- Live order tracking with animated status progress and service requests
- Kitchen dashboard for new, preparing and ready orders
- Cashier dashboard for UPI verification, active tables, receipts and table closure
- Super Admin dashboard with menu, table, order and analytics management screens
- PWA manifest, app icon, service worker and installable shell
- Demo data for 8 secure tables and all requested menu categories

## Routes

- `/` landing
- `/order/TBL-05?token=tbl05-premium-8f2a` secure QR demo
- `/menu`
- `/cart`
- `/payment`
- `/track-order`
- `/admin`
- `/admin/orders`
- `/admin/menu`
- `/admin/tables`
- `/admin/analytics`
- `/kitchen`
- `/cashier`

## Firebase Setup

Copy `.env.example` to `.env.local` and add your Firebase web app keys. The app runs with demo data without Firebase keys, but `src/lib/firebase.ts` is ready for Authentication, Firestore, Storage and optional FCM.

```bash
npm install
npm run dev
npm run lint
npm run build
```

## Deployment

Deploy to Vercel as a standard Next.js app. Add the Firebase env vars in Vercel Project Settings, then publish Firestore rules from `firestore.rules`.

## Production Notes

The demo uses local seeded data for UX completeness. For a live restaurant, move token validation and session creation into trusted server actions or Firebase Cloud Functions so table tokens, IP address capture and session closure cannot be forged from the client.
