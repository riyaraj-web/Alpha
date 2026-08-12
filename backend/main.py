from fastapi import FastAPI, Depends, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from sqlalchemy import func, extract, and_, or_
from typing import Optional, List
from datetime import datetime
import os

from database import get_db, engine
from models import Base, Transaction, Reward, Redemption
from schemas import (
    TransactionResponse, TransactionBase, RewardBase, 
    RedemptionRequest, RedemptionResponse, CoinBalanceResponse,
    CategoryAnalytics, MonthlyAnalytics
)

app = FastAPI(title="CoinPay API", version="1.0.0")

# Create tables on startup (only in development)
# In production, tables should already exist
@app.on_event("startup")
async def startup_event():
    try:
        Base.metadata.create_all(bind=engine)
    except Exception as e:
        print(f"Warning: Could not create tables: {e}")

# CORS
origins = os.getenv("CORS_ORIGINS", "http://localhost:3000").split(",")
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
async def root():
    return {"message": "CoinPay API", "version": "1.0.0"}

@app.get("/api/transactions", response_model=TransactionResponse)
async def get_transactions(
    page: int = Query(1, ge=1),
    limit: int = Query(50, ge=1, le=100),
    category: Optional[str] = None,
    status: Optional[str] = None,
    merchant: Optional[str] = None,
    min_amount: Optional[float] = None,
    max_amount: Optional[float] = None,
    start_date: Optional[str] = None,
    end_date: Optional[str] = None,
    sort_by: str = Query("transaction_date", regex="^(transaction_date|amount|merchant)$"),
    sort_order: str = Query("desc", regex="^(asc|desc)$"),
    db: Session = Depends(get_db)
):
    """
    Get paginated transactions with filtering and sorting.
    """
    query = db.query(Transaction)
    
    # Apply filters
    if category:
        query = query.filter(Transaction.category == category)
    
    if status:
        query = query.filter(Transaction.status == status)
    
    if merchant:
        query = query.filter(Transaction.merchant.ilike(f"%{merchant}%"))
    
    if min_amount is not None:
        query = query.filter(Transaction.amount >= min_amount)
    
    if max_amount is not None:
        query = query.filter(Transaction.amount <= max_amount)
    
    if start_date:
        try:
            start_dt = datetime.fromisoformat(start_date.replace('Z', '+00:00'))
            query = query.filter(Transaction.transaction_date >= start_dt)
        except ValueError:
            raise HTTPException(status_code=400, detail="Invalid start_date format")
    
    if end_date:
        try:
            end_dt = datetime.fromisoformat(end_date.replace('Z', '+00:00'))
            query = query.filter(Transaction.transaction_date <= end_dt)
        except ValueError:
            raise HTTPException(status_code=400, detail="Invalid end_date format")
    
    # Get total count before pagination
    total = query.count()
    
    # Apply sorting
    order_column = getattr(Transaction, sort_by)
    if sort_order == "desc":
        query = query.order_by(order_column.desc())
    else:
        query = query.order_by(order_column.asc())
    
    # Apply pagination
    offset = (page - 1) * limit
    transactions = query.offset(offset).limit(limit).all()
    
    # Calculate total pages
    pages = (total + limit - 1) // limit
    
    return TransactionResponse(
        data=transactions,
        total=total,
        page=page,
        pages=pages
    )

@app.get("/api/transactions/{transaction_id}", response_model=TransactionBase)
async def get_transaction(transaction_id: str, db: Session = Depends(get_db)):
    """
    Get a single transaction by ID.
    """
    transaction = db.query(Transaction).filter(Transaction.id == transaction_id).first()
    if not transaction:
        raise HTTPException(status_code=404, detail="Transaction not found")
    return transaction

