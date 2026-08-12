from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime

class TransactionBase(BaseModel):
    id: str
    merchant: str
    amount: float
    category: str
    status: str
    transaction_date: datetime
    created_at: datetime
    
    class Config:
        from_attributes = True

class TransactionResponse(BaseModel):
    data: List[TransactionBase]
    total: int
    page: int
    pages: int
    
class RewardBase(BaseModel):
    id: int
    name: str
    description: Optional[str] = None
    coin_cost: int
    image_url: Optional[str] = None
    available: bool = True
    
    class Config:
        from_attributes = True

class RedemptionRequest(BaseModel):
    reward_id: int = Field(..., gt=0)

class RedemptionResponse(BaseModel):
    success: bool
    coins_spent: int
    remaining_balance: int
    message: str

class CoinBalanceResponse(BaseModel):
    total_coins: int
    coins_spent: int
    current_balance: int

class CategoryAnalytics(BaseModel):
    category: str
    total_amount: float
    transaction_count: int
    percentage: float

class MonthlyAnalytics(BaseModel):
    month: str
    total_amount: float
    transaction_count: int
