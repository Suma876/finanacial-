import { useState, useEffect, useCallback } from "react";
import Dashboard from "./components/Dashboard";
import Expenses from "./components/Expenses";
import Budgets from "./components/Budgets";
import GroceryPlanner from "./components/GroceryPlanner";
import Insights from "./components/Insights";
import "./App.css";

const API = "http://localhost:8000";

export default function App() {
  const [tab, setTab] = useState("dashboard");
  const [expenses, setExpenses] = useState([]);
  const [budgets, setBudgets] = useState([]);
  const [groceryLists, setGroceryLists] = useState([]);
  const [summary, setSummary] = useState(null);
  const [categoryBreakdown, setCategoryBreakdown] = useState([]);
  const [trends, setTrends] = useState([]);
  const [insights, setInsights] = useState([]);
  const [budgetStatus, setBudgetStatus] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchAll = useCallback(async () => {
    try {
      const [expRes, budRes, grocRes, sumRes, catRes, trendRes, insRes, bsRes] = await Promise.all([
        fetch(`${API}/expenses/?limit=200`),
        fetch(`${API}/budgets/`),
        fetch(`${API}/grocery-lists/`),
        fetch(`${API}/analytics/summary`),
        fetch(`${API}/analytics/category-breakdown`),
        fetch(`${API}/analytics/trends`),
        fetch(`${API}/analytics/insights`),
        fetch(`${API}/analytics/budget-status`),
      ]);
      setExpenses(await expRes.json());
      setBudgets(await budRes.json());
      setGroceryLists(await grocRes.json());
      setSummary(await sumRes.json());
      setCategoryBreakdown(await catRes.json());
      setTrends(await trendRes.json());
      setInsights(await insRes.json());
      setBudgetStatus(await bsRes.json());
    } catch (e) {
      console.error("Failed to fetch data", e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const nav = [
    { id: "dashboard", icon: "◈", label: "Dashboard" },
    { id: "expenses", icon: "⊞", label: "Expenses" },
    { id: "budgets", icon: "◎", label: "Budgets" },
    { id: "grocery", icon: "⊟", label: "Grocery" },
    { id: "insights", icon: "◉", label: "Insights" },
  ];

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-icon">₹</span>
          <div>
            <div className="brand-title">BudgetIQ</div>
            <div className="brand-sub">Smart Finance</div>
          </div>
        </div>
        <nav className="nav">
          {nav.map(n => (
            <button
              key={n.id}
              className={`nav-item ${tab === n.id ? "active" : ""}`}
              onClick={() => setTab(n.id)}
            >
              <span className="nav-icon">{n.icon}</span>
              <span>{n.label}</span>
            </button>
          ))}
        </nav>
        <div className="sidebar-footer">
          <div className="sidebar-tip">💡 Pro Tip</div>
          <p>Log expenses daily for the most accurate insights.</p>
        </div>
      </aside>

      <main className="main">
        {loading ? (
          <div className="loading-screen">
            <div className="loader"></div>
            <p>Loading your financial data…</p>
          </div>
        ) : (
          <>
            {tab === "dashboard" && (
              <Dashboard
                summary={summary}
                categoryBreakdown={categoryBreakdown}
                trends={trends}
                budgetStatus={budgetStatus}
                expenses={expenses}
              />
            )}
            {tab === "expenses" && (
              <Expenses expenses={expenses} onRefresh={fetchAll} API={API} />
            )}
            {tab === "budgets" && (
              <Budgets budgets={budgets} budgetStatus={budgetStatus} onRefresh={fetchAll} API={API} />
            )}
            {tab === "grocery" && (
              <GroceryPlanner groceryLists={groceryLists} onRefresh={fetchAll} API={API} />
            )}
            {tab === "insights" && (
              <Insights insights={insights} summary={summary} categoryBreakdown={categoryBreakdown} trends={trends} />
            )}
          </>
        )}
      </main>
    </div>
  );
}
