import React, { useState, useMemo } from "react";

/**
 * Portfolio Rebalancer
 * Phase 4: Summary Metric Bar
 */

// Theme Constants
const THEME = {
  navyBg: "#0D1117",
  charcoalCard: "#161B22",
  tealAccent: "#00E5CC",
  coralAccent: "#FF6B6B",
  border: "#30363D",
  textMain: "#C9D1D9",
  textMuted: "#8B949E",
};

// Sample Data
const INITIAL_HOLDINGS = [
  { id: "1", ticker: "AAPL", units: 50, price: 175.0, avgCost: 150.0, targetPct: 25 },
  { id: "2", ticker: "MSFT", units: 30, price: 420.0, avgCost: 380.0, targetPct: 25 },
  { id: "3", ticker: "GOOGL", units: 20, price: 150.0, avgCost: 140.0, targetPct: 20 },
  { id: "4", ticker: "BTC", units: 0.5, price: 65000.0, avgCost: 45000.0, targetPct: 20 },
  { id: "5", ticker: "CASH", units: 10000, price: 1.0, avgCost: 1.0, targetPct: 10 },
];

const PortfolioRebalancer = () => {
  const [holdings, setHoldings] = useState(INITIAL_HOLDINGS);

  // --- Handlers ---
  const updateHolding = (id, field, value) => {
    setHoldings((prev) =>
      prev.map((h) => {
        if (h.id === id) {
          const val = field === "ticker" ? value : parseFloat(value) || 0;
          return { ...h, [field]: val };
        }
        return h;
      })
    );
  };

  const addHolding = () => {
    const newId = Math.random().toString(36).substr(2, 9);
    setHoldings((prev) => [
      ...prev,
      { id: newId, ticker: "NEW", units: 0, price: 0, avgCost: 0, targetPct: 0 },
    ]);
  };

  const deleteHolding = (id) => {
    setHoldings((prev) => prev.filter((h) => h.id !== id));
  };

  // --- Calculations ---
  const processedData = useMemo(() => {
    const baseCalculations = holdings.map((h) => {
      const marketValue = h.units * h.price;
      const costBasis = h.units * h.avgCost;
      const pnl = marketValue - costBasis;
      const pnlPct = costBasis !== 0 ? (pnl / costBasis) * 100 : 0;
      return { ...h, marketValue, costBasis, pnl, pnlPct };
    });

    const totalPortfolioValue = baseCalculations.reduce((acc, h) => acc + h.marketValue, 0);
    const totalCostBasis = baseCalculations.reduce((acc, h) => acc + h.costBasis, 0);
    const totalPnL = totalPortfolioValue - totalCostBasis;
    const totalPnLPct = totalCostBasis !== 0 ? (totalPnL / totalCostBasis) * 100 : 0;
    const totalTargetPct = baseCalculations.reduce((acc, h) => acc + h.targetPct, 0);

    let largestDrift = { ticker: "None", value: 0 };

    const enhancedHoldings = baseCalculations.map((h) => {
      const currentWeight = totalPortfolioValue !== 0 ? (h.marketValue / totalPortfolioValue) * 100 : 0;
      const drift = currentWeight - h.targetPct;
      
      if (Math.abs(drift) > Math.abs(largestDrift.value)) {
        largestDrift = { ticker: h.ticker, value: drift };
      }

      let action = "HOLD";
      if (drift < -2) action = "BUY";
      else if (drift > 2) action = "SELL";

      return { ...h, currentWeight, drift, action };
    });

    return {
      holdings: enhancedHoldings,
      summary: {
        totalPortfolioValue,
        totalCostBasis,
        totalPnL,
        totalPnLPct,
        totalTargetPct,
        largestDrift,
        isTargetValid: Math.abs(totalTargetPct - 100) < 0.01,
      },
    };
  }, [holdings]);

  const { holdings: enrichedHoldings, summary } = processedData;

  const getDriftColor = (drift) => {
    const absDrift = Math.abs(drift);
    if (absDrift <= 2) return THEME.tealAccent;
    if (absDrift <= 5) return "#FFB86C"; // Amber
    return THEME.coralAccent;
  };

  return (
    <div className="app-container">
      <style>
        {`
          @import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600&family=Inter:wght@400;500;600&display=swap');

          :root {
            --navy-bg: ${THEME.navyBg};
            --charcoal-card: ${THEME.charcoalCard};
            --teal-accent: ${THEME.tealAccent};
            --coral-accent: ${THEME.coralAccent};
            --border: ${THEME.border};
            --text-main: ${THEME.textMain};
            --text-muted: ${THEME.textMuted};
          }

          body {
            margin: 0;
            padding: 0;
            background-color: var(--navy-bg);
            color: var(--text-main);
            font-family: 'Inter', -apple-system, sans-serif;
            -webkit-font-smoothing: antialiased;
          }

          .app-container {
            max-width: 1400px;
            margin: 0 auto;
            padding: 2rem;
          }

          h1 { font-size: 1.25rem; font-weight: 600; margin-bottom: 2rem; }
          .mono { font-family: 'IBM Plex Mono', monospace; font-variant-numeric: tabular-nums; }

          /* Summary Bar */
          .summary-bar {
            display: grid;
            grid-template-columns: repeat(4, 1fr);
            gap: 1rem;
            margin-bottom: 2rem;
          }

          .metric-card {
            background: var(--charcoal-card);
            border: 1px solid var(--border);
            padding: 1.25rem;
          }

          .metric-label {
            font-size: 0.65rem;
            text-transform: uppercase;
            letter-spacing: 0.05em;
            color: var(--text-muted);
            margin-bottom: 0.5rem;
            display: block;
          }

          .metric-value {
            font-size: 1.25rem;
            font-weight: 500;
          }

          .metric-sub {
            font-size: 0.75rem;
            margin-top: 0.25rem;
          }

          /* Table Styles */
          .table-container {
            background: var(--charcoal-card);
            border: 1px solid var(--border);
            overflow-x: auto;
          }

          table { width: 100%; border-collapse: collapse; font-size: 0.8rem; }
          th {
            text-align: left;
            padding: 0.75rem 1rem;
            color: var(--text-muted);
            font-weight: 500;
            border-bottom: 1px solid var(--border);
            text-transform: uppercase;
            font-size: 0.65rem;
            letter-spacing: 0.05em;
          }
          td { padding: 0.5rem 1rem; border-bottom: 1px solid var(--border); height: 44px; }
          tr:hover td { background: rgba(255, 255, 255, 0.02); }

          .editable-cell input {
            width: 100%;
            background: transparent;
            border: 1px solid transparent;
            color: white;
            font-family: inherit;
            font-size: inherit;
            padding: 4px;
            margin: -4px;
            outline: none;
            transition: border-color 0.2s;
          }
          .editable-cell input:focus { border-color: var(--teal-accent); background: rgba(0, 229, 204, 0.05); }

          .target-cell { width: 110px; }
          .allocation-bar-bg { height: 3px; background: rgba(255, 255, 255, 0.1); margin-top: 6px; width: 100%; }
          .allocation-bar-fill { height: 100%; background: var(--teal-accent); transition: width 0.3s; }

          .badge { padding: 2px 6px; font-size: 0.65rem; font-weight: 700; border-radius: 2px; }
          .badge-buy { background: rgba(0, 229, 204, 0.15); color: var(--teal-accent); }
          .badge-sell { background: rgba(255, 107, 107, 0.15); color: var(--coral-accent); }
          .badge-hold { background: rgba(139, 148, 158, 0.15); color: var(--text-muted); }

          .btn-add {
            background: transparent;
            border: 1px dashed var(--border);
            color: var(--text-muted);
            width: 100%;
            padding: 0.75rem;
            cursor: pointer;
            margin-top: 1rem;
            font-size: 0.8rem;
          }
          .btn-add:hover { border-color: var(--text-muted); color: var(--text-main); }

          .btn-delete { background: transparent; border: none; color: var(--text-muted); cursor: pointer; font-size: 1.1rem; }
          .btn-delete:hover { color: var(--coral-accent); }

          .warning-banner {
            background: rgba(255, 107, 107, 0.1);
            color: var(--coral-accent);
            padding: 0.75rem 1rem;
            margin-bottom: 1rem;
            border: 1px solid rgba(255, 107, 107, 0.2);
            font-size: 0.85rem;
            display: flex;
            align-items: center;
            gap: 0.5rem;
          }
        `}
      </style>

      <header>
        <h1>Portfolio Rebalancer</h1>
      </header>

      <main>
        {!summary.isTargetValid && (
          <div className="warning-banner">
            <span>⚠️</span>
            <span>Target allocation sum is {summary.totalTargetPct.toFixed(2)}%. It must equal 100.00% for accurate rebalancing.</span>
          </div>
        )}

        <section className="summary-bar">
          <div className="metric-card">
            <span className="metric-label">Total Portfolio Value</span>
            <div className="metric-value mono">
              ${summary.totalPortfolioValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </div>
            {!summary.isTargetValid && (
              <div className="metric-sub" style={{ color: "var(--coral-accent)" }}>
                Allocation Error: {summary.totalTargetPct.toFixed(1)}%
              </div>
            )}
          </div>

          <div className="metric-card">
            <span className="metric-label">Total Cost Basis</span>
            <div className="metric-value mono">
              ${summary.totalCostBasis.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </div>
          </div>

          <div className="metric-card">
            <span className="metric-label">Unrealized P&L</span>
            <div className="metric-value mono" style={{ color: summary.totalPnL >= 0 ? "var(--teal-accent)" : "var(--coral-accent)" }}>
              {summary.totalPnL >= 0 ? "+" : ""}${Math.abs(summary.totalPnL).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </div>
            <div className="metric-sub mono" style={{ color: summary.totalPnL >= 0 ? "var(--teal-accent)" : "var(--coral-accent)" }}>
              {summary.totalPnLPct.toFixed(2)}%
            </div>
          </div>

          <div className="metric-card">
            <span className="metric-label">Largest Drift</span>
            <div className="metric-value mono" style={{ color: getDriftColor(summary.largestDrift.value) }}>
              {summary.largestDrift.ticker}
            </div>
            <div className="metric-sub mono" style={{ color: getDriftColor(summary.largestDrift.value) }}>
              {summary.largestDrift.value > 0 ? "+" : ""}{summary.largestDrift.value.toFixed(2)}%
            </div>
          </div>
        </section>

        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Ticker</th>
                <th>Units</th>
                <th>Price</th>
                <th>Avg Cost</th>
                <th>Market Value</th>
                <th>Cost Basis</th>
                <th>P&L $</th>
                <th>P&L %</th>
                <th>Current %</th>
                <th className="target-cell">Target %</th>
                <th>Drift</th>
                <th>Action</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {enrichedHoldings.map((h) => (
                <tr key={h.id}>
                  <td className="editable-cell">
                    <input type="text" value={h.ticker} onChange={(e) => updateHolding(h.id, "ticker", e.target.value)} />
                  </td>
                  <td className="editable-cell mono">
                    <input type="number" value={h.units} onChange={(e) => updateHolding(h.id, "units", e.target.value)} />
                  </td>
                  <td className="editable-cell mono">
                    <input type="number" value={h.price} onChange={(e) => updateHolding(h.id, "price", e.target.value)} />
                  </td>
                  <td className="editable-cell mono">
                    <input type="number" value={h.avgCost} onChange={(e) => updateHolding(h.id, "avgCost", e.target.value)} />
                  </td>
                  <td className="mono">${h.marketValue.toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                  <td className="mono">${h.costBasis.toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                  <td className="mono" style={{ color: h.pnl >= 0 ? "var(--teal-accent)" : "var(--coral-accent)" }}>
                    {h.pnl >= 0 ? "+" : ""}{h.pnl.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </td>
                  <td className="mono" style={{ color: h.pnl >= 0 ? "var(--teal-accent)" : "var(--coral-accent)" }}>
                    {h.pnlPct.toFixed(2)}%
                  </td>
                  <td className="mono">{h.currentWeight.toFixed(2)}%</td>
                  <td className="editable-cell target-cell mono">
                    <input type="number" value={h.targetPct} onChange={(e) => updateHolding(h.id, "targetPct", e.target.value)} />
                    <div className="allocation-bar-bg">
                      <div className="allocation-bar-fill" style={{ width: `${Math.min(h.targetPct, 100)}%` }}></div>
                    </div>
                  </td>
                  <td className="mono" style={{ color: getDriftColor(h.drift) }}>
                    {h.drift > 0 ? "+" : ""}{h.drift.toFixed(2)}%
                  </td>
                  <td>
                    <span className={`badge badge-${h.action.toLowerCase()}`}>{h.action}</span>
                  </td>
                  <td>
                    <button className="btn-delete" onClick={() => deleteHolding(h.id)}>✕</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <button className="btn-add" onClick={addHolding}>+ Add New Holding</button>
      </main>
    </div>
  );
};

export default PortfolioRebalancer;
