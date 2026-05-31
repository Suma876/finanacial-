from pydantic import BaseModel, validator
from typing import List, Optional
from datetime import datetime, date


# ─── Expense Schemas ─────────────────────────────────────────────────────────

class ExpenseCreate(BaseModel):
    title: str
    amount: float
    category: str
    sub_category: Optional[str] = None
    date: date
    description: Optional[str] = None
    payment_method: str = "cash"
    is_recurring: bool = False

    @validator("amount")
    def amount_must_be_positive(cls, v):
        if v <= 0:
            raise ValueError("Amount must be positive")
        return v

class Expense(ExpenseCreate):
    id: int
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


# ─── Budget Schemas ──────────────────────────────────────────────────────────

class BudgetCreate(BaseModel):
    category: str
    monthly_limit: float
    alert_threshold: float = 80.0
    color: str = "#6366f1"

    @validator("monthly_limit")
    def limit_must_be_positive(cls, v):
        if v <= 0:
            raise ValueError("Monthly limit must be positive")
        return v

class Budget(BudgetCreate):
    id: int
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


# ─── Grocery Schemas ─────────────────────────────────────────────────────────

class GroceryItemCreate(BaseModel):
    name: str
    quantity: float = 1.0
    unit: str = "piece"
    estimated_price: float = 0.0
    actual_price: Optional[float] = None
    category: str = "General"
    is_purchased: bool = False
    priority: str = "normal"

class GroceryItem(GroceryItemCreate):
    id: int
    list_id: int

    class Config:
        from_attributes = True

class GroceryListCreate(BaseModel):
    name: str
    week_start: Optional[date] = None
    estimated_total: float = 0.0
    items: List[GroceryItemCreate] = []

class GroceryList(BaseModel):
    id: int
    name: str
    week_start: Optional[date]
    estimated_total: float
    actual_total: float
    is_completed: bool
    created_at: datetime
    items: List[GroceryItem] = []

    class Config:
        from_attributes = True
