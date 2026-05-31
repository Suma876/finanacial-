import { useState } from "react";

const UNITS = ["piece","kg","g","litre","ml","packet","dozen","box","bottle"];
const ITEM_CATS = ["Vegetables","Fruits","Dairy","Grains","Meat","Snacks","Beverages","Cleaning","Personal Care","General"];

function fmt(n) {
  return n == null ? "₹0" : `₹${Number(n).toLocaleString("en-IN", { maximumFractionDigits: 0 })}`;
}

const blankList = () => ({ name: "", week_start: "", items: [] });
const blankItem = () => ({ name: "", quantity: 1, unit: "piece", estimated_price: "", category: "General", priority: "normal" });

export default function GroceryPlanner({ groceryLists, onRefresh, API }) {
  const [showListModal, setShowListModal] = useState(false);
  const [listForm, setListForm] = useState(blankList());
  const [items, setItems] = useState([blankItem()]);
  const [saving, setSaving] = useState(false);
  const [expanded, setExpanded] = useState(null);

  const addItem = () => setItems(i => [...i, blankItem()]);
  const removeItem = (idx) => setItems(i => i.filter((_, j) => j !== idx));
  const updateItem = (idx, field, val) =>
    setItems(i => i.map((item, j) => j === idx ? { ...item, [field]: val } : item));

  const estimatedTotal = items.reduce((a, i) => a + (parseFloat(i.estimated_price) || 0) * (parseFloat(i.quantity) || 1), 0);

  const saveList = async () => {
    setSaving(true);
    await fetch(`${API}/grocery-lists/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...listForm,
        estimated_total: estimatedTotal,
        items: items.filter(i => i.name).map(i => ({
          ...i,
          quantity: parseFloat(i.quantity) || 1,
          estimated_price: parseFloat(i.estimated_price) || 0,
        })),
      }),
    });
    await onRefresh();
    setShowListModal(false);
    setSaving(false);
    setListForm(blankList());
    setItems([blankItem()]);
  };

  const toggleItem = async (listId, itemId) => {
    await fetch(`${API}/grocery-lists/${listId}/items/${itemId}/toggle`, { method: "PUT" });
    await onRefresh();
  };

  const deleteList = async (id) => {
    if (!window.confirm("Delete this grocery list?")) return;
    await fetch(`${API}/grocery-lists/${id}`, { method: "DELETE" });
    await onRefresh();
  };

  return (
    <div>
      <div className="page-header" style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div>
          <div className="page-title">Grocery Planner</div>
          <div className="page-sub">Plan and track your weekly grocery shopping</div>
        </div>
        <button className="btn btn-primary" onClick={() => setShowListModal(true)}>+ New List</button>
      </div>

      {groceryLists.length === 0 ? (
        <div className="card">
          <div className="empty">
            <div className="empty-icon">🛒</div>
            <p>No grocery lists yet. Create your first weekly plan!</p>
          </div>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {groceryLists.map(list => {
            const purchased = list.items.filter(i => i.is_purchased).length;
            const pct = list.items.length ? Math.round(purchased / list.items.length * 100) : 0;
            const isOpen = expanded === list.id;
            return (
              <div className="card" key={list.id}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: isOpen ? 16 : 0 }}>
                  <div style={{ cursor: "pointer" }} onClick={() => setExpanded(isOpen ? null : list.id)}>
                    <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 4 }}>
                      <span style={{ fontWeight: 600, fontSize: 16 }}>{list.name}</span>
                      {list.is_completed && <span className="badge badge-green">Completed</span>}
                    </div>
                    <div style={{ fontSize: 12, color: "var(--text2)" }}>
                      {list.items.length} items · {purchased} purchased · {fmt(list.estimated_total)} est.
                      {list.week_start && ` · Week of ${list.week_start}`}
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: 8 }}>
                    <button className="btn btn-ghost btn-sm" onClick={() => setExpanded(isOpen ? null : list.id)}>
                      {isOpen ? "Collapse" : "Open"}
                    </button>
                    <button className="btn btn-danger btn-sm" onClick={() => deleteList(list.id)}>Delete</button>
                  </div>
                </div>

                {/* Progress */}
                <div className="progress-bar" style={{ margin: "12px 0" }}>
                  <div className="progress-fill ok" style={{ width: `${pct}%` }} />
                </div>
                <div style={{ fontSize: 12, color: "var(--text2)", marginBottom: isOpen ? 16 : 0 }}>
                  {pct}% of items purchased
                </div>

                {/* Items */}
                {isOpen && (
                  <div>
                    {list.items.map(item => (
                      <div className={`grocery-item ${item.is_purchased ? "purchased" : ""}`} key={item.id}>
                        <div
                          className={`grocery-check ${item.is_purchased ? "checked" : ""}`}
                          onClick={() => toggleItem(list.id, item.id)}
                        >
                          {item.is_purchased && "✓"}
                        </div>
                        <div className={`priority-dot ${item.priority}`} />
                        <div className="grocery-item-name" style={{ textDecoration: item.is_purchased ? "line-through" : "none" }}>
                          {item.name}
                          <span style={{ fontSize: 11, color: "var(--text3)", marginLeft: 6 }}>{item.category}</span>
                        </div>
                        <div className="grocery-item-qty">{item.quantity} {item.unit}</div>
                        <div className="grocery-item-price">{fmt(item.estimated_price * item.quantity)}</div>
                      </div>
                    ))}
                    <div style={{ marginTop: 12, padding: "10px 0", borderTop: "1px solid var(--border)", display: "flex", justifyContent: "space-between", fontSize: 14 }}>
                      <span style={{ color: "var(--text2)" }}>Estimated Total</span>
                      <span style={{ fontWeight: 700, color: "var(--accent2)" }}>{fmt(list.estimated_total)}</span>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {showListModal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowListModal(false)}>
          <div className="modal" style={{ maxWidth: 680 }}>
            <div className="modal-header">
              <div className="modal-title">New Grocery List</div>
              <button className="modal-close" onClick={() => setShowListModal(false)}>✕</button>
            </div>
            <div className="form-grid" style={{ marginBottom: 20 }}>
              <div className="form-group">
                <label>List Name *</label>
                <input value={listForm.name} onChange={e => setListForm(f => ({ ...f, name: e.target.value }))} placeholder="e.g. Weekly Groceries" />
              </div>
              <div className="form-group">
                <label>Week Starting</label>
                <input type="date" value={listForm.week_start} onChange={e => setListForm(f => ({ ...f, week_start: e.target.value }))} />
              </div>
            </div>

            <div style={{ borderTop: "1px solid var(--border)", paddingTop: 16, marginBottom: 12 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
                <span style={{ fontSize: 12, fontWeight: 600, color: "var(--text2)", textTransform: "uppercase", letterSpacing: 0.8 }}>Items</span>
                <button className="btn btn-ghost btn-sm" onClick={addItem}>+ Add Item</button>
              </div>
              {items.map((item, idx) => (
                <div key={idx} style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr 1fr 1fr auto", gap: 8, marginBottom: 10, alignItems: "center" }}>
                  <input value={item.name} onChange={e => updateItem(idx, "name", e.target.value)} placeholder="Item name" />
                  <input type="number" value={item.quantity} onChange={e => updateItem(idx, "quantity", e.target.value)} placeholder="Qty" min="0" step="0.1" />
                  <select value={item.unit} onChange={e => updateItem(idx, "unit", e.target.value)}>
                    {UNITS.map(u => <option key={u}>{u}</option>)}
                  </select>
                  <input type="number" value={item.estimated_price} onChange={e => updateItem(idx, "estimated_price", e.target.value)} placeholder="Price ₹" min="0" />
                  <select value={item.priority} onChange={e => updateItem(idx, "priority", e.target.value)}>
                    <option value="high">High</option>
                    <option value="normal">Normal</option>
                    <option value="low">Low</option>
                  </select>
                  <button className="btn btn-danger btn-sm" onClick={() => removeItem(idx)} style={{ padding: "6px 8px" }}>✕</button>
                </div>
              ))}
              <div style={{ textAlign: "right", fontSize: 14, color: "var(--accent2)", fontWeight: 600, marginTop: 8 }}>
                Estimated Total: {fmt(estimatedTotal)}
              </div>
            </div>

            <div className="modal-footer">
              <button className="btn btn-ghost" onClick={() => setShowListModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={saveList} disabled={saving || !listForm.name}>
                {saving ? "Saving…" : "Create List"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
