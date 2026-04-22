import { THEME_COLORS } from "../constants";

const DCAPanel = ({
  dcaAmount,
  setDcaAmount,
  actions,
  onExecute,
  formatCurrency,
  activeCurrency,
  isTargetValid,
}) => (
  <section className="rebalance-section">
    <div className="metric-card" style={{ padding: "1.5rem" }}>
      <span className="metric-label" style={{ marginBottom: "1.25rem" }}>
        DCA Planner
      </span>
      <div style={{ marginBottom: "1.5rem" }}>
        <label className="metric-label">
          Recurring Amount ({activeCurrency.symbol})
        </label>
        <input
          type="number"
          step="any"
          className="cash-input-field mono"
          value={dcaAmount}
          onChange={(e) => setDcaAmount(e.target.value)}
          placeholder="0.00"
        />
      </div>
      <div className="rebalance-table-wrap" style={{ marginBottom: "1.5rem" }}>
        <table style={{ background: "transparent" }}>
          <thead>
            <tr>
              <th>Ticker</th>
              <th>Allocation</th>
              <th>Units</th>
              <th>Proj. Wt</th>
            </tr>
          </thead>
          <tbody>
            {actions
              .filter((a) => a.suggestedBuy > 0)
              .map((action) => (
                <tr key={action.id}>
                  <td>{action.ticker}</td>
                  <td className="mono" style={{ color: THEME_COLORS.teal }}>
                    {formatCurrency(action.suggestedBuy)}
                  </td>
                  <td className="mono">+{action.suggestedUnits.toFixed(6)}</td>
                  <td className="mono">
                    {action.projectedWeight.toFixed(2)}%
                    <div
                      className="allocation-bar-bg"
                      style={{
                        width: "40px",
                        display: "inline-block",
                        marginLeft: "8px",
                        verticalAlign: "middle",
                      }}
                    >
                      <div
                        className="allocation-bar-fill"
                        style={{
                          width: `${Math.min(action.projectedWeight, 100)}%`,
                        }}
                      ></div>
                    </div>
                  </td>
                </tr>
              ))}
            {actions.filter((a) => a.suggestedBuy > 0).length === 0 && (
              <tr>
                <td
                  colSpan="4"
                  style={{
                    textAlign: "center",
                    color: "var(--text-muted)",
                    padding: "3rem",
                  }}
                >
                  Enter recurring amount.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <button
        className="execute-btn"
        disabled={!isTargetValid || dcaAmount <= 0}
        onClick={onExecute}
        style={{
          background: "transparent",
          border: `1px solid ${THEME_COLORS.teal}`,
          color: THEME_COLORS.teal,
        }}
      >
        APPLY RECURRING
      </button>
    </div>
  </section>
);

export default DCAPanel;
