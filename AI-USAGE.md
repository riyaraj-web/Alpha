# AI Tool Usage

## Tools Used

I used Claude (Anthropic) as my primary AI assistant throughout this project for:
- Boilerplate code generation
- API endpoint structure
- SQL query optimization
- TypeScript type definitions
- CSS layout suggestions
- Debugging assistance

## Where AI Was Used

### 1. Backend API Structure (30% AI, 70% manual)
- **Used AI for**: Initial FastAPI route boilerplate, Pydantic schema templates
- **Manually refined**: Business logic, error handling, validation rules
- **Why**: Saved time on repetitive setup, but core logic needed careful design

### 2. Database Schema Design (20% AI, 80% manual)
- **Used AI for**: SQLAlchemy model syntax, relationship definitions
- **Manually refined**: Normalization decisions, index strategy, field types
- **Why**: Schema design requires domain understanding AI doesn't have

### 3. Frontend Components (40% AI, 60% manual)
- **Used AI for**: Component structure templates, TypeScript interfaces
- **Manually refined**: State management, event handlers, styling
- **Why**: AI good at structure, less good at specific UX decisions

### 4. CSS and Styling (50% AI, 50% manual)
- **Used AI for**: Flexbox/Grid layout starting points, responsive breakpoints
- **Manually refined**: Design token values, hover states, animations
- **Why**: AI can suggest layouts but visual polish requires human judgment

### 5. Seed Script (60% AI, 40% manual)
- **Used AI for**: JSON parsing logic, bulk insert operations
- **Manually refined**: Data transformation, error handling
- **Why**: Straightforward task where AI excels at repetitive operations

## Examples of AI Output I Rejected or Fixed

### Example 1: Overly Complex Filtering Logic

**AI Suggested:**
```python
@app.get("/api/transactions")
async def get_transactions(
    category: Optional[str] = None,
    status: Optional[str] = None,
    # ... more params
):
    query = select(Transaction)
    
    filters = []
    if category:
        filters.append(Transaction.category == category)
    if status:
        filters.append(Transaction.status == status)
    # ... 20 more lines of filter building
    
    if filters:
        query = query.where(and_(*filters))
    
    results = await db.execute(query)
    return results.scalars().all()
```

**Problem**: 
- No pagination (would return all 10k rows)
- Inefficient query building
- Missing error handling
- No sorting support

**What I Did Instead:**
```python
@app.get("/api/transactions")
async def get_transactions(
    page: int = 1,
    limit: int = 50,
    category: Optional[str] = None,
    status: Optional[str] = None,
    sort_by: str = "transaction_date",
    sort_order: str = "desc",
    db: Session = Depends(get_db)
):
    # Build query with pagination
    query = db.query(Transaction)
    
    # Apply filters dynamically
    if category:
        query = query.filter(Transaction.category == category)
    if status:
        query = query.filter(Transaction.status == status)
    
    # Apply sorting
    order_column = getattr(Transaction, sort_by)
    query = query.order_by(
        order_column.desc() if sort_order == "desc" else order_column.asc()
    )
    
    # Paginate
    total = query.count()
    transactions = query.offset((page - 1) * limit).limit(limit).all()
    
    return {
        "data": transactions,
        "total": total,
        "page": page,
        "pages": (total + limit - 1) // limit
    }
```

**Why**: AI missed pagination entirely and had verbose filter building. My version handles pagination, sorting, and returns metadata for UI.

### Example 2: Naive Coin Redemption Logic

**AI Suggested:**
```python
@app.post("/api/rewards/redeem")
async def redeem_reward(reward_id: int, db: Session = Depends(get_db)):
    reward = db.query(Reward).get(reward_id)
    
    # Calculate balance
    completed_transactions = db.query(Transaction).filter(
        Transaction.status == "completed"
    ).all()
    
    coins = sum(t.amount // 100 for t in completed_transactions)
    
    if coins >= reward.coin_cost:
        # Create redemption
        redemption = Redemption(
            reward_id=reward_id,
            coins_spent=reward.coin_cost
        )
        db.add(redemption)
        db.commit()
        return {"success": True}
    else:
        return {"success": False, "error": "Insufficient coins"}
```

**Problems**:
1. **Recalculates entire balance on every redemption** - queries all 10k transactions!
2. **No transaction safety** - what if DB commit fails partway?
3. **Wrong HTTP responses** - returns 200 OK even for errors
4. **No input validation** - missing Pydantic schema
5. **Race condition** - two simultaneous redemptions could both succeed

**What I Did Instead:**
```python
# Pydantic schema for validation
class RedeemRequest(BaseModel):
    reward_id: int

@app.post("/api/rewards/redeem")
async def redeem_reward(
    request: RedeemRequest, 
    db: Session = Depends(get_db)
):
    # Validate reward exists
    reward = db.query(Reward).filter(
        Reward.id == request.reward_id,
        Reward.available == True
    ).first()
    
    if not reward:
        raise HTTPException(status_code=404, detail="Reward not found")
    
    # Calculate current balance efficiently
    earned = db.query(
        func.sum(Transaction.amount)
    ).filter(
        Transaction.status == "completed"
    ).scalar() or 0
    
    spent = db.query(
        func.sum(Redemption.coins_spent)
    ).scalar() or 0
    
    current_balance = (earned // 100) - spent
    
    # Validate sufficient balance
    if current_balance < reward.coin_cost:
        raise HTTPException(
            status_code=400, 
            detail=f"Insufficient coins. Need {reward.coin_cost}, have {current_balance}"
        )
    
    # Use database transaction for atomicity
    try:
        redemption = Redemption(
            reward_id=request.reward_id,
            coins_spent=reward.coin_cost
        )
        db.add(redemption)
        db.commit()
        
        return {
            "success": True,
            "coins_spent": reward.coin_cost,
            "remaining_balance": current_balance - reward.coin_cost
        }
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail="Redemption failed")
```

**Why**: 
- Uses database aggregation (SUM) instead of loading all records
- Proper HTTP status codes (400, 404, 500)
- Input validation with Pydantic
- Transaction rollback on failure
- Returns useful information (remaining balance)

### Example 3: Table Component Without Accessibility

**AI Suggested:**
A basic table component with no keyboard navigation, focus management, or ARIA labels.

**What I Fixed:**
- Added `role="table"`, `role="row"`, `role="cell"` for screen readers
- Implemented keyboard navigation (arrow keys, Enter to open detail)
- Focus trap in modal
- Proper focus indicators
- Skip to content link

**Why**: AI often generates functional but not accessible code. Accessibility requires understanding user needs.

## Examples Where AI Was Particularly Helpful

### 1. TypeScript Type Definitions
AI excelled at generating complex TypeScript interfaces from API responses:

```typescript
interface Transaction {
  id: string;
  merchant: string;
  amount: number;
  category: string;
  status: 'completed' | 'pending' | 'failed';
  transaction_date: string;
  created_at: string;
}

interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pages: number;
}
```

These were accurate and saved significant time.

### 2. CSS Grid Layouts
AI provided good starting points for responsive grid layouts:

```css
.dashboard-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: var(--spacing-lg);
}
```

I then refined spacing and breakpoints.

## Overall Assessment

**AI Contribution**: ~40% of code volume, ~20% of decision-making
**Most Valuable**: Boilerplate, syntax, repetitive patterns
**Least Valuable**: Architecture decisions, UX choices, optimization strategies

The key was using AI to accelerate the mechanical parts of coding while applying human judgment to design, architecture, and user experience decisions. I reviewed and understood every line of AI-generated code before committing it.
