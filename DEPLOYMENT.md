# Deployment Guide

## Environment Variables

The following environment variables are required for deployment:

### Required Variables

- `NEXT_PUBLIC_API_URL` - API base URL for the admin dashboard (default: https://admin.gulshansweetsny.com)
- `NEXT_PUBLIC_ADMIN_URL` - Admin dashboard URL for notifications (default: https://admin.gulshansweetsny.com)
- `NEXT_PUBLIC_DASHBOARD_URL` - Dashboard URL for CORS headers (default: https://admin.gulshansweetsny.com)
- `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` - Stripe publishable key for client-side payments
- `STRIPE_SECRET_KEY` - Stripe secret key for server-side payment processing

### Optional Variables (Email Notifications)

- `SMTP_HOST` - SMTP server host
- `SMTP_PORT` - SMTP server port (default: 587)
- `SMTP_USER` - SMTP username
- `SMTP_PASS` - SMTP password
- `MAIL_FROM` - From email address for notifications
- `ADMIN_EMAIL` - Admin email for order notifications (default: syeddhussainusa@gmail.com)
- `NOTIFY_EMAIL` - Notification email address

## Deployment Fixes Applied

### 1. Zustand Persist Middleware SSR Issue
**File:** `app/Components/RestaurantOrderingSystem/store/restaurantStore.js`

**Problem:** The Zustand persist middleware was trying to access localStorage during server-side rendering, causing build failures.

**Fix:** Added client-side check to only apply persist middleware in the browser:
```javascript
const isClient = typeof window !== 'undefined';

export const useRestaurantStore = create(
  isClient ? persist(...) : (set, get) => ({...})
);
```

### 2. Menu Service API Calls During SSR
**File:** `app/Components/RestaurantOrderingSystem/services/menuService.js`

**Problem:** API calls were being made during server-side rendering, causing build failures.

**Fix:** Added check to skip API calls during SSR:
```javascript
static async fetchMenuData() {
  if (typeof window === 'undefined') {
    console.log('Skipping API call during SSR/build time');
    return { menuData: {}, categoryDisplayNames: {}, isUsingFallback: false };
  }
  // ... rest of the code
}
```

### 3. Missing ADMIN_API_URL
**Files:** 
- `app/api/contact/route.js`
- `app/api/catering-orders/route.js`

**Problem:** Undefined ADMIN_API_URL variable causing runtime errors.

**Fix:** Added proper default value:
```javascript
const ADMIN_API_URL = process.env.NEXT_PUBLIC_ADMIN_URL || 'https://admin.gulshansweetsny.com';
```

### 4. Next.js Configuration
**File:** `next.config.mjs`

**Changes:**
- Added `admin.gulshansweetsny.com` to image remote patterns
- Added `output: 'standalone'` for optimized Vercel deployment
- Added `unoptimized: false` to ensure image optimization works correctly

## Vercel Deployment

1. Push your code to GitHub
2. Connect your repository to Vercel
3. Add environment variables in Vercel project settings
4. Deploy

The build should now complete successfully without prerender errors.

## Local Development

1. Copy environment variables to `.env.local`
2. Run `npm install` or `yarn install`
3. Run `npm run dev` or `yarn dev`
4. Open http://localhost:3000
