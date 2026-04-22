const StrategyManager = ({
  portfolioName,
  setPortfolioName,
  onSave,
  savedPortfolios,
  onLoad,
  onDelete,
}) => (
  <section className="metric-card" style={{ marginBottom: "2rem" }}>
    <span className="metric-label">Portfolio Manager</span>
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "1fr 320px",
        gap: "2rem",
        marginTop: "1rem",
      }}
    >
      <div>
        <div style={{ display: "flex", gap: "1rem", marginBottom: "1.5rem" }}>
          <input
            type="text"
            className="cash-input-field mono"
            placeholder="New Strategy Name..."
            value={portfolioName}
            onChange={(e) => setPortfolioName(e.target.value)}
          />
          <button
            className="execute-btn"
            style={{ width: "auto", padding: "0 2rem" }}
            onClick={onSave}
          >
            Save Strategy
          </button>
        </div>
        <div
          className="table-container"
          style={{ margin: 0, maxHeight: "240px" }}
        >
          <table>
            <thead>
              <tr>
                <th>Strategy Name</th>
                <th>Assets</th>
                <th>Currency</th>
                <th>Modified</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {savedPortfolios.map((p) => (
                <tr key={p.id}>
                  <td>
                    <button
                      className="currency-btn"
                      style={{
                        textAlign: "left",
                        width: "100%",
                        fontSize: "0.85rem",
                      }}
                      onClick={() => onLoad(p)}
                    >
                      {p.name}
                    </button>
                  </td>
                  <td className="mono">{p.holdings.length}</td>
                  <td className="mono">{p.currency.code}</td>
                  <td
                    className="mono"
                    style={{ fontSize: "0.7rem", color: "var(--text-muted)" }}
                  >
                    {new Date(p.createdAt).toLocaleDateString()}
                  </td>
                  <td style={{ textAlign: "right" }}>
                    <button
                      className="btn-delete"
                      onClick={() => onDelete(p.id)}
                    >
                      ✕
                    </button>
                  </td>
                </tr>
              ))}
              {savedPortfolios.length === 0 && (
                <tr>
                  <td
                    colSpan="5"
                    style={{
                      textAlign: "center",
                      padding: "3rem",
                      color: "var(--text-muted)",
                    }}
                  >
                    No saved strategies yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
      <div
        style={{
          background: "rgba(255,255,255,0.02)",
          padding: "1.25rem",
          borderRadius: "4px",
          fontSize: "0.8rem",
          color: "var(--text-muted)",
          lineHeight: "1.6",
        }}
      >
        <p style={{ marginTop: 0 }}>
          <strong>Local Persistence:</strong> Strategies are stored in your
          browser.
        </p>
        <p>
          <strong>Auto-Save:</strong> Drafts are cached automatically.
        </p>
        <p>
          <strong>Safe Loading:</strong> Loading replaces active draft.
        </p>
      </div>
    </div>
  </section>
);

export default StrategyManager;
