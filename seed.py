"""
Seed the database with sample household expense data.
Run: python seed.py
"""
import sys
sys.path.append(".")

from database import SessionLocal, engine, Base
import models
from datetime import date, timedelta
import random

Base.metadata.create_all(bind=engine)
db = SessionLocal()

# ── Clear existing ────────────────────────────────────────────────────────────
db.query(models.GroceryItem).delete()
db.query(models.GroceryList).delete()
db.query(models.Expense).delete()
db.query(models.Budget).delete()
db.commit()

# ── Budgets ───────────────────────────────────────────────────────────────────
budgets = [
    ("Groceries",      8000,  "#34d399"),
    ("Utilities",      3000,  "#22d3ee"),
    ("Transport",      2500,  "#f472b6"),
    ("Dining",         3000,  "#fbbf24"),
    ("Entertainment",  2000,  "#a78bfa"),
    ("Healthcare",     2000,  "#60a5fa"),
    ("Shopping",       4000,  "#fb923c"),
    ("Rent",          15000,  "#f87171"),
    ("Education",      2000,  "#4ade80"),
]
for cat, limit, color in budgets:
    db.add(models.Budget(category=cat, monthly_limit=limit, color=color))
db.commit()

# ── Expenses ──────────────────────────────────────────────────────────────────
today = date.today()
expenses_data = [
    # Rent
    ("Monthly Rent", 14500, "Rent", None, today.replace(day=1), "upi", True),
    # Utilities
    ("Electricity Bill", 1200, "Utilities", "Electricity", today.replace(day=3), "netbanking", True),
    ("Water Bill", 350, "Utilities", "Water", today.replace(day=3), "cash", True),
    ("Internet Jio", 699, "Utilities", "Internet", today.replace(day=5), "upi", True),
    # Groceries
    ("Big Basket Order", 2100, "Groceries", "Online", today - timedelta(days=2), "card", False),
    ("D-Mart Weekly", 1850, "Groceries", "Supermarket", today - timedelta(days=7), "card", False),
    ("Local Sabzi Mandi", 450, "Groceries", "Vegetables", today - timedelta(days=5), "cash", False),
    ("Milk - 15 Days", 720, "Groceries", "Dairy", today - timedelta(days=1), "cash", False),
    # Transport
    ("Monthly Metro Card", 500, "Transport", "Metro", today.replace(day=2), "upi", True),
    ("Ola Rides", 380, "Transport", "Cab", today - timedelta(days=4), "upi", False),
    ("Petrol", 1200, "Transport", "Fuel", today - timedelta(days=8), "card", False),
    # Dining
    ("Pizza Hut Family", 850, "Dining", "Restaurant", today - timedelta(days=3), "card", False),
    ("Swiggy Orders", 620, "Dining", "Food Delivery", today - timedelta(days=6), "upi", False),
    ("Chai & Snacks Office", 280, "Dining", "Snacks", today - timedelta(days=2), "cash", False),
    # Entertainment
    ("Netflix Premium", 649, "Entertainment", "OTT", today.replace(day=7), "card", True),
    ("Movie Tickets INOX", 700, "Entertainment", "Cinema", today - timedelta(days=10), "card", False),
    # Healthcare
    ("Apollo Pharmacy", 560, "Healthcare", "Medicine", today - timedelta(days=9), "upi", False),
    ("Gym Membership", 1200, "Healthcare", "Fitness", today.replace(day=1), "upi", True),
    # Shopping
    ("Amazon Clothes", 1800, "Shopping", "Clothes", today - timedelta(days=15), "card", False),
    ("Decathlon Sports", 1200, "Shopping", "Sports", today - timedelta(days=12), "card", False),
    # Education
    ("Udemy Course", 499, "Education", "Online Course", today - timedelta(days=20), "card", False),
]

# Add past month expenses too
for title, amount, cat, subcat, dt, payment, recurring in expenses_data:
    db.add(models.Expense(
        title=title, amount=amount, category=cat, sub_category=subcat,
        date=dt, payment_method=payment, is_recurring=recurring,
    ))
    # Previous month
    prev_dt = dt.replace(month=dt.month - 1 if dt.month > 1 else 12, year=dt.year if dt.month > 1 else dt.year - 1)
    db.add(models.Expense(
        title=title, amount=amount * random.uniform(0.85, 1.15), category=cat, sub_category=subcat,
        date=prev_dt, payment_method=payment, is_recurring=recurring,
    ))
db.commit()

# ── Grocery List ──────────────────────────────────────────────────────────────
grocery_list = models.GroceryList(
    name="Weekly Groceries",
    week_start=today,
    estimated_total=0,
)
db.add(grocery_list)
db.flush()

items = [
    ("Tomatoes", 1, "kg", 40, "Vegetables", "high"),
    ("Onions", 2, "kg", 30, "Vegetables", "high"),
    ("Potatoes", 2, "kg", 25, "Vegetables", "normal"),
    ("Spinach", 1, "piece", 20, "Vegetables", "normal"),
    ("Milk Amul", 2, "litre", 58, "Dairy", "high"),
    ("Curd 1kg", 1, "piece", 75, "Dairy", "normal"),
    ("Basmati Rice 5kg", 1, "piece", 350, "Grains", "high"),
    ("Atta 10kg", 1, "piece", 420, "Grains", "high"),
    ("Dal Toor 1kg", 2, "kg", 120, "Grains", "normal"),
    ("Eggs", 12, "piece", 8, "Dairy", "normal"),
    ("Bread", 1, "piece", 45, "Grains", "low"),
    ("Sugar 1kg", 1, "kg", 45, "Grains", "low"),
    ("Cooking Oil 1L", 1, "litre", 145, "Grains", "normal"),
    ("Soap Bars", 4, "piece", 30, "Personal Care", "low"),
    ("Shampoo", 1, "bottle", 165, "Personal Care", "low"),
]
total = 0
for name, qty, unit, price, cat, priority in items:
    item = models.GroceryItem(
        list_id=grocery_list.id, name=name, quantity=qty, unit=unit,
        estimated_price=price, category=cat, priority=priority,
    )
    db.add(item)
    total += price * qty
grocery_list.estimated_total = total
db.commit()

print(f"✅ Seed complete!")
print(f"   • {len(budgets)} budget categories")
print(f"   • {len(expenses_data) * 2} expenses (current + last month)")
print(f"   • 1 grocery list with {len(items)} items")
print(f"   • Estimated grocery total: ₹{total:,.0f}")
