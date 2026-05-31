import { useState } from "react";

const CATEGORIES = ["Groceries","Utilities","Transport","Dining","Entertainment","Healthcare","Shopping","Rent","Education","Other"];
const PAYMENT = ["cash","card","upi","netbanking"];

function fmt(n) {
  return n == null ? "₹0" : `₹${Number(n).toLocaleString("en-IN", { maximumFractionDigits: 0 })}`;
}

const blank = () => ({
  title: "", amount: "", category: "Groceries", sub_category: "",
  date: new Date().toISOString().split("T")[0],
  description: "", payment_method: "cash", is_recurring: false,
});

export default function Expenses({ expenses, onRefresh, API }) {
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(blank());
  const [editId, setEditId] = useState(null);
  const [filter, setFilter] = useState({ category: "", month: "" });
  const [saving, setSaving] = useState(false);

  const openNew = () => { setForm(blank()); setEditId(null); setShowModal(true); };
  const openEdit = (e) => {
    setForm({ ...e, amount: String(e.amount) });
    setEditId(e.id);
    setShowModal(true);
  };

  const save = async () => {
    setSaving(true);
    const url = editId ? `${API}/expenses/${editId}` : `${API}/expenses/`;
    const method = editId ? "PUT" : "POST";
    await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, amount: parseFloat(form.amount) }),
    });
    await onRefresh();
    setShowModal(false);
    setSaving(false);
  };

  const del = async (id) => {
    if (!window.confirm("Delete this expense?")) return;
    await fetch(`${API}/expenses/${id}`, { method: "DELETE" });
    await onRefresh();
  };

  const filtered = expenses.filter(e => {
    if (filter.category && e.category !== filter.category) return false;
    if (filter.month && !e.date.startsWith(filter.month)) return false;
    return true;
  });

  const total = filtered.reduce((a, e) => a + e.amount, 0);

  return (
    <div>
      <div className="page-header" style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div>
          <div className="page-title">Expenses</div>
          <div className="page-sub">{filtered.length} transactions · {fmt(total)} total</div>
        </div>
        <button className="btn btn-primary" onClick={openNew}>+ Add Expense</button>
      </div>

      {/* Filters */}
      <div className="card" style={{ marginBottom: 20, padding: "16px 20px" }}>
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
          <select value={filter.category} onChange={e => setFilter(f => ({ ...f, category: e.target.value }))} style={{ minWidth: 160 }}>
            <option value="">All Categories</option>
            {CATEGORIES.map(c => <option key={c}>{c}</option>)}
          </select>
          <input
            type="month"
            value={filter.month}
            onChange={e => setFilter(f => ({ ...f, month: e.target.value }))}
            style={{ minWidth: 160 }}
          />
          {(filter.category || filter.month) && (
            <button className="btn btn-ghost btn-sm" onClick={() => setFilter({ category: "", month: "" })}>Clear</button>
          )}
        </div>
      </div>

      {/* Table */}
      <div className="card">
        {filtered.length === 0 ? (
          <div className="empty">
            <div className="empty-icon">⊟</div>
            <p>No expenses found. Add your first expense!</p>
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Category</th>
                  <th>Date</th>
                  <th>Payment</th>
                  <th style={{ textAlign: "right" }}>Amount</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(e => (
                  <tr key={e.id}>
                    <td>
                      <div style={{ fontWeight: 500 }}>{e.title}</div>
                      {e.description && <div style={{ fontSize: 11, color: "var(--text3)" }}>{e.description}</div>}
                      {e.is_recurring && <span className="badge badge-purple" style={{ fontSize: 10, marginTop: 2 }}>Recurring</span>}
                    </td>
                    <td><span className="badge badge-green">{e.category}</span></td>
                    <td style={{ color: "var(--text2)" }}>{e.date}</td>
                    <td style={{ color: "var(--text2)", textTransform: "capitalize" }}>{e.payment_method}</td>
                    <td style={{ textAlign: "right", fontWeight: 600, color: "var(--red)" }}>{fmt(e.amount)}</td>
                    <td style={{ textAlign: "right" }}>
                      <div style={{ display: "flex", gap: 6, justifyContent: "flex-end" }}>
                        <button className="btn btn-ghost btn-sm" onClick={() => openEdit(e)}>Edit</button>
                        <button className="btn btn-danger btn-sm" onClick={() => del(e.id)}>Del</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowModal(false)}>
          <div className="modal">
            <div className="modal-header">
              <div className="modal-title">{editId ? "Edit Expense" : "Add Expense"}</div>
              <button className="modal-close" onClick={() => setShowModal(false)}>✕</button>
            </div>
            <div className="form-grid">
              <div className="form-group full">
                <label>Title *</label>
                <input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} placeholder="e.g. Monthly rent" />
              </div>
              <div className="form-group">
                <label>Amount (₹) *</label>
                <input type="number" value={form.amount} onChange={e => setForm(f => ({ ...f, amount: e.target.value }))} placeholder="0.00" min="0" step="0.01" />
              </div>
              <div className="form-group">
                <label>Date *</label>
                <input type="date" value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))} />
              </div>
              <div className="form-group">
                <label>Category *</label>
                <select value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))}>
                  {CATEGORIES.map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Sub-Category</label>
                <input value={form.sub_category || ""} onChange={e => setForm(f => ({ ...f, sub_category: e.target.value }))} placeholder="Optional" />
              </div>
              <div className="form-group">
                <label>Payment Method</label>
                <select value={form.payment_method} onChange={e => setForm(f => ({ ...f, payment_method: e.target.value }))}>
                  {PAYMENT.map(p => <option key={p}>{p}</option>)}
                </select>
              </div>
              <div className="form-group" style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
                <input type="checkbox" id="recurring" checked={form.is_recurring} onChange={e => setForm(f => ({ ...f, is_recurring: e.target.checked }))} style={{ width: 16, height: 16 }} />
                <label htmlFor="recurring" style={{ cursor: "pointer" }}>Recurring expense</label>
              </div>
              <div className="form-group full">
                <label>Description</label>
                <textarea value={form.description || ""} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} placeholder="Optional notes..." rows={2} />
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-ghost" onClick={() => setShowModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={save} disabled={saving || !form.title || !form.amount}>
                {saving ? "Saving…" : editId ? "Update" : "Add Expense"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
