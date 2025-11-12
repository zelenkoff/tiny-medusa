# Tenant Dashboard

A multi-tenant e-commerce dashboard built with Next.js, Medusa.js UI, and TypeScript. This dashboard provides tenant administrators with a clean interface to manage their store's products, orders, and customers.

## Features

- **Authentication**: Secure login via Medusa backend tenant admin auth
- **Dashboard Overview**: Key metrics and recent activity
- **Product Management**: View and manage store products
- **Order Management**: Track and manage customer orders
- **Customer Management**: View and manage customer data
- **Responsive Design**: Built with Medusa UI components

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **UI**: Medusa UI + Tailwind CSS
- **Language**: TypeScript
- **Authentication**: HTTP-only cookies + JWT
- **Testing**: Playwright

## Setup

1. **Environment Variables**:
   ```bash
   cp .env.local.example .env.local
   ```

   Configure:
   ```env
   MEDUSA_BACKEND_URL=http://localhost:9000
   NEXT_PUBLIC_APP_URL=http://localhost:3000
   NODE_ENV=development
   ```

2. **Install Dependencies**:
   ```bash
   npm install
   ```

3. **Start Development Server**:
   ```bash
   npm run dev
   ```

4. **Build for Production**:
   ```bash
   npm run build
   npm start
   ```

## Testing

Run Playwright tests:
```bash
npm test
```

Run tests with UI:
```bash
npm run test:ui
```

## Project Structure

```
tenant-dashboard/
├── app/                    # Next.js App Router
│   ├── api/               # API routes
│   │   ├── login/         # Authentication
│   │   ├── logout/        # Logout
│   │   └── proxy/         # Backend proxy
│   ├── dashboard/         # Protected dashboard routes
│   ├── login/             # Login page
│   └── layout.tsx         # Root layout
├── components/            # Reusable UI components
├── lib/                   # Utilities and types
├── tests/                 # Playwright tests
└── middleware.ts          # Route protection
```

## Authentication Flow

1. User visits `/dashboard` → redirected to `/login` if not authenticated
2. User enters credentials → POST to `/api/login`
3. API proxies to Medusa backend `/tenant-admin/login`
4. On success, sets HTTP-only cookie with JWT token
5. User redirected to dashboard with full access
6. All API calls proxy through `/api/proxy/*` with auth headers

## Development Notes

- Uses `any` types are avoided - all APIs are typed with Zod schemas
- Server components fetch data directly from local proxy endpoints
- Authentication state managed via HTTP-only cookies for security
- Error handling includes automatic logout on 401 responses

## License

This project is part of the Medusa multi-tenant setup.