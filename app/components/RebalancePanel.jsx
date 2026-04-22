import Badge from "./Badge";
import { THEME_COLORS } from "../constants";

const RebalancePanel = ({
  rebalanceMode,
  setRebalanceMode,
  cashAmount,
  setCashAmount,
  actions,
  onExecute,
  formatCurrency,
  activeCurrency,
  isTargetValid,
}) => (
  <section className="rebalance-section">
    <div className="metric-card" style={{ padding: "1.5rem" }}>
      <span className="metric-label" style={{ marginBottom: "1.25rem" }}>
        Rebalance Planner
      </span>
      <div style={{ display: "flex", gap: "1.5rem", marginBottom: "1.5rem" }}>
        <div style={{ flex: 1 }}>
          <span className="metric-label">Mode</span>
          <div className="toggle-group">
            <button
              className={`toggle-btn ${rebalanceMode === "injection" ? "active" : ""}`}
              onClick={() => setRebalanceMode("injection")}
            >
              INJECTION
            </button>
            <button
              className={`toggle-btn ${rebalanceMode === "sell" ? "active" : ""}`}
              onClick={() => setRebalanceMode("sell")}
            >
              SELL-ALL
            </button>
          </div>
        </div>
        {rebalanceMode === "injection" && (
          <div style={{ flex: 1 }}>
            <label className="metric-label">
              Cash ({activeCurrency.symbol})
            </label>
            <input
              type="number"
              step="any"
              className="cash-input-field mono"
              value={cashAmount}
              onChange={(e) => setCashAmount(e.target.value)}
            />
          </div>
        )}
      </div>
      <div className="rebalance-table-wrap" style={{ marginBottom: "1.5rem" }}>
        <table style={{ background: "transparent" }}>
          <thead>
            <tr>
              <th>Ticker</th>
              <th>Action</th>
              <th>Units</th>
              <th>Amount</th>
            </tr>
          </thead>
          <tbody>
            {actions
              .filter((a) => Math.abs(a.suggestedUnits) > 0.000001)
              .map((action) => (
                <tr key={action.id}>
                  <td>{action.ticker}</td>
                  <td>
                    <Badge type={action.type} />
                  </td>
                  <td className="mono">
                    {action.suggestedUnits > 0 ? "+" : ""}
                    {action.suggestedUnits.toFixed(6)}
                  </td>
                  <td
                    className="mono"
                    style={{
                      color:
                        action.type === "BUY"
                          ? THEME_COLORS.teal
                          : THEME_COLORS.coral,
                    }}
                  >
                    {formatCurrency(Math.abs(action.diffDollars))}
                  </td>
                </tr>
              ))}
            {actions.filter((a) => Math.abs(a.suggestedUnits) > 0.000001)
              .length === 0 && (
              <tr>
                <td
                  colSpan="4"
                  style={{
                    textAlign: "center",
                    color: "var(--text-muted)",
                    padding: "3rem",
                  }}
                >
                  Portfolio balanced.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <button
        className="execute-btn"
        disabled={
          !isTargetValid ||
          actions.filter((a) => Math.abs(a.suggestedUnits) > 0.000001)
            .length === 0
        }
        onClick={onExecute}
      >
        EXECUTE PLAN
      </button>
    </div>
  </section>
);

export default RebalancePanel;
