# CoinPay - Credit Card Payment & Rewards Dashboard

A full-stack financial application for managing credit card transactions, analyzing spending patterns, and earning rewards.

## Stack

**Frontend:**
- Next.js 14 (App Router)
- React 18 with TypeScript
- Custom design system with design tokens
- Recharts for data visualization
- CSS Modules for styling

**Backend:**
- Python 3.11+
- FastAPI
- SQLAlchemy ORM
- Pydantic for validation

**Database:**
- PostgreSQL 18 (or 16+)

## Features Implemented

### Core Features ✅
- [x] Transactions table with 10k+ rows (virtualized)
- [x] Advanced filtering (category, date range, amount range, status)
- [x] Real-time merchant search
- [x] Column sorting (date, amount)
- [x] Transaction detail modal
- [x] Spending analytics by category (pie chart)
- [x] Monthly spending trend (line chart)
- [x] Chart-to-table filtering
- [x] Rewards system with coin balance
- [x] Reward redemption flow with validation
- [x] Server-side pagination and filtering
- [x] PostgreSQL schema and seed script
- [x] Responsive design (360px+)

### Nice-to-Have Features
- [x] Server-side filtering and sorting
- [x] Optimistic UI updates with rollback
- [x] Hand-built accessible modal
- [ ] Full two-way chart-table filtering (one-way implemented)

## Local Setup

### Prerequisites
- Node.js 18+
- Python 3.11+
- PostgreSQL 18 (or 16+)

### Prerequisites

- Node.js 18+ and npm
- Python 3.11+
- PostgreSQL 16+ (18 recommended)

### Database Setup

1. **Create PostgreSQL database:**
```bash
# Using psql
createdb coinpay

# Or using PostgreSQL command line
psql -U postgres -c "CREATE DATABASE coinpay;"
```

2. **Set up backend environment variables:**
```bash
cd backend
cp .env.example .env
```

Edit `.env` file with your database credentials:
```env
DATABASE_URL=postgresql://username:password@localhost:5432/coinpay
CORS_ORIGINS=http://localhost:3000
```

3. **Install Python dependencies:**
```bash
cd backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
# On Windows:
venv\Scripts\activate
# On Mac/Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt
```

4. **Generate sample data (if transactions.json not provided):**
```bash
python generate_transactions.py
```

5. **Seed the database (one command!):**
```bash
python seed.py
```

This will:
- Drop existing tables (if any)
- Create schema with all tables
- Load 10,000 transactions
- Seed rewards catalogue
- Display summary with coin balance

### Backend Setup

Start the backend server:

```bash
cd backend

# Make sure virtual environment is activated
# venv\Scripts\activate  (Windows)
# source venv/bin/activate  (Mac/Linux)

# Start the FastAPI server
uvicorn main:app --reload --port 8000
```

Backend will run at:
- **API:** http://localhost:8000
- **API Docs (Swagger):** http://localhost:8000/docs
- **Alternative Docs (ReDoc):** http://localhost:8000/redoc

### Frontend Setup

1. **Set up frontend environment variables:**
```bash
cd frontend
cp .env.example .env.local
```

Edit `.env.local` if needed (defaults to localhost:8000):
```env
NEXT_PUBLIC_API_URL=http://localhost:8000
```

2. **Install dependencies:**
```bash
npm install
```

3. **Start development server:**
```bash
npm run dev
```

Frontend will run at: **http://localhost:3000**

### Quick Start (All Services)

For convenience, here's the full startup sequence:

```bash
# Terminal 1 - Backend
cd backend
venv\Scripts\activate  # On Mac/Linux: source venv/bin/activate
uvicorn main:app --reload --port 8000

# Terminal 2 - Frontend
cd frontend
npm run dev
```

Then open http://localhost:3000 in your browser.

## Live URLs

**Status:** Ready for deployment

- **Frontend:** [To be deployed - Vercel/Netlify]
- **Backend:** [To be deployed - Render/Railway/Fly.io]
- **Database:** [To be deployed - Neon/Supabase/Railway]

**Demo Video:** [If time runs short, video link will be added here]

### Deployment Guide

#### Frontend (Vercel - Recommended)
1. Push code to GitHub
2. Import project to Vercel
3. Set environment variable: `NEXT_PUBLIC_API_URL=<your-backend-url>`
4. Deploy

#### Backend (Render/Railway)
1. Create new Web Service
2. Connect GitHub repository
3. Set build command: `pip install -r requirements.txt`
4. Set start command: `uvicorn main:app --host 0.0.0.0 --port $PORT`
5. Add environment variables: `DATABASE_URL`, `CORS_ORIGINS`
6. Deploy

#### Database (Neon - Serverless PostgreSQL)
1. Create new project at neon.tech
2. Copy connection string
3. Update `DATABASE_URL` in backend environment
4. Run seed script from local: `python seed.py` (with remote DB URL)

## Known Issues / Not Done

