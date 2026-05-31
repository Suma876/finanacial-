from sqlalchemy.orm import Session
from sqlalchemy import extract, func
from datetime import datetime, date
from typing import Optional
import models


def _current_month_year(month, year):
    now = datetime.now()
    return month or now.month, year or now.year


def get_spending_summary(db: Session, month: Optional[int], year: Optional[int]):
    m, y = _current_month_year(month, year)
    expenses = (
        db.query(models.Expense)
        .filter(extract("month", models.Expense.date) == m)
        .filter(extract("year", models.Expense.date) == y)
        .all()
    )
    total = sum(e.amount for e in expenses)
    budgets = db.query(models.Budget).all()
    total_budget = sum(b.monthly_limit for b in budgets)
    recurring = sum(e.amount for e in expenses if e.is_recurring)
    one_time = total - recurring

    return {
        "month": m,
        "year": y,
        "total_spent": round(total, 2),
        "total_budget": round(total_budget, 2),
        "remaining_budget": round(total_budget - total, 2),
        "budget_used_percent": round((total / total_budget * 100) if total_budget else 0, 1),
        "recurring_expenses": round(recurring, 2),
        "one_time_expenses": round(one_time, 2),
        "transaction_count": len(expenses),
        "avg_daily_spend": round(total / 30, 2),
    }


def get_category_breakdown(db: Session, month: Optional[int], year: Optional[int]):
    m, y = _current_month_year(month, year)
    results = (
        db.query(models.Expense.category, func.sum(models.Expense.amount).label("total"), func.count().label("count"))
        .filter(extract("month", models.Expense.date) == m)
        .filter(extract("year", models.Expense.date) == y)
        .group_by(models.Expense.category)
        .all()
    )
    budgets = {b.category: b.monthly_limit for b in db.query(models.Budget).all()}
    grand_total = sum(r.total for r in results) or 1
    breakdown = []
    for r in results:
        limit = budgets.get(r.category, 0)
        breakdown.append({
            "category": r.category,
            "total": round(r.total, 2),
            "count": r.count,
            "percent_of_total": round(r.total / grand_total * 100, 1),
            "budget_limit": limit,
            "budget_used_percent": round((r.total / limit * 100) if limit else 0, 1),
            "status": _budget_status(r.total, limit),
        })
    return sorted(breakdown, key=lambda x: x["total"], reverse=True)


def _budget_status(spent, limit):
    if not limit:
        return "no_budget"
    pct = spent / limit * 100
    if pct >= 100:
        return "exceeded"
    if pct >= 80:
        return "warning"
    return "ok"


def get_monthly_trends(db: Session):
    results = (
        db.query(
            extract("year", models.Expense.date).label("year"),
            extract("month", models.Expense.date).label("month"),
            func.sum(models.Expense.amount).label("total"),
            func.count().label("count"),
        )
        .group_by("year", "month")
        .order_by("year", "month")
        .all()
    )
    months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"]
    return [
        {
            "label": f"{months[int(r.month)-1]} {int(r.year)}",
            "month": int(r.month),
            "year": int(r.year),
            "total": round(r.total, 2),
            "count": r.count,
        }
        for r in results
    ]


def get_budget_status(db: Session, month: Optional[int], year: Optional[int]):
    m, y = _current_month_year(month, year)
    budgets = db.query(models.Budget).all()
    status_list = []
    for budget in budgets:
        spent = (
            db.query(func.sum(models.Expense.amount))
            .filter(models.Expense.category == budget.category)
            .filter(extract("month", models.Expense.date) == m)
            .filter(extract("year", models.Expense.date) == y)
            .scalar() or 0
        )
        status_list.append({
            "category": budget.category,
            "limit": budget.monthly_limit,
            "spent": round(spent, 2),
            "remaining": round(budget.monthly_limit - spent, 2),
            "percent_used": round((spent / budget.monthly_limit * 100) if budget.monthly_limit else 0, 1),
            "status": _budget_status(spent, budget.monthly_limit),
            "color": budget.color,
        })
    return status_list


