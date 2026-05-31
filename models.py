from sqlalchemy import Column, Integer, String, Float, Boolean, DateTime, ForeignKey, Text, Date
from sqlalchemy.orm import relationship
from datetime import datetime
from database import Base


class Expense(Base):
    __tablename__ = "expenses"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(200), nullable=False)
    amount = Column(Float, nullable=False)
    category = Column(String(100), nullable=False)
    sub_category = Column(String(100), nullable=True)
    date = Column(Date, nullable=False, default=datetime.utcnow().date)
    description = Column(Text, nullable=True)
    payment_method = Column(String(50), default="cash")  # cash, card, upi, netbanking
    is_recurring = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)


class Budget(Base):
    __tablename__ = "budgets"

    id = Column(Integer, primary_key=True, index=True)
    category = Column(String(100), nullable=False, unique=True)
    monthly_limit = Column(Float, nullable=False)
    alert_threshold = Column(Float, default=80.0)  # % at which to alert
    color = Column(String(20), default="#6366f1")
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)


class GroceryList(Base):
    __tablename__ = "grocery_lists"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(200), nullable=False)
    week_start = Column(Date, nullable=True)
    estimated_total = Column(Float, default=0.0)
    actual_total = Column(Float, default=0.0)
    is_completed = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    items = relationship("GroceryItem", back_populates="grocery_list", cascade="all, delete-orphan")


class GroceryItem(Base):
    __tablename__ = "grocery_items"

    id = Column(Integer, primary_key=True, index=True)
    list_id = Column(Integer, ForeignKey("grocery_lists.id"), nullable=False)
    name = Column(String(200), nullable=False)
    quantity = Column(Float, default=1.0)
    unit = Column(String(50), default="piece")  # kg, litre, piece, packet
    estimated_price = Column(Float, default=0.0)
    actual_price = Column(Float, nullable=True)
    category = Column(String(100), default="General")
    is_purchased = Column(Boolean, default=False)
    priority = Column(String(20), default="normal")  # high, normal, low
    grocery_list = relationship("GroceryList", back_populates="items")