@app.get("/api/rewards/balance", response_model=CoinBalanceResponse)
async def get_coin_balance(db: Session = Depends(get_db)):
    """
    Calculate current coin balance.
    Coins earned: 1 coin per ₹100 spent on completed transactions
    Coins spent: Total coins redeemed
    """
    # Calculate total earned from completed transactions
    total_earned = db.query(func.sum(Transaction.amount)).filter(
        Transaction.status == "completed"
    ).scalar() or 0
    
    # Convert to coins (1 coin = ₹100, integer division)
    total_coins = int(total_earned // 100)
    
    # Calculate total spent from redemptions
    coins_spent = db.query(func.sum(Redemption.coins_spent)).scalar() or 0
    
    # Current balance
    current_balance = total_coins - coins_spent
    
    return CoinBalanceResponse(
        total_coins=total_coins,
        coins_spent=coins_spent,
        current_balance=current_balance
    )

@app.get("/api/rewards/catalogue", response_model=List[RewardBase])
async def get_rewards_catalogue(db: Session = Depends(get_db)):
    """
    Get available rewards catalogue.
    """
    rewards = db.query(Reward).filter(Reward.available == True).all()
    return rewards

@app.post("/api/rewards/redeem", response_model=RedemptionResponse)
async def redeem_reward(request: RedemptionRequest, db: Session = Depends(get_db)):
    """
    Redeem a reward with coin balance validation.
    """
    # Validate reward exists and is available
    reward = db.query(Reward).filter(
        Reward.id == request.reward_id,
        Reward.available == True
    ).first()
    
    if not reward:
        raise HTTPException(status_code=404, detail="Reward not found or unavailable")
    
    # Calculate current balance
    total_earned = db.query(func.sum(Transaction.amount)).filter(
        Transaction.status == "completed"
    ).scalar() or 0
    total_coins = int(total_earned // 100)
    
    coins_spent = db.query(func.sum(Redemption.coins_spent)).scalar() or 0
    current_balance = total_coins - coins_spent
    
    # Validate sufficient balance
    if current_balance < reward.coin_cost:
        raise HTTPException(
            status_code=400,
            detail=f"Insufficient coins. Need {reward.coin_cost}, have {current_balance}"
        )
    
    # Create redemption record
    try:
        redemption = Redemption(
            reward_id=request.reward_id,
            coins_spent=reward.coin_cost
        )
        db.add(redemption)
        db.commit()
        db.refresh(redemption)
        
        new_balance = current_balance - reward.coin_cost
        
        return RedemptionResponse(
            success=True,
            coins_spent=reward.coin_cost,
            remaining_balance=new_balance,
            message=f"Successfully redeemed {reward.name}"
        )
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail="Redemption failed. Please try again.")

@app.get("/api/analytics/category", response_model=List[CategoryAnalytics])
async def get_category_analytics(
    status: Optional[str] = None,
    start_date: Optional[str] = None,
    end_date: Optional[str] = None,
    db: Session = Depends(get_db)
):
    """
    Get spending breakdown by category.
    """
    query = db.query(
        Transaction.category,
        func.sum(Transaction.amount).label("total_amount"),
        func.count(Transaction.id).label("transaction_count")
    )
    
    # Apply filters
    if status:
        query = query.filter(Transaction.status == status)
    
    if start_date:
        try:
            start_dt = datetime.fromisoformat(start_date.replace('Z', '+00:00'))
            query = query.filter(Transaction.transaction_date >= start_dt)
        except ValueError:
            pass
    
    if end_date:
        try:
            end_dt = datetime.fromisoformat(end_date.replace('Z', '+00:00'))
            query = query.filter(Transaction.transaction_date <= end_dt)
        except ValueError:
            pass
    
    results = query.group_by(Transaction.category).all()
    
    # Calculate total for percentage
    total_amount = sum(r.total_amount for r in results)
    
    analytics = [
        CategoryAnalytics(
            category=r.category,
            total_amount=float(r.total_amount),
            transaction_count=r.transaction_count,
            percentage=float((r.total_amount / total_amount * 100) if total_amount > 0 else 0)
        )
        for r in results
    ]
    
    return analytics

@app.get("/api/analytics/monthly", response_model=List[MonthlyAnalytics])
async def get_monthly_analytics(
    category: Optional[str] = None,
    status: Optional[str] = None,
    db: Session = Depends(get_db)
):
    """
    Get monthly spending trend.
    """
    query = db.query(
        func.to_char(Transaction.transaction_date, 'YYYY-MM').label("month"),
        func.sum(Transaction.amount).label("total_amount"),
        func.count(Transaction.id).label("transaction_count")
    )
    
    # Apply filters
    if category:
        query = query.filter(Transaction.category == category)
    
    if status:
        query = query.filter(Transaction.status == status)
    
    results = query.group_by("month").order_by("month").all()
    
    analytics = [
        MonthlyAnalytics(
            month=r.month,
            total_amount=float(r.total_amount),
            transaction_count=r.transaction_count
        )
        for r in results
    ]
    
    return analytics

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
