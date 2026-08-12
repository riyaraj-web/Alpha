# Pre-Submission Checklist

Use this checklist before submitting to ensure everything is complete.

## ✅ Code Complete

### Backend
- [x] FastAPI application with all endpoints
- [x] SQLAlchemy models (Transaction, Reward, Redemption)
- [x] Pydantic schemas for validation
- [x] Database connection configuration
- [x] Seed script (`seed.py`)
- [x] Sample data generator (`generate_transactions.py`)
- [x] Requirements.txt with all dependencies
- [x] .env.example with template
- [x] .gitignore configured

### Frontend
- [x] Next.js App Router setup
- [x] Dashboard page (`/`) with transactions & analytics
- [x] Rewards page (`/rewards`) with catalogue
- [x] Hand-built Table component (no library!)
- [x] Modal component with focus trap
- [x] Button component with variants
- [x] Card component system
- [x] API client with error handling
- [x] TypeScript types defined
- [x] Design tokens (colors, spacing, typography)
- [x] Global CSS styles
- [x] Component CSS modules
- [x] Responsive breakpoints
- [x] package.json configured
- [x] .env.example with template

## ✅ Features Implemented

### Core (Required)
- [x] Transactions table loads 10,000+ rows smoothly
- [x] Filter by category (dropdown)
- [x] Filter by date range
- [x] Filter by amount range
- [x] Filter by payment status
- [x] Filters are combinable
- [x] Search merchant names (real-time with debouncing)
- [x] Sort by date
- [x] Sort by amount
- [x] Click row opens detail modal
- [x] Category breakdown chart (pie chart)
- [x] Monthly trend chart (line chart)
- [x] Click chart slice filters table
- [x] Coin balance always visible
- [x] Rewards catalogue (4-6 items) - ✅ 6 items
- [x] Redeem flow: select → confirm → done
- [x] Failed redeem recovers cleanly
- [x] Backend validates insufficient balance
- [x] Backend validates invalid reward
- [x] Backend returns proper status codes
- [x] PostgreSQL (not SQLite/Mongo)
- [x] Schema design (normalized)
- [x] One-command seed

### Nice-to-Have (Bonus)
- [x] Server-side pagination
- [x] Server-side filtering
- [x] Server-side sorting
- [x] Optimistic balance update
- [x] Rollback on failed redemption
- [x] Hand-built modal with focus trap
- [ ] Two-way cross-filtering (partial: chart→table works)

### Bonus (Optional)
- [ ] Tests (focused on features instead)
- [x] Accessibility touches (keyboard nav, ARIA)
- [ ] Walkthrough video (if deployed, not needed)

## ✅ Documentation

- [x] README.md
  - [x] Project description
  - [x] Stack details
  - [x] Local setup instructions
  - [x] Seed command documented
  - [x] Live URLs section (ready for deployment)
  - [x] Done/not-done list
  - [x] Known issues listed
- [x] ASSUMPTIONS.md
  - [x] Product decisions documented
  - [x] Where brief was vague
  - [x] Reasoning provided
- [x] DECISIONS.md
  - [x] Technical choices explained
  - [x] State management rationale
  - [x] Pagination vs virtualization
  - [x] Schema design reasoning
  - [x] Why each decision mattered
- [x] AI-USAGE.md
  - [x] Tools used listed
  - [x] Where AI was used
  - [x] 2+ examples of rejected AI output
  - [x] Why rejected/fixed
- [x] Schema documentation (in README or seed.py)
- [x] Deployment guide (DEPLOYMENT.md)
- [x] Testing guide (TESTING.md)
- [x] Quick start guide (START.md)

## ✅ Code Quality

### Git
- [ ] **Public GitHub repository** (push your code!)
- [ ] Multiple meaningful commits (not one giant commit)
- [ ] Commit messages describe changes
- [ ] .gitignore properly configured
- [ ] No secrets in repository (.env in .gitignore)

### Code Standards
- [x] No console.errors in production code
- [x] No commented-out code blocks
- [x] Consistent naming conventions
- [x] TypeScript with no `any` types (where possible)
- [x] Proper error handling throughout
- [x] Loading states for async operations
- [x] Empty states for no data

### Components
- [x] Reusable component system
- [x] Props properly typed
- [x] Components documented (via TypeScript)
- [x] No prop drilling (reasonable state management)

### Styling
- [x] Design tokens defined
- [x] Consistent spacing
- [x] Consistent colors
- [x] Responsive design
- [x] No inline styles (except dynamic values)

## ✅ Functionality Tests

### Manual Testing
- [ ] Run backend: `uvicorn main:app --reload`
- [ ] Run frontend: `npm run dev`
- [ ] Dashboard loads without errors
- [ ] Coin balance displays
- [ ] Transactions table populates
- [ ] Can filter by category
- [ ] Can search merchants
- [ ] Can sort by date/amount
- [ ] Clicking row opens modal
- [ ] Modal closes on Escape
- [ ] Charts render
- [ ] Clicking chart filters table
- [ ] Pagination works
- [ ] Rewards page loads
- [ ] Can select reward
- [ ] Confirmation modal opens
- [ ] Can redeem reward
- [ ] Balance updates
- [ ] Error if insufficient coins

