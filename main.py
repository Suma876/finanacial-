from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from datetime import datetime, date
from typing import List, Optional
import uvicorn

from database import get_db, engine, Base
import models, schemas, crud, analytics

Base.metadata.create_all(bind=engine)

app = FastAPI(title="Smart Budget & Grocery Planner API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ─── Expenses ───────────────────────────────────────────────────────────────

@app.post("/expenses/", response_model=schemas.Expense)
def create_expense(expense: schemas.ExpenseCreate, db: Session = Depends(get_db)):
    return crud.create_expense(db, expense)

@app.get("/expenses/", response_model=List[schemas.Expense])
def read_expenses(
    skip: int = 0,
    limit: int = 100,
    category: Optional[str] = None,
    month: Optional[int] = None,
    year: Optional[int] = None,
    db: Session = Depends(get_db)
):
    return crud.get_expenses(db, skip=skip, limit=limit, category=category, month=month, year=year)

@app.get("/expenses/{expense_id}", response_model=schemas.Expense)
def read_expense(expense_id: int, db: Session = Depends(get_db)):
    db_expense = crud.get_expense(db, expense_id)
    if not db_expense:
        raise HTTPException(status_code=404, detail="Expense not found")
    return db_expense

@app.put("/expenses/{expense_id}", response_model=schemas.Expense)
def update_expense(expense_id: int, expense: schemas.ExpenseCreate, db: Session = Depends(get_db)):
    db_expense = crud.update_expense(db, expense_id, expense)
    if not db_expense:
        raise HTTPException(status_code=404, detail="Expense not found")
    return db_expense

@app.delete("/expenses/{expense_id}")
def delete_expense(expense_id: int, db: Session = Depends(get_db)):
    if not crud.delete_expense(db, expense_id):
        raise HTTPException(status_code=404, detail="Expense not found")
    return {"message": "Expense deleted"}

# ─── Budgets ────────────────────────────────────────────────────────────────

@app.post("/budgets/", response_model=schemas.Budget)
def create_budget(budget: schemas.BudgetCreate, db: Session = Depends(get_db)):
    return crud.create_budget(db, budget)

@app.get("/budgets/", response_model=List[schemas.Budget])
def read_budgets(db: Session = Depends(get_db)):
    return crud.get_budgets(db)

@app.put("/budgets/{budget_id}", response_model=schemas.Budget)
def update_budget(budget_id: int, budget: schemas.BudgetCreate, db: Session = Depends(get_db)):
    db_budget = crud.update_budget(db, budget_id, budget)
    if not db_budget:
        raise HTTPException(status_code=404, detail="Budget not found")
    return db_budget

# ─── Grocery Lists ──────────────────────────────────────────────────────────

@app.post("/grocery-lists/", response_model=schemas.GroceryList)
def create_grocery_list(grocery_list: schemas.GroceryListCreate, db: Session = Depends(get_db)):
    return crud.create_grocery_list(db, grocery_list)

@app.get("/grocery-lists/", response_model=List[schemas.GroceryList])
def read_grocery_lists(db: Session = Depends(get_db)):
    return crud.get_grocery_lists(db)

@app.put("/grocery-lists/{list_id}/items/{item_id}/toggle")
def toggle_grocery_item(list_id: int, item_id: int, db: Session = Depends(get_db)):
    item = crud.toggle_grocery_item(db, item_id)
    if not item:
        raise HTTPException(status_code=404, detail="Item not found")
    return item

@app.delete("/grocery-lists/{list_id}")
def delete_grocery_list(list_id: int, db: Session = Depends(get_db)):
    if not crud.delete_grocery_list(db, list_id):
        raise HTTPException(status_code=404, detail="List not found")
    return {"message": "List deleted"}

# ─── Analytics ──────────────────────────────────────────────────────────────

@app.get("/analytics/summary")
def get_summary(month: Optional[int] = None, year: Optional[int] = None, db: Session = Depends(get_db)):
    return analytics.get_spending_summary(db, month, year)

@app.get("/analytics/category-breakdown")
def get_category_breakdown(month: Optional[int] = None, year: Optional[int] = None, db: Session = Depends(get_db)):
    return analytics.get_category_breakdown(db, month, year)

@app.get("/analytics/trends")
def get_trends(db: Session = Depends(get_db)):
    return analytics.get_monthly_trends(db)

@app.get("/analytics/insights")
def get_insights(db: Session = Depends(get_db)):
    return analytics.get_ai_insights(db)

@app.get("/analytics/budget-status")
def get_budget_status(month: Optional[int] = None, year: Optional[int] = None, db: Session = Depends(get_db)):
    return analytics.get_budget_status(db, month, year)

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
