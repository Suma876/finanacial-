from sqlalchemy.orm import Session
from sqlalchemy import extract
from typing import Optional
import models, schemas
from datetime import datetime


# ─── Expenses ────────────────────────────────────────────────────────────────

def create_expense(db: Session, expense: schemas.ExpenseCreate):
    db_expense = models.Expense(**expense.dict())
    db.add(db_expense)
    db.commit()
    db.refresh(db_expense)
    return db_expense

def get_expenses(db: Session, skip=0, limit=100, category=None, month=None, year=None):
    query = db.query(models.Expense)
    if category:
        query = query.filter(models.Expense.category == category)
    if month:
        query = query.filter(extract("month", models.Expense.date) == month)
    if year:
        query = query.filter(extract("year", models.Expense.date) == year)
    return query.order_by(models.Expense.date.desc()).offset(skip).limit(limit).all()

def get_expense(db: Session, expense_id: int):
    return db.query(models.Expense).filter(models.Expense.id == expense_id).first()

def update_expense(db: Session, expense_id: int, expense: schemas.ExpenseCreate):
    db_expense = get_expense(db, expense_id)
    if not db_expense:
        return None
    for key, value in expense.dict().items():
        setattr(db_expense, key, value)
    db_expense.updated_at = datetime.utcnow()
    db.commit()
    db.refresh(db_expense)
    return db_expense

def delete_expense(db: Session, expense_id: int):
    db_expense = get_expense(db, expense_id)
    if not db_expense:
        return False
    db.delete(db_expense)
    db.commit()
    return True


# ─── Budgets ─────────────────────────────────────────────────────────────────

def create_budget(db: Session, budget: schemas.BudgetCreate):
    db_budget = models.Budget(**budget.dict())
    db.add(db_budget)
    db.commit()
    db.refresh(db_budget)
    return db_budget

def get_budgets(db: Session):
    return db.query(models.Budget).all()

def update_budget(db: Session, budget_id: int, budget: schemas.BudgetCreate):
    db_budget = db.query(models.Budget).filter(models.Budget.id == budget_id).first()
    if not db_budget:
        return None
    for key, value in budget.dict().items():
        setattr(db_budget, key, value)
    db_budget.updated_at = datetime.utcnow()
    db.commit()
    db.refresh(db_budget)
    return db_budget


# ─── Grocery Lists ────────────────────────────────────────────────────────────

def create_grocery_list(db: Session, grocery_list: schemas.GroceryListCreate):
    items_data = grocery_list.dict().pop("items", [])
    list_data = {k: v for k, v in grocery_list.dict().items() if k != "items"}
    db_list = models.GroceryList(**list_data)

    estimated = 0.0
    for item_data in items_data:
        item = models.GroceryItem(**item_data)
        db_list.items.append(item)
        estimated += item_data.get("estimated_price", 0) * item_data.get("quantity", 1)
    db_list.estimated_total = estimated

    db.add(db_list)
    db.commit()
    db.refresh(db_list)
    return db_list

def get_grocery_lists(db: Session):
    return db.query(models.GroceryList).order_by(models.GroceryList.created_at.desc()).all()

def toggle_grocery_item(db: Session, item_id: int):
    item = db.query(models.GroceryItem).filter(models.GroceryItem.id == item_id).first()
    if not item:
        return None
    item.is_purchased = not item.is_purchased
    # Update list actual total
    grocery_list = item.grocery_list
    grocery_list.actual_total = sum(
        (i.actual_price or i.estimated_price) * i.quantity
        for i in grocery_list.items if i.is_purchased
    )
    all_purchased = all(i.is_purchased for i in grocery_list.items)
    grocery_list.is_completed = all_purchased
    db.commit()
    db.refresh(item)
    return item

def delete_grocery_list(db: Session, list_id: int):
    db_list = db.query(models.GroceryList).filter(models.GroceryList.id == list_id).first()
    if not db_list:
        return False
    db.delete(db_list)
    db.commit()
    return True