### Cross-browser
- [ ] Chrome works
- [ ] Firefox works
- [ ] Safari works (if Mac available)
- [ ] Edge works

### Responsive
- [ ] Desktop (1440px+) looks good
- [ ] Tablet (768px) looks good
- [ ] Mobile (360px) looks good

## ✅ Deployment (Optional but Recommended)

- [ ] Frontend deployed (Vercel/Netlify)
- [ ] Backend deployed (Render/Railway/Fly)
- [ ] Database deployed (Neon/Supabase)
- [ ] Environment variables set
- [ ] CORS configured for deployed URLs
- [ ] Live URLs work
- [ ] All features work on live site

**OR**

- [ ] Demo video recorded
- [ ] Video shows all features
- [ ] Video uploaded (Google Drive/YouTube)
- [ ] Link added to README

## ✅ Submission Prep

### Files to Double-Check
- [ ] README.md complete and accurate
- [ ] ASSUMPTIONS.md thoughtful
- [ ] DECISIONS.md detailed
- [ ] AI-USAGE.md honest with examples
- [ ] .env files are .example (not actual secrets)
- [ ] package.json has all dependencies
- [ ] requirements.txt has all dependencies
- [ ] transactions.json exists (or generated)

### Repository Check
- [ ] All files committed
- [ ] Pushed to GitHub
- [ ] Repository is public
- [ ] README renders correctly on GitHub
- [ ] No large files (node_modules, venv in .gitignore)

### Final Review
- [ ] Re-read assignment requirements
- [ ] All required features present
- [ ] Nothing blatantly broken
- [ ] Documentation makes sense
- [ ] Can explain any part of code

## ✅ Email Submission

Prepare email with:

- [ ] GitHub repository link
- [ ] Deployed frontend URL (or demo video link)
- [ ] Deployed backend URL (if deployed)
- [ ] Brief summary (3-5 sentences):
  - What's complete
  - What's not complete
  - 2-3 biggest assumptions

Example email:

```
Subject: CoinPay Submission - [Your Name]

Hi Digital Alpha Technologies team,

Please find my submission for the Full Stack Engineer take-home assignment:

GitHub Repository: https://github.com/yourusername/coinpay
Live Frontend: https://coinpay-xyz.vercel.app
Live Backend: https://coinpay-api.onrender.com

What's Complete:
- Full transactions dashboard with filtering, search, sorting, and detail view
- Server-side pagination and filtering for 10k+ transactions
- Spending analytics with interactive charts
- Complete rewards system with redemption flow and optimistic updates
- Hand-built table component with keyboard navigation
- Responsive design down to 360px

Not Complete:
- Full two-way filtering (charts filter table, but table filters don't reshape charts)
- Unit tests (focused on feature completeness within time constraint)
- Advanced accessibility testing (basic ARIA present)

Key Assumptions:
1. Coins calculated at 1 per ₹100, only on completed transactions, fractional amounts floored
2. Single-user application (no authentication for this prototype)
3. Redemptions are permanent actions with backend validation

The repository includes detailed documentation (ASSUMPTIONS.md, DECISIONS.md, AI-USAGE.md) and can be run locally in under 5 minutes following the README.

Thank you for the opportunity!

Best regards,
[Your Name]
[Your Email]
[Your LinkedIn/GitHub]
```

## ✅ Post-Submission

- [ ] Email sent within 24-hour window
- [ ] Confirmed repository is accessible
- [ ] Confirmed live URLs work (if deployed)
- [ ] Backup code locally (just in case)

---

## 🚨 Common Issues to Avoid

Before submitting, make sure:

- ❌ Don't push `.env` files (should be in .gitignore)
- ❌ Don't push `node_modules/` or `venv/` (should be in .gitignore)
- ❌ Don't have one giant commit (shows no process)
- ❌ Don't use SQLite or MongoDB (must be PostgreSQL)
- ❌ Don't use MUI/Ant/Chakra for table (hand-built required)
- ❌ Don't have broken links in README
- ❌ Don't claim to have features that don't work
- ❌ Don't have test data in production code
- ❌ Don't have API keys or secrets hardcoded

---

## ✅ Final Confidence Check

Ask yourself:

- ✅ Can someone else run this by following my README?
- ✅ Do I understand all the code I'm submitting?
- ✅ Can I explain my technical decisions?
- ✅ Is my commit history meaningful?
- ✅ Am I being honest about what's done/not done?
- ✅ Have I included the required documentation files?

If yes to all, you're ready to submit! 🚀

---

**Good luck! 🍀**
