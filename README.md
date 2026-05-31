# 🏠 BudgetIQ — Smart Household Budgeting & Grocery Planning System

A full-stack AI-powered household finance tracker with rule-based intelligent insights, expense classification, budget monitoring, and grocery planning.

---

## 📁 Project Structure

```
budget-app/
├── backend/
│   ├── main.py          # FastAPI routes
│   ├── database.py      # SQLAlchemy engine & session
│   ├── models.py        # ORM models (Expense, Budget, GroceryList)
│   ├── schemas.py       # Pydantic validation schemas
│   ├── crud.py          # Database operations
│   ├── analytics.py     # Rule-based insights engine
│   ├── seed.py          # Sample data seeder
│   └── requirements.txt
└── frontend/
    ├── src/
    │   ├── App.jsx          # Root app + navigation
    │   ├── App.css          # Global dark theme styles
    │   └── components/
    │       ├── Dashboard.jsx      # Overview + charts
    │       ├── Expenses.jsx       # CRUD expense management
    │       ├── Budgets.jsx        # Budget cards + limits
    │       ├── GroceryPlanner.jsx # Weekly grocery lists
    │       └── Insights.jsx       # AI insights + tips
    ├── index.html
    ├── package.json
    └── vite.config.js
```

---

## 🚀 Quick Start

### 1. Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate      # Linux/Mac
venv\Scripts\activate         # Windows

# Install dependencies
pip install -r requirements.txt

# Seed with sample data (optional)
python seed.py

# Start the API server
python main.py
# → API running at http://localhost:8000
# → Docs at http://localhost:8000/docs
```

### 2. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start dev server
npm run dev
# → App running at http://localhost:3000
```

---

## 🗄️ Database Schema

### `expenses`
| Column | Type | Description |
|---|---|---|
| id | INTEGER PK | Auto-increment |
| title | VARCHAR(200) | Expense name |
| amount | FLOAT | Amount in ₹ |
| category | VARCHAR(100) | Main category |
| sub_category | VARCHAR(100) | Sub-category (optional) |
| date | DATE | Transaction date |
| description | TEXT | Notes |
| payment_method | VARCHAR(50) | cash/card/upi/netbanking |
| is_recurring | BOOLEAN | Monthly recurring flag |
| created_at | DATETIME | Record creation time |

### `budgets`
| Column | Type | Description |
|---|---|---|
| id | INTEGER PK | Auto-increment |
| category | VARCHAR(100) UNIQUE | Budget category |
| monthly_limit | FLOAT | ₹ monthly limit |
| alert_threshold | FLOAT | Alert % (default 80%) |
| color | VARCHAR(20) | HEX color for UI |

### `grocery_lists`
| Column | Type | Description |
|---|---|---|
| id | INTEGER PK | Auto-increment |
| name | VARCHAR(200) | List name |
| week_start | DATE | Week starting date |
| estimated_total | FLOAT | Sum of estimated prices |
| actual_total | FLOAT | Tracked actual spend |
| is_completed | BOOLEAN | All items purchased? |

### `grocery_items`
| Column | Type | Description |
|---|---|---|
| id | INTEGER PK | Auto-increment |
| list_id | INTEGER FK | Parent grocery list |
| name | VARCHAR(200) | Item name |
| quantity | FLOAT | Amount needed |
| unit | VARCHAR(50) | kg/litre/piece/etc. |
| estimated_price | FLOAT | Price per unit |
| actual_price | FLOAT | Actual price paid |
| category | VARCHAR(100) | Item category |
| is_purchased | BOOLEAN | Checked off? |
| priority | VARCHAR(20) | high/normal/low |

---

## 🔌 API Endpoints

### Expenses
| Method | Endpoint | Description |
|---|---|---|
| GET | `/expenses/` | List all expenses (filterable) |
| POST | `/expenses/` | Create expense |
| GET | `/expenses/{id}` | Get single expense |
| PUT | `/expenses/{id}` | Update expense |
| DELETE | `/expenses/{id}` | Delete expense |

### Budgets
| Method | Endpoint | Description |
|---|---|---|
| GET | `/budgets/` | List all budgets |
| POST | `/budgets/` | Create budget |
| PUT | `/budgets/{id}` | Update budget |

### Grocery Lists
| Method | Endpoint | Description |
|---|---|---|
| GET | `/grocery-lists/` | List all grocery lists |
| POST | `/grocery-lists/` | Create list with items |
| PUT | `/grocery-lists/{lid}/items/{iid}/toggle` | Toggle item purchased |
| DELETE | `/grocery-lists/{id}` | Delete list |

### Analytics
| Method | Endpoint | Description |
|---|---|---|
| GET | `/analytics/summary` | Monthly spending summary |
| GET | `/analytics/category-breakdown` | Spending by category |
| GET | `/analytics/trends` | Month-over-month trends |
| GET | `/analytics/insights` | Rule-based AI insights |
| GET | `/analytics/budget-status` | Budget usage per category |

---

## 🧠 Analytics & Insights Engine

The rule-based analytics engine (`analytics.py`) generates intelligent insights:

- **Budget exceeded alerts** — Identifies categories over their limit
- **Warning alerts** — Notifies when 80%+ of budget is used
- **Spending spike detection** — Flags >20% increase month-over-month
- **Savings congratulations** — Celebrates reduced spending
- **Recurring expense audit** — Highlights subscription costs
- **Grocery efficiency tips** — Rewards smart grocery spending
- **Budget concentration analysis** — Warns if one category dominates

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, Vite, CSS Variables |
| Backend | FastAPI, Python 3.10+ |
| Database | SQLite (dev) / PostgreSQL (prod) |
| ORM | SQLAlchemy 2.0 |
| Validation | Pydantic v2 |

### Switch to PostgreSQL (Production)

In `database.py`, replace:
```python
DATABASE_URL = "sqlite:///./budget_app.db"
```
with:
```python
DATABASE_URL = "postgresql://user:password@localhost/budgetiq"
```
Then: `pip install psycopg2-binary`
