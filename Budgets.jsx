import { useState } from "react";

const CATEGORIES = ["Groceries","Utilities","Transport","Dining","Entertainment","Healthcare","Shopping","Rent","Education","Other"];
const COLORS = ["#7c6af7","#34d399","#22d3ee","#f472b6","#fbbf24","#60a5fa","#fb923c","#f87171","#4ade80","#94a3b8"];

function fmt(n) {
  return n == null ? "₹0" : `₹${Number(n).toLocaleString("en-IN", { maximumFractionDigits: 0 })}`;
}

const blank = () => ({ category: "Groceries", monthly_limit: "", alert_threshold: 80, color: "#7c6af7" });

export default function Budgets({ budgets, budgetStatus, onRefresh, API }) {
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(blank());
  const [editId, setEditId] = useState(null);
  const [saving, setSaving] = useState(false);

  const openNew = () => { setForm(blank()); setEditId(null); setShowModal(true); };
  const openEdit = (b) => {
    setForm({ ...b, monthly_limit: String(b.monthly_limit) });
    setEditId(b.id);
    setShowModal(true);
  };

  const save = async () => {
    setSaving(true);
    const url = editId ? `${API}/budgets/${editId}` : `${API}/budgets/`;
    await fetch(url, {
      method: editId ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, monthly_limit: parseFloat(form.monthly_limit) }),
    });
    await onRefresh();
    setShowModal(false);
    setSaving(false);
  };

  const statusMap = Object.fromEntries((budgetStatus || []).map(s => [s.category, s]));

  return (
    <div>
      <div className="page-header" style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div>
          <div className="page-title">Budgets</div>
          <div className="page-sub">Set monthly spending limits per category</div>
        </div>
        <button className="btn btn-primary" onClick={openNew}>+ Add Budget</button>
      </div>

      {budgets.length === 0 ? (
        <div className="card">
          <div className="empty">
            <div className="empty-icon">◎</div>
            <p>No budgets set. Create your first budget to start tracking!</p>
          </div>
        </div>
      ) : (
        <div className="grid-3">
          {budgets.map(budget => {
            const s = statusMap[budget.category] || {};
            const pct = s.percent_used || 0;
            return (
              <div className="card" key={budget.id} style={{ position: "relative", overflow: "hidden" }}>
                <div style={{
                  position: "absolute", top: 0, left: 0, right: 0, height: 3,
                  background: budget.color,
                }} />
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 16 }}>
                  <div>
                    <div style={{ fontWeight: 600, marginBottom: 4 }}>{budget.category}</div>
                    <div style={{ fontSize: 12, color: "var(--text3)" }}>Alert at {budget.alert_threshold}%</div>
                  </div>
                  <button className="btn btn-ghost btn-sm" onClick={() => openEdit(budget)}>Edit</button>
                </div>
                <div style={{ fontFamily: "'DM Serif Display', serif", fontSize: 24, marginBottom: 4 }}>
                  {fmt(s.spent || 0)}
                </div>
                <div style={{ fontSize: 12, color: "var(--text2)", marginBottom: 12 }}>
                  of {fmt(budget.monthly_limit)} limit
                </div>
                <div className="progress-bar" style={{ marginBottom: 8 }}>
                  <div
                    className={`progress-fill ${s.status || "ok"}`}
                    style={{ width: `${Math.min(pct, 100)}%`, background: budget.color }}
                  />
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12 }}>
                  <span style={{ color: "var(--text3)" }}>{pct.toFixed(1)}% used</span>
                  <span style={{ color: s.status === "exceeded" ? "var(--red)" : "var(--green)" }}>
                    {s.status === "exceeded" ? `Over by ${fmt(Math.abs(s.remaining))}` : `${fmt(s.remaining)} left`}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {showModal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowModal(false)}>
          <div className="modal">
            <div className="modal-header">
              <div className="modal-title">{editId ? "Edit Budget" : "Create Budget"}</div>
              <button className="modal-close" onClick={() => setShowModal(false)}>✕</button>
            </div>
            <div className="form-grid">
              <div className="form-group full">
                <label>Category</label>
                <select value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))}>
                  {CATEGORIES.map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Monthly Limit (₹)</label>
                <input type="number" value={form.monthly_limit} onChange={e => setForm(f => ({ ...f, monthly_limit: e.target.value }))} placeholder="5000" min="0" />
              </div>
              <div className="form-group">
                <label>Alert Threshold (%)</label>
                <input type="number" value={form.alert_threshold} onChange={e => setForm(f => ({ ...f, alert_threshold: parseFloat(e.target.value) }))} min="1" max="100" />
              </div>
              <div className="form-group full">
                <label>Color</label>
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 4 }}>
                  {COLORS.map(c => (
                    <div
                      key={c}
                      onClick={() => setForm(f => ({ ...f, color: c }))}
                      style={{
                        width: 28, height: 28, borderRadius: 6, background: c, cursor: "pointer",
                        border: form.color === c ? "2px solid white" : "2px solid transparent",
                        boxShadow: form.color === c ? `0 0 0 2px ${c}` : "none",
                      }}
                    />
                  ))}
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-ghost" onClick={() => setShowModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={save} disabled={saving || !form.monthly_limit}>
                {saving ? "Saving…" : editId ? "Update" : "Create Budget"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
