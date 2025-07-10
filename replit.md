# E-commerce Application

## Overview

This is a full-stack e-commerce application built with React (frontend) and Express.js (backend). The application features a modern Amazon-like interface with support for product browsing, cart management, and payment processing via Stripe. It includes both traditional card payments and stablecoin payment options.

## Recent Changes (January 2025)

- ✓ Built complete Amazon-style checkout demo with Stripe Payment Element integration
- ✓ **Unified single checkout experience** with both card and crypto payment options
- ✓ **Integrated real Stripe crypto payments** supporting USDC only (removed USDT, PYUSD)
- ✓ Enabled multi-network crypto support (Ethereum, Solana, Polygon) through Stripe
- ✓ Resolved iframe navigation restrictions for crypto payments with proper redirect handling
- ✓ Removed duplicate checkout flows - single unified checkout for all payment methods
- ✓ Added sample electronics product catalog with featured products
- ✓ Created persistent shopping cart functionality using session IDs for guest users
- ✓ Designed Amazon-themed UI with authentic styling and colors
- ✓ Fixed TypeScript compatibility issues and React import errors
- ✓ Configured Stripe API with latest version (2025-06-30.basil)
- ✓ Updated payment flow to use Stripe's native crypto.link.com redirect for wallet connection
- ✓ **Enhanced payment method display** to show actual payment method (card brand, USDC, Amazon Pay)
- ✓ **Amazon Pay UI prepared** but requires Stripe Dashboard activation (Settings → Payments → Payment Methods → Wallets)

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter for client-side routing
- **State Management**: React Context API for cart state, TanStack Query for server state
- **UI Components**: shadcn/ui components built on Radix UI primitives
- **Styling**: Tailwind CSS with custom Amazon-themed color palette
- **Build Tool**: Vite for development and bundling

### Backend Architecture
- **Framework**: Express.js with TypeScript
- **Database**: PostgreSQL with Drizzle ORM
- **Session Management**: Cookie-based sessions for guest users
- **Payment Processing**: Stripe for both card and potential stablecoin payments
- **Development**: Hot reloading with Vite middleware integration

## Key Components

### Database Schema
Located in `shared/schema.ts`, defines:
- **Users**: Basic user information and addresses
- **Products**: Product catalog with pricing, inventory, and featured status
- **Cart Items**: Shopping cart with support for both authenticated and guest users
- **Orders**: Order tracking with payment details and status
- **Order Items**: Individual items within orders

### Frontend Pages
- **Home**: Product listing with featured products section
- **Cart**: Shopping cart management with quantity updates
- **Checkout**: Multi-step checkout with shipping and payment
- **Confirmation**: Order confirmation and tracking

### Backend Services
- **Storage Interface**: Abstracted data layer supporting both memory and database storage
- **Route Handlers**: RESTful API endpoints for products, cart, and orders
- **Payment Integration**: Stripe payment intent creation and processing

### Payment System
- **Stripe Integration**: Card payment processing with payment intents
- **Stablecoin Support**: UI preparation for cryptocurrency payments (0% fee messaging)
- **Guest Checkout**: Session-based cart management for non-authenticated users

## Data Flow

1. **Product Browsing**: Products fetched from database, displayed with inventory status
2. **Cart Management**: Items added to cart (stored by session ID for guests)
3. **Checkout Process**: 
   - Shipping address display (currently hardcoded)
   - Payment method selection (card or stablecoin options)
   - Stripe payment intent creation
   - Order creation and confirmation
4. **Order Tracking**: Orders stored with payment details and status updates

## External Dependencies

### Core Dependencies
- **Database**: Neon Database (PostgreSQL) via `@neondatabase/serverless`
- **ORM**: Drizzle ORM for type-safe database operations
- **Payments**: Stripe for payment processing
- **UI**: Radix UI primitives with shadcn/ui component library
- **State Management**: TanStack Query for server state caching

### Development Tools
- **TypeScript**: Full type safety across frontend and backend
- **Tailwind CSS**: Utility-first styling with custom design system
- **Vite**: Fast development server and optimized builds
- **ESBuild**: Production server bundling

## Deployment Strategy

### Build Process
- **Frontend**: Vite builds React app to `dist/public`
- **Backend**: ESBuild bundles Express server to `dist/index.js`
- **Database**: Drizzle migrations in `migrations/` directory

### Environment Configuration
- **DATABASE_URL**: PostgreSQL connection string
- **STRIPE_SECRET_KEY**: Stripe API key for payment processing
- **VITE_STRIPE_PUBLIC_KEY**: Stripe publishable key for frontend

### Production Setup
- Express server serves static React build
- Database migrations applied via `db:push` script
- Session-based cart persistence for guest users
- Stripe webhooks for payment confirmation (webhook endpoint structure present but implementation needed)

The application uses a monorepo structure with shared TypeScript types between frontend and backend, ensuring type safety across the entire stack. The architecture supports both authenticated users and guest checkout flows, with cart persistence handled via session IDs.