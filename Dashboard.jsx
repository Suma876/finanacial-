const CATEGORY_COLORS = {
  Groceries: "#34d399",
  Utilities: "#22d3ee",
  Transport: "#f472b6",
  Dining: "#fbbf24",
  Entertainment: "#a78bfa",
  Healthcare: "#60a5fa",
  Shopping: "#fb923c",
  Rent: "#f87171",
  Education: "#4ade80",
  Other: "#94a3b8",
};

function fmt(n) {
  return n == null ? "₹0" : `₹${Number(n).toLocaleString("en-IN", { maximumFractionDigits: 0 })}`;
}

export default function Dashboard({ summary, categoryBreakdown, trends, budgetStatus, expenses }) {
  const maxTrend = Math.max(...(trends.map(t => t.total)), 1);
  const recentExpenses = (expenses || []).slice(0, 8);

  return (
    <div>
      <div className="page-header">
        <div className="page-title">Dashboard</div>
        <div className="page-sub">Your financial overview at a glance</div>
      </div>

      {/* Stats */}
      <div className="stat-grid">
        <div className="stat-card">
          <div className="stat-label">Total Spent</div>
          <div className="stat-value">{fmt(summary?.total_spent)}</div>
          <div className="stat-note">{summary?.transaction_count || 0} transactions this month</div>
        </div>
        <div className="stat-card green">
          <div className="stat-label">Monthly Budget</div>
          <div className="stat-value">{fmt(summary?.total_budget)}</div>
          <div className="stat-note">{fmt(summary?.remaining_budget)} remaining</div>
        </div>
        <div className="stat-card teal">
          <div className="stat-label">Avg Daily Spend</div>
          <div className="stat-value">{fmt(summary?.avg_daily_spend)}</div>
          <div className="stat-note">per day this month</div>
        </div>
        <div className="stat-card amber">
          <div className="stat-label">Budget Used</div>
          <div className="stat-value">{summary?.budget_used_percent || 0}%</div>
          <div className="stat-note">{fmt(summary?.recurring_expenses)} recurring</div>
        </div>
      </div>

      <div className="grid-2">
        {/* Budget Status */}
        <div className="card">
          <div className="card-title">Budget Tracker</div>
          {budgetStatus.length === 0 ? (
            <div className="empty"><div className="empty-icon">◎</div><p>No budgets set yet</p></div>
          ) : (
            budgetStatus.map(b => (
              <div className="progress-wrap" key={b.category}>
                <div className="progress-header">
                  <span className="progress-label">{b.category}</span>
                  <span className="progress-pct">{fmt(b.spent)} / {fmt(b.limit)}</span>
                </div>
                <div className="progress-bar">
                  <div
                    className={`progress-fill ${b.status}`}
                    style={{ width: `${Math.min(b.percent_used, 100)}%` }}
                  />
                </div>
              </div>
            ))
          )}
        </div>

        {/* Monthly Trends */}
        <div className="card">
          <div className="card-title">Monthly Trends</div>
          {trends.length === 0 ? (
            <div className="empty"><div className="empty-icon">📈</div><p>No trend data yet</p></div>
          ) : (
            <div className="bar-chart">
              {trends.slice(-7).map((t, i) => (
                <div className="bar-wrap" key={i}>
                  <div className="bar-val">{fmt(t.total)}</div>
                  <div
                    className="bar"
                    style={{
                      height: `${(t.total / maxTrend) * 100}%`,
                      background: `linear-gradient(to top, #7c6af7, #a89cf8)`,
                      opacity: 0.7 + (i / trends.length) * 0.3,
                    }}
                  />
                  <div className="bar-label">{t.label.split(" ")[0]}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="grid-2">
        {/* Category Breakdown */}
        <div className="card">
          <div className="card-title">Category Breakdown</div>
          {categoryBreakdown.length === 0 ? (
            <div className="empty"><div className="empty-icon">⊞</div><p>No expenses logged yet</p></div>
          ) : (
            categoryBreakdown.slice(0, 6).map(cat => (
              <div key={cat.category} style={{ marginBottom: 12 }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                  <span style={{ fontSize: 13, display: "flex", alignItems: "center", gap: 8 }}>
                    <span style={{
                      width: 8, height: 8, borderRadius: "50%", display: "inline-block",
                      background: CATEGORY_COLORS[cat.category] || "#94a3b8",
                    }} />
                    {cat.category}
                  </span>
                  <span style={{ fontSize: 13, fontWeight: 600, color: "var(--text)" }}>
                    {fmt(cat.total)} <span style={{ fontWeight: 400, color: "var(--text3)" }}>({cat.percent_of_total}%)</span>
                  </span>
                </div>
                <div className="progress-bar">
                  <div
                    className="progress-fill ok"
                    style={{
                      width: `${cat.percent_of_total}%`,
                      background: CATEGORY_COLORS[cat.category] || "#94a3b8",
                    }}
                  />
                </div>
              </div>
            ))
          )}
        </div>

        {/* Recent Transactions */}
        <div className="card">
          <div className="card-title">Recent Transactions</div>
          {recentExpenses.length === 0 ? (
            <div className="empty"><div className="empty-icon">⊟</div><p>No transactions yet</p></div>
          ) : (
            <div className="table-wrap">
              <table>
                <tbody>
                  {recentExpenses.map(e => (
                    <tr key={e.id}>
                      <td>
                        <div style={{ fontWeight: 500 }}>{e.title}</div>
                        <div style={{ fontSize: 11, color: "var(--text3)" }}>{e.date}</div>
                      </td>
                      <td>
                        <span className="badge badge-purple">{e.category}</span>
                      </td>
                      <td style={{ textAlign: "right", fontWeight: 600, color: "var(--red)" }}>
                        {fmt(e.amount)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
