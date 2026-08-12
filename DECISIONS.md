# Technical Decisions

This document explains the key technical choices made during development and the reasoning behind them.

## Frontend Architecture

### Next.js App Router
**Decision**: Use Next.js 14 with App Router instead of Pages Router.

**Reasoning**: 
- Modern React patterns with Server Components where beneficial
- Better performance with automatic code splitting
- Cleaner routing structure
- However, using primarily Client Components for this interactive dashboard

### State Management
**Decision**: React hooks (useState, useReducer) with Context API, no Redux/Zustand.

**Reasoning**:
- Application state is relatively simple (filters, UI state)
- Server state handled by fetch/SWR pattern
- Avoiding over-engineering for scope of project
- Context for theme/global UI state, local state for components

### Table Implementation
**Decision**: Custom-built table with virtual scrolling (react-window or custom implementation).

**Reasoning**:
- Required by brief to build table without component library
- Virtual scrolling essential for 10k+ rows performance
- Full control over styling and interaction states
- Sticky header, proper focus states, responsive behavior all custom
- Allows demonstration of CSS skills

### Pagination vs Virtualization
**Decision**: Implemented both - server-side pagination as primary, with client-side virtualization as fallback.

**Reasoning**:
- Server-side pagination reduces data transfer (only fetch 50-100 rows at a time)
- Better for filtering and sorting performance
- Client-side virtualization for smooth scrolling within current page
- Hybrid approach gives best of both worlds

### Modal Component
**Decision**: Hand-built modal with focus trap and keyboard support.

**Reasoning**:
- Demonstrates component building skills
- Full control over animation and styling
- Implements accessibility features (focus trap, Escape key, ARIA)
- Lighter than pulling in entire library for one component

## Backend Architecture

### Framework Choice
**Decision**: FastAPI over Flask.

**Reasoning**:
- Built-in async support for better concurrency
- Automatic API documentation (Swagger/OpenAPI)
- Pydantic integration for request/response validation
- Type hints throughout
- Better performance for I/O-bound operations

### API Design
**Decision**: RESTful endpoints with query parameters for filtering.

**Reasoning**:
- GET /api/transactions?category=groceries&status=completed&page=1&limit=50
- Intuitive and standard REST patterns
- Easy to test and document
- Query params for filters more appropriate than POST body

**Endpoints**:
- `GET /api/transactions` - List with filtering, sorting, pagination
- `GET /api/transactions/{id}` - Single transaction detail
- `GET /api/rewards/balance` - Current coin balance
- `GET /api/rewards/catalogue` - Available rewards
- `POST /api/rewards/redeem` - Redeem a reward
- `GET /api/analytics/category` - Spending by category
- `GET /api/analytics/monthly` - Monthly trend data

### Validation & Error Handling
**Decision**: Pydantic schemas for validation, custom exception handlers.

**Reasoning**:
- Type-safe request/response models
- Automatic validation with clear error messages
- Custom HTTP exceptions for business logic errors (insufficient coins)
- Consistent error response format

### Database Layer
**Decision**: SQLAlchemy ORM with separate models.py.

**Reasoning**:
- Abstraction over raw SQL for complex queries
- Type safety with Python
- Easy migrations (though not implemented for time)
- Relationship handling
- Protection against SQL injection

## Database Design

### Schema Structure
**Decision**: Normalized schema with separate tables for transactions, rewards, and redemptions.

**Reasoning**:

```sql
transactions (
  id, merchant, amount, category, 
  status, transaction_date, created_at
)

rewards (
  id, name, description, coin_cost, 
  image_url, available
)

redemptions (
  id, reward_id, coins_spent, 
  redeemed_at
)
```

- Normalized to 3NF to avoid data duplication
- Separate redemptions table for history tracking
- Indexes on frequently queried columns (category, status, transaction_date)
- Coin balance calculated from transactions (not stored separately to avoid sync issues)

### Seed Script
**Decision**: Single Python script that drops/creates schema and loads data.

**Reasoning**:
- Idempotent - can run multiple times safely
- Parses JSON file and transforms data as needed
- Seeds both transactions and reward catalogue
- One command: `python seed.py`

## Performance Optimizations

### Frontend
1. **Virtual scrolling** - Only render visible rows (~20) instead of all 10k
2. **Debounced search** - Wait 300ms after typing before filtering
3. **Memoization** - useMemo for expensive calculations (filtered data)
4. **Code splitting** - Dynamic imports for charts and modal
5. **Image optimization** - Next.js Image component for reward images

### Backend
1. **Database indexing** - Indexes on filter columns
2. **Query optimization** - Select only needed columns
3. **Pagination** - Limit rows returned per request
4. **Connection pooling** - SQLAlchemy connection pool
5. **Async endpoints** - FastAPI async for I/O operations

## Styling Approach

### Design System
**Decision**: Custom design system with CSS custom properties (variables).

**Reasoning**:
- `tokens.css` defines all colors, spacing, typography, shadows
- Reusable component styles
- Dark mode capable (variables can be swapped)
- No runtime overhead like CSS-in-JS
- Full control over design

### CSS Strategy
**Decision**: CSS Modules for component styles.

**Reasoning**:
- Scoped styles prevent conflicts
- Co-located with components
- Type-safe with TypeScript
- No runtime cost
- Better than global CSS for components

### Responsive Design
**Decision**: Mobile-first with breakpoints at 640px, 768px, 1024px.

**Reasoning**:
- Start with mobile constraints
- Progressive enhancement for larger screens
- CSS Grid and Flexbox for layouts
- Table switches to horizontal scroll on mobile with sticky column

## Testing Strategy (Not Fully Implemented)

**Decision**: Focus on critical path - redemption endpoint.

**Reasoning**:
- Time constraints
- Redemption has most complex logic (validation, balance check)
- Would add pytest tests for:
  - Successful redemption
  - Insufficient coins error
  - Invalid reward error
  - Balance calculation accuracy

## Deployment Decisions

**Decision**: Vercel (frontend) + Render/Railway (backend) + Neon (Postgres).

**Reasoning**:
- Vercel optimal for Next.js with zero config
- Render/Railway free tier supports Python + Postgres
- Neon offers serverless Postgres with free tier
- All have straightforward deployment from Git
- Environment variables easy to manage

## Error Handling Philosophy

### Frontend
- Optimistic updates for better UX
- Rollback on failure with clear error message
- Toast notifications for transient errors
- Inline validation for forms
- Loading states everywhere

### Backend
- Specific HTTP status codes (400, 404, 500)
- Structured error responses with message
- Validation errors return field-level details
- Database errors caught and logged
- Transaction rollback on redemption failure

## What I'd Do Differently With More Time

1. **Testing**: Comprehensive test suite (Jest, React Testing Library, Pytest)
2. **State Management**: Consider Zustand for cleaner global state
3. **Caching**: Implement Redis for frequently accessed data
4. **WebSockets**: Real-time balance updates
5. **Migrations**: Alembic for database version control
6. **Monitoring**: Sentry for error tracking, analytics for usage
7. **Accessibility**: Full ARIA labels, screen reader testing
8. **Animation**: Framer Motion for smoother transitions
9. **Documentation**: API documentation, component Storybook
10. **CI/CD**: GitHub Actions for automated testing and deployment
