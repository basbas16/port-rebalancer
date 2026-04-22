import { CURRENCIES } from "../constants";

const HeaderToolbar = ({
  onExportHoldings,
  onExportPlan,
  onImportClick,
  showPortfolioManager,
  setShowPortfolioManager,
  showCharts,
  setShowCharts,
  onReset,
  activeCurrency,
  setActiveCurrency,
}) => (
  <header className="header-toolbar">
    <h1>Portfolio Rebalancer</h1>
    <div className="toolbar-group">
      <div className="currency-selector">
        <button className="currency-btn" onClick={onExportHoldings}>
          Export
        </button>
        <button
          className="currency-btn"
          onClick={onExportPlan}
          style={{ borderLeft: "1px solid var(--border)" }}
        >
          Plan
        </button>
        <button
          className="currency-btn"
          onClick={onImportClick}
          style={{ borderLeft: "1px solid var(--border)" }}
        >
          Import
        </button>
      </div>
      <div className="currency-selector">
        <button
          className={`currency-btn ${showPortfolioManager ? "active" : ""}`}
          onClick={() => setShowPortfolioManager(!showPortfolioManager)}
        >
          Portfolios
        </button>
        <button
          className={`currency-btn ${showCharts ? "active" : ""}`}
          onClick={() => setShowCharts(!showCharts)}
          style={{ borderLeft: "1px solid var(--border)" }}
        >
          Charts
        </button>
        <button
          className="currency-btn"
          onClick={onReset}
          style={{ borderLeft: "1px solid var(--border)" }}
        >
          Reset
        </button>
      </div>
      <div className="currency-selector">
        {Object.values(CURRENCIES).map((curr, i) => (
          <button
            key={curr.code}
            className={`currency-btn ${activeCurrency.code === curr.code ? "active" : ""}`}
            onClick={() => setActiveCurrency(curr)}
            style={i > 0 ? { borderLeft: "1px solid var(--border)" } : {}}
          >
            {curr.code}
          </button>
        ))}
      </div>
    </div>
  </header>
);

export default HeaderToolbar;