def get_ai_insights(db: Session):
    """Rule-based intelligent insights engine."""
    now = datetime.now()
    m, y = now.month, now.year
    breakdown = get_category_breakdown(db, m, y)
    summary = get_spending_summary(db, m, y)
    trends = get_monthly_trends(db)
    insights = []

    # Insight 1: Over-budget categories
    for cat in breakdown:
        if cat["status"] == "exceeded":
            over = cat["total"] - cat["budget_limit"]
            insights.append({
                "type": "warning",
                "icon": "⚠️",
                "title": f"{cat['category']} budget exceeded",
                "message": f"You've exceeded your {cat['category']} budget by ₹{over:,.0f}. Consider reviewing discretionary spending in this category.",
                "priority": 1,
            })
        elif cat["status"] == "warning":
            remaining = cat["budget_limit"] - cat["total"]
            insights.append({
                "type": "alert",
                "icon": "🔔",
                "title": f"{cat['category']} approaching limit",
                "message": f"Only ₹{remaining:,.0f} left in your {cat['category']} budget for this month.",
                "priority": 2,
            })

    # Insight 2: Dominant spending category
    if breakdown:
        top = breakdown[0]
        if top["percent_of_total"] > 40:
            insights.append({
                "type": "info",
                "icon": "📊",
                "title": f"High concentration in {top['category']}",
                "message": f"{top['percent_of_total']}% of your spending this month is in {top['category']}. Diversifying may improve financial health.",
                "priority": 3,
            })

    # Insight 3: Monthly trend - spending increase
    if len(trends) >= 2:
        prev, curr = trends[-2], trends[-1]
        if curr["total"] > prev["total"] * 1.2:
            pct = round((curr["total"] - prev["total"]) / prev["total"] * 100, 1)
            insights.append({
                "type": "warning",
                "icon": "📈",
                "title": "Spending spike detected",
                "message": f"Your spending increased by {pct}% compared to last month. Review recent transactions to identify the cause.",
                "priority": 2,
            })
        elif curr["total"] < prev["total"] * 0.9:
            pct = round((prev["total"] - curr["total"]) / prev["total"] * 100, 1)
            insights.append({
                "type": "success",
                "icon": "🎉",
                "title": "Great savings this month!",
                "message": f"You've reduced spending by {pct}% compared to last month. Keep up the good work!",
                "priority": 3,
            })

    # Insight 4: Budget utilization
    if summary["budget_used_percent"] < 50 and now.day > 20:
        insights.append({
            "type": "success",
            "icon": "💚",
            "title": "On track with budget",
            "message": f"You've used only {summary['budget_used_percent']}% of your monthly budget with {31 - now.day} days remaining.",
            "priority": 4,
        })

    # Insight 5: Recurring expenses reminder
    if summary["recurring_expenses"] > 0:
        pct = round(summary["recurring_expenses"] / summary["total_spent"] * 100, 1) if summary["total_spent"] else 0
        insights.append({
            "type": "info",
            "icon": "🔄",
            "title": "Recurring expenses",
            "message": f"₹{summary['recurring_expenses']:,.0f} ({pct}% of spending) are recurring. Review subscriptions for potential savings.",
            "priority": 4,
        })

    # Insight 6: Grocery efficiency
    grocery_cat = next((c for c in breakdown if c["category"].lower() == "groceries"), None)
    if grocery_cat and grocery_cat["budget_limit"]:
        if grocery_cat["total"] < grocery_cat["budget_limit"] * 0.7:
            insights.append({
                "type": "success",
                "icon": "🛒",
                "title": "Grocery savings",
                "message": f"You're saving well on groceries — only {grocery_cat['percent_of_total']}% of total spend. Consider meal planning to maintain this.",
                "priority": 5,
            })

    return sorted(insights, key=lambda x: x["priority"])[:6]
