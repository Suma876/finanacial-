function fmt(n) {
  return n == null ? "₹0" : `₹${Number(n).toLocaleString("en-IN", { maximumFractionDigits: 0 })}`;
}

export default function Insights({ insights, summary, categoryBreakdown, trends }) {
  const topCat = categoryBreakdown?.[0];
  const trendUp = trends && trends.length >= 2 && trends[trends.length - 1].total > trends[trends.length - 2].total;
  const savingsRate = summary?.total_budget > 0
    ? Math.max(0, ((summary.total_budget - summary.total_spent) / summary.total_budget * 100)).toFixed(1)
    : 0;

  return (
    <div>
      <div className="page-header">
        <div className="page-title">AI Insights</div>
        <div className="page-sub">Rule-based intelligence to improve your spending habits</div>
      </div>

      {/* Summary metrics */}
      <div className="stat-grid" style={{ marginBottom: 28 }}>
        <div className="stat-card green">
          <div className="stat-label">Savings Rate</div>
          <div className="stat-value">{savingsRate}%</div>
          <div className="stat-note">of monthly budget saved</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Spending Trend</div>
          <div className="stat-value" style={{ color: trendUp ? "var(--red)" : "var(--green)" }}>
            {trendUp ? "↑ Up" : "↓ Down"}
          </div>
          <div className="stat-note">vs previous month</div>
        </div>
        <div className="stat-card teal">
          <div className="stat-label">Top Category</div>
          <div className="stat-value" style={{ fontSize: 18 }}>{topCat?.category || "—"}</div>
          <div className="stat-note">{topCat ? `${topCat.percent_of_total}% of total spend` : "No data"}</div>
        </div>
        <div className="stat-card amber">
          <div className="stat-label">Recurring</div>
          <div className="stat-value">{fmt(summary?.recurring_expenses)}</div>
          <div className="stat-note">fixed monthly expenses</div>
        </div>
      </div>

      <div className="grid-2">
        {/* Insights */}
        <div>
          <div className="card-title" style={{ marginBottom: 16 }}>Smart Insights</div>
          {insights.length === 0 ? (
            <div className="card">
              <div className="empty">
                <div className="empty-icon">◉</div>
                <p>Add more expenses to generate personalized insights.</p>
              </div>
            </div>
          ) : (
            insights.map((ins, i) => (
              <div className={`insight-card ${ins.type}`} key={i}>
                <div className="insight-icon">{ins.icon}</div>
                <div>
                  <div className="insight-title">{ins.title}</div>
                  <div className="insight-msg">{ins.message}</div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Category Analysis */}
        <div>
          <div className="card-title" style={{ marginBottom: 16 }}>Category Analysis</div>
          <div className="card">
            {categoryBreakdown.length === 0 ? (
              <div className="empty"><div className="empty-icon">⊞</div><p>No data yet</p></div>
            ) : (
              categoryBreakdown.map(cat => (
                <div key={cat.category} style={{ marginBottom: 18 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                    <div>
                      <span style={{ fontWeight: 600, fontSize: 14 }}>{cat.category}</span>
                      <span style={{ marginLeft: 8 }}>
                        {cat.status === "exceeded" && <span className="badge badge-red">Over budget</span>}
                        {cat.status === "warning" && <span className="badge badge-amber">Near limit</span>}
                        {cat.status === "ok" && <span className="badge badge-green">On track</span>}
                        {cat.status === "no_budget" && <span className="badge" style={{ background: "var(--surface3)", color: "var(--text3)" }}>No budget</span>}
                      </span>
                    </div>
                    <span style={{ fontSize: 13, fontWeight: 600 }}>
                      ₹{cat.total.toLocaleString("en-IN")}
                    </span>
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12, marginBottom: 8 }}>
                    <div style={{ fontSize: 12, color: "var(--text3)" }}>
                      <div>Transactions</div>
                      <div style={{ color: "var(--text)", fontWeight: 500 }}>{cat.count}</div>
                    </div>
                    <div style={{ fontSize: 12, color: "var(--text3)" }}>
                      <div>% of Total</div>
                      <div style={{ color: "var(--text)", fontWeight: 500 }}>{cat.percent_of_total}%</div>
                    </div>
                    <div style={{ fontSize: 12, color: "var(--text3)" }}>
                      <div>Budget Used</div>
                      <div style={{ color: "var(--text)", fontWeight: 500 }}>
                        {cat.budget_limit ? `${cat.budget_used_percent}%` : "—"}
                      </div>
                    </div>
                  </div>
                  <div className="progress-bar">
                    <div
                      className={`progress-fill ${cat.status === "no_budget" ? "ok" : cat.status}`}
                      style={{ width: `${cat.percent_of_total}%` }}
                    />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Tips */}
      <div className="card" style={{ marginTop: 24 }}>
        <div className="card-title">💡 Budgeting Best Practices</div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 16 }}>
          {[
            { icon: "📊", title: "50/30/20 Rule", tip: "Allocate 50% to needs, 30% to wants, and 20% to savings or debt repayment." },
            { icon: "🛒", title: "Grocery Planning", tip: "Plan weekly meals before shopping. Stick to a list to reduce impulse purchases by up to 30%." },
            { icon: "🔄", title: "Review Recurring", tip: "Audit subscriptions quarterly. Cancelling unused services can save ₹2,000–₹5,000/month." },
          ].map((t, i) => (
            <div key={i} style={{ background: "var(--surface2)", borderRadius: "var(--radius-sm)", padding: 16 }}>
              <div style={{ fontSize: 20, marginBottom: 8 }}>{t.icon}</div>
              <div style={{ fontWeight: 600, marginBottom: 6 }}>{t.title}</div>
              <div style={{ fontSize: 13, color: "var(--text2)", lineHeight: 1.6 }}>{t.tip}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