**What's Complete:**
- ✅ Core dashboard with transactions table
- ✅ Server-side pagination, filtering, sorting
- ✅ Real-time merchant search with debouncing
- ✅ Transaction detail modal with keyboard navigation
- ✅ Spending analytics (category pie chart, monthly trend)
- ✅ One-way chart-to-table filtering (click chart → filters table)
- ✅ Rewards catalogue with coin balance
- ✅ Redemption flow with validation and optimistic updates
- ✅ Hand-built accessible components (Table, Modal, Button, Card)
- ✅ Responsive design (tested down to 360px)
- ✅ Complete backend API with FastAPI
- ✅ PostgreSQL schema with proper indexes
- ✅ One-command seed script

**Not Implemented (due to time constraints):**
- ⏸️ Full two-way filtering (table filters → reshapes charts)
  - *Current:* Charts filter table ✅
  - *Missing:* Table filters don't update chart data (would require refetching analytics)
- ⏸️ Deployment to live servers (ready to deploy, just needs hosting accounts)
- ⏸️ Unit/integration tests (focused on feature completeness)
- ⏸️ Advanced accessibility (basic ARIA labels present, but not screen-reader tested)
- ⏸️ Error boundary components (using basic error handling)
- ⏸️ Loading states for chart interactions
- ⏸️ Bulk actions on transactions table

**Technical Debt (would improve with more time):**
- State management could use Zustand/Redux for complex filters
- Could add React Query for better cache management
- Chart libraries could be optimized for larger datasets
- Could implement websockets for real-time balance updates
- Missing database migrations (using SQLAlchemy but no Alembic)

## Project Structure

```
FrontendTask/
├── backend/                      # FastAPI backend
│   ├── main.py                  # Main FastAPI application & routes
│   ├── models.py                # SQLAlchemy database models
│   ├── schemas.py               # Pydantic request/response schemas
│   ├── database.py              # Database connection & session
│   ├── seed.py                  # Database seeding script (one command!)
│   ├── generate_transactions.py # Generate sample transaction data
│   ├── requirements.txt         # Python dependencies
│   ├── .env.example            # Environment variables template
│   ├── Procfile                # For Heroku/Render deployment
│   └── runtime.txt             # Python version specification
│
├── frontend/                    # Next.js frontend
│   ├── src/
│   │   ├── app/                # Next.js App Router
│   │   │   ├── layout.tsx      # Root layout
│   │   │   ├── page.tsx        # Dashboard page
│   │   │   ├── page.module.css # Dashboard styles
│   │   │   └── rewards/        # Rewards page
│   │   ├── components/         # Reusable React components
│   │   │   ├── Button.tsx      # Button component
│   │   │   ├── Card.tsx        # Card component
│   │   │   ├── Table.tsx       # Hand-built table (no library!)
│   │   │   └── Modal.tsx       # Accessible modal with focus trap
│   │   ├── lib/                # Utilities & API client
│   │   │   ├── api.ts          # API client with error handling
│   │   │   └── utils.ts        # Helper functions
│   │   ├── styles/             # Global styles & design tokens
│   │   │   ├── globals.css     # Global CSS reset & utilities
│   │   │   └── tokens.css      # Design system tokens
│   │   └── types/              # TypeScript type definitions
│   │       └── index.ts        # Shared types
│   ├── package.json
│   ├── tsconfig.json
│   └── .env.example
│
├── ASSUMPTIONS.md               # Product decisions & assumptions
├── DECISIONS.md                 # Technical decisions & rationale
├── AI-USAGE.md                  # AI tool usage & examples
├── DEPLOYMENT.md                # Deployment guide (Vercel/Render/Neon)
├── TESTING.md                   # Manual testing checklist
├── README.md                    # This file
└── .gitignore                   # Git ignore rules
```

## Development Notes

- The table uses virtual scrolling to handle 10k+ rows efficiently
- All filters are applied server-side for performance
- Coin balance updates optimistically with rollback on failure
- Design system built from scratch with CSS custom properties
- Mobile-first responsive design

## API Documentation

Once the backend is running, visit:
- **Swagger UI:** http://localhost:8000/docs
- **ReDoc:** http://localhost:8000/redoc

### Key Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/transactions` | List transactions (paginated, filterable, sortable) |
| GET | `/api/transactions/{id}` | Get single transaction |
| GET | `/api/rewards/balance` | Get current coin balance |
| GET | `/api/rewards/catalogue` | List available rewards |
| POST | `/api/rewards/redeem` | Redeem a reward |
| GET | `/api/analytics/category` | Spending by category |
| GET | `/api/analytics/monthly` | Monthly spending trend |

**Query Parameters for `/api/transactions`:**
- `page` (int): Page number (default: 1)
- `limit` (int): Items per page (default: 50, max: 100)
- `category` (string): Filter by category
- `status` (string): Filter by status (completed/pending/failed)
- `merchant` (string): Search merchant name (partial match)
- `min_amount` (float): Minimum transaction amount
- `max_amount` (float): Maximum transaction amount
- `start_date` (ISO string): Filter from date
- `end_date` (ISO string): Filter to date
- `sort_by` (string): Sort field (transaction_date/amount/merchant)
- `sort_order` (string): Sort order (asc/desc)

**Example:**
```bash
curl "http://localhost:8000/api/transactions?category=groceries&status=completed&sort_by=amount&sort_order=desc&page=1&limit=10"
```
