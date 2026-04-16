import React, { useState, useMemo } from "react";

/**
 * Portfolio Rebalancer
 * Phase 7: Currency Unit Selector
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
  amberAccent: "#FFB86C",
};

// Phase 7 Currency Config
const CURRENCIES = {
  USD: { code: 'USD', symbol: '$', locale: 'en-US' },
  THB: { code: 'THB', symbol: '฿', locale: 'th-TH' },
  JPY: { code: 'JPY', symbol: '¥', locale: 'ja-JP' },
  EUR: { code: 'EUR', symbol: '€', locale: 'de-DE' },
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
  
  // State
  const [rebalanceMode, setRebalanceMode] = useState("injection");
  const [cashAmount, setCashAmount] = useState(0);
  const [activeCurrency, setActiveCurrency] = useState(CURRENCIES.USD);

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
    const newId = Math.random().toString(36).substring(2, 9);
    setHoldings((prev) => [
      ...prev,
      { id: newId, ticker: "NEW", units: 0, price: 0, avgCost: 0, targetPct: 0 },
    ]);
  };

  const deleteHolding = (id) => {
    setHoldings((prev) => prev.filter((h) => h.id !== id));
  };

  const executeRebalance = (recommendations) => {
    setHoldings(prev => prev.map(h => {
      const rec = recommendations.find(r => r.id === h.id);
      if (rec) {
        return { ...h, units: parseFloat((h.units + rec.suggestedUnits).toFixed(8)) };
      }
      return h;
    }));
    setCashAmount(0);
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

    const newTotalValue = rebalanceMode === "injection" 
      ? totalPortfolioValue + (parseFloat(cashAmount) || 0)
      : totalPortfolioValue;

    const rebalanceActions = enhancedHoldings.map(h => {
      const targetValue = newTotalValue * (h.targetPct / 100);
      const diffDollars = targetValue - h.marketValue;
      const suggestedUnits = h.price > 0 ? diffDollars / h.price : 0;
      return {
        id: h.id,
        ticker: h.ticker,
        diffDollars,
        suggestedUnits,
        type: diffDollars > 0 ? "BUY" : "SELL"
      };
    });

    const totalBuy = rebalanceActions.filter(a => a.type === "BUY").reduce((acc, a) => acc + a.diffDollars, 0);
    const totalSell = rebalanceActions.filter(a => a.type === "SELL").reduce((acc, a) => acc + Math.abs(a.diffDollars), 0);

    return {
      holdings: enhancedHoldings,
      rebalanceActions,
      summary: {
        totalPortfolioValue,
        totalCostBasis,
        totalPnL,
        totalPnLPct,
        totalTargetPct,
        largestDrift,
        totalBuy,
        totalSell,
        isTargetValid: Math.abs(totalTargetPct - 100) < 0.01,
      },
    };
  }, [holdings, rebalanceMode, cashAmount]);

  const { holdings: enrichedHoldings, rebalanceActions, summary } = processedData;

  const getDriftColor = (drift) => {
    const absDrift = Math.abs(drift);
    if (absDrift <= 2) return THEME.tealAccent;
    if (absDrift <= 5) return THEME.amberAccent;
    return THEME.coralAccent;
  };

  // Phase 7 Formatter
  const formatCurrency = (val) => {
    return new Intl.NumberFormat(activeCurrency.locale, {
      style: 'currency',
      currency: activeCurrency.code,
      minimumFractionDigits: activeCurrency.code === 'JPY' ? 0 : 2,
      maximumFractionDigits: activeCurrency.code === 'JPY' ? 0 : 2,
    }).format(val);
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
          body { margin: 0; padding: 0; background-color: var(--navy-bg); color: var(--text-main); font-family: 'Inter', sans-serif; -webkit-font-smoothing: antialiased; }
          .app-container { max-width: 1400px; margin: 0 auto; padding: 2rem; }
          
          .header-toolbar { display: flex; justify-content: space-between; align-items: center; margin-bottom: 2rem; }
          h1 { font-size: 1.25rem; font-weight: 600; margin: 0; }
          
          .currency-selector { display: flex; background: var(--charcoal-card); padding: 4px; border-radius: 6px; border: 1px solid var(--border); }
          .currency-btn { background: transparent; border: none; color: var(--text-muted); padding: 6px 12px; cursor: pointer; font-size: 0.75rem; font-weight: 600; border-radius: 4px; transition: all 0.2s; }
          .currency-btn:hover { color: var(--text-main); }
          .currency-btn.active { background: var(--border); color: var(--teal-accent); }

          .mono { font-family: 'IBM Plex Mono', monospace; font-variant-numeric: tabular-nums; }

          /* Layout */
          .summary-bar { display: grid; grid-template-columns: repeat(4, 1fr); gap: 1rem; margin-bottom: 2rem; }
          .metric-card { background: var(--charcoal-card); border: 1px solid var(--border); padding: 1.25rem; }
          .metric-label { font-size: 0.65rem; text-transform: uppercase; letter-spacing: 0.05em; color: var(--text-muted); margin-bottom: 0.5rem; display: block; }
          .metric-value { font-size: 1.25rem; font-weight: 500; }
          .metric-sub { font-size: 0.75rem; margin-top: 0.25rem; }

          .table-container { background: var(--charcoal-card); border: 1px solid var(--border); overflow-x: auto; margin-bottom: 3rem; }
          table { width: 100%; border-collapse: collapse; font-size: 0.8rem; }
          th { text-align: left; padding: 0.75rem 1rem; color: var(--text-muted); border-bottom: 1px solid var(--border); text-transform: uppercase; font-size: 0.65rem; }
          td { padding: 0.5rem 1rem; border-bottom: 1px solid var(--border); height: 44px; }
          tr:hover td { background: rgba(255, 255, 255, 0.02); }

          .editable-cell input { width: 100%; background: transparent; border: 1px solid transparent; color: white; font-family: inherit; font-size: inherit; padding: 4px; outline: none; }
          .editable-cell input:focus { border-color: var(--teal-accent); background: rgba(0, 229, 204, 0.05); }

          .target-cell { width: 110px; }
          .allocation-bar-bg { height: 3px; background: rgba(255, 255, 255, 0.1); margin-top: 6px; width: 100%; }
          .allocation-bar-fill { height: 100%; background: var(--teal-accent); transition: width 0.3s; }

          .badge { padding: 2px 6px; font-size: 0.65rem; font-weight: 700; border-radius: 2px; }
          .badge-buy { background: rgba(0, 229, 204, 0.15); color: var(--teal-accent); }
          .badge-sell { background: rgba(255, 107, 107, 0.15); color: var(--coral-accent); }
          .badge-hold { background: rgba(139, 148, 158, 0.15); color: var(--text-muted); }

          .btn-add { background: transparent; border: 1px dashed var(--border); color: var(--text-muted); width: 100%; padding: 0.75rem; cursor: pointer; font-size: 0.8rem; text-transform: uppercase; letter-spacing: 0.1em; font-weight: 600; }
          .btn-add:hover { border-color: var(--text-muted); color: var(--text-main); }
          .btn-delete { background: transparent; border: none; color: var(--text-muted); cursor: pointer; font-size: 1.1rem; }

          /* Rebalance Panel */
          .rebalance-section { display: grid; grid-template-columns: 350px 1fr; gap: 2rem; }
          .rebalance-controls { background: var(--charcoal-card); border: 1px solid var(--border); padding: 1.5rem; display: flex; flex-direction: column; gap: 1.5rem; }
          .rebalance-table-wrap { background: var(--charcoal-card); border: 1px solid var(--border); }
          
          .toggle-group { display: flex; background: var(--navy-bg); padding: 4px; border-radius: 4px; }
          .toggle-btn { flex: 1; background: transparent; border: none; color: var(--text-muted); padding: 8px; cursor: pointer; font-size: 0.7rem; font-weight: 600; }
          .toggle-btn.active { background: var(--charcoal-card); color: var(--teal-accent); border-radius: 2px; }

          .cash-input-wrap label { font-size: 0.65rem; color: var(--text-muted); display: block; margin-bottom: 0.5rem; text-transform: uppercase; }
          .cash-input-field { background: var(--navy-bg); border: 1px solid var(--border); color: white; padding: 10px; border-radius: 4px; width: 100%; outline: none; font-size: 1rem; box-sizing: border-box; }
          
          .flow-summary { margin: 1rem 0; padding-top: 1rem; border-top: 1px solid var(--border); }
          .flow-row { display: flex; justify-content: space-between; font-size: 0.8rem; margin-bottom: 0.5rem; }
          
          .execute-btn { background: var(--teal-accent); color: var(--navy-bg); border: none; padding: 12px; font-weight: 700; cursor: pointer; border-radius: 2px; width: 100%; margin-top: auto; transition: transform 0.1s; }
          .execute-btn:active:not(:disabled) { transform: translateY(1px); }
          .execute-btn:disabled { opacity: 0.1; cursor: not-allowed; }

          .warning-banner { background: rgba(255, 107, 107, 0.1); color: var(--coral-accent); padding: 0.75rem 1rem; margin-bottom: 1.5rem; border: 1px solid rgba(255, 107, 107, 0.2); font-size: 0.8rem; display: flex; gap: 0.5rem; border-radius: 4px; }
        `}
      </style>

      <header className="header-toolbar">
        <h1>Portfolio Rebalancer</h1>
        <div className="currency-selector">
          {Object.values(CURRENCIES).map(curr => (
            <button 
              key={curr.code} 
              className={`currency-btn ${activeCurrency.code === curr.code ? 'active' : ''}`}
              onClick={() => setActiveCurrency(curr)}
            >
              {curr.symbol} {curr.code}
            </button>
          ))}
        </div>
      </header>

      <main>
        {!summary.isTargetValid && (
          <div className="warning-banner">
            <span>⚠️</span>
            <span>Target allocation sum is {summary.totalTargetPct.toFixed(2)}%. It must equal 100.00% to enable rebalancing.</span>
          </div>
        )}

        <section className="summary-bar">
          <div className="metric-card">
            <span className="metric-label">Total Portfolio Value</span>
            <div className="metric-value mono">{formatCurrency(summary.totalPortfolioValue)}</div>
          </div>
          <div className="metric-card">
            <span className="metric-label">Total Cost Basis</span>
            <div className="metric-value mono">{formatCurrency(summary.totalCostBasis)}</div>
          </div>
          <div className="metric-card">
            <span className="metric-label">Unrealized P&L</span>
            <div className="metric-value mono" style={{ color: summary.totalPnL >= 0 ? "var(--teal-accent)" : "var(--coral-accent)" }}>
              {summary.totalPnL >= 0 ? "+" : ""}{formatCurrency(Math.abs(summary.totalPnL))}
            </div>
            <div className="metric-sub mono" style={{ color: summary.totalPnL >= 0 ? "var(--teal-accent)" : "var(--coral-accent)" }}>{summary.totalPnLPct.toFixed(2)}%</div>
          </div>
          <div className="metric-card">
            <span className="metric-label">Largest Drift</span>
            <div className="metric-value mono" style={{ color: getDriftColor(summary.largestDrift.value) }}>{summary.largestDrift.ticker}</div>
            <div className="metric-sub mono" style={{ color: getDriftColor(summary.largestDrift.value) }}>{summary.largestDrift.value > 0 ? "+" : ""}{summary.largestDrift.value.toFixed(2)}%</div>
          </div>
        </section>

        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Ticker</th><th>Units</th><th>Price</th><th>Avg Cost</th><th>Market Value</th><th>Cost Basis</th><th>P&L ($)</th><th>P&L %</th><th>Weight %</th><th className="target-cell">Target %</th><th>Drift</th><th>Action</th><th></th>
              </tr>
            </thead>
            <tbody>
              {enrichedHoldings.map((h) => (
                <tr key={h.id}>
                  <td className="editable-cell"><input type="text" value={h.ticker} onChange={(e) => updateHolding(h.id, "ticker", e.target.value)} /></td>
                  <td className="editable-cell mono"><input type="number" step="any" value={h.units} onChange={(e) => updateHolding(h.id, "units", e.target.value)} /></td>
                  <td className="editable-cell mono"><input type="number" step="any" value={h.price} onChange={(e) => updateHolding(h.id, "price", e.target.value)} /></td>
                  <td className="editable-cell mono"><input type="number" step="any" value={h.avgCost} onChange={(e) => updateHolding(h.id, "avgCost", e.target.value)} /></td>
                  <td className="mono">{formatCurrency(h.marketValue)}</td>
                  <td className="mono">{formatCurrency(h.costBasis)}</td>
                  <td className="mono" style={{ color: h.pnl >= 0 ? "var(--teal-accent)" : "var(--coral-accent)" }}>{h.pnl >= 0 ? "+" : ""}{formatCurrency(Math.abs(h.pnl))}</td>
                  <td className="mono" style={{ color: h.pnl >= 0 ? "var(--teal-accent)" : "var(--coral-accent)" }}>{h.pnlPct.toFixed(2)}%</td>
                  <td className="mono">{h.currentWeight.toFixed(2)}%</td>
                  <td className="editable-cell target-cell mono">
                    <input type="number" step="any" value={h.targetPct} onChange={(e) => updateHolding(h.id, "targetPct", e.target.value)} />
                    <div className="allocation-bar-bg"><div className="allocation-bar-fill" style={{ width: `${Math.min(h.targetPct, 100)}%` }}></div></div>
                  </td>
                  <td className="mono" style={{ color: getDriftColor(h.drift) }}>{h.drift > 0 ? "+" : ""}{h.drift.toFixed(2)}%</td>
                  <td><span className={`badge badge-${h.action.toLowerCase()}`}>{h.action}</span></td>
                  <td><button className="btn-delete" title="Remove Holding" onClick={() => deleteHolding(h.id)}>✕</button></td>
                </tr>
              ))}
            </tbody>
          </table>
          <button className="btn-add" onClick={addHolding}>+ Add New Holding</button>
        </div>

        <section className="rebalance-section">
          <aside className="rebalance-controls">
            <div>
              <span className="metric-label">Rebalance Mode</span>
              <div className="toggle-group">
                <button className={`toggle-btn ${rebalanceMode === 'injection' ? 'active' : ''}`} onClick={() => setRebalanceMode('injection')}>INJECTION</button>
                <button className={`toggle-btn ${rebalanceMode === 'sell' ? 'active' : ''}`} onClick={() => setRebalanceMode('sell')}>SELL-ALL</button>
              </div>
            </div>

            {rebalanceMode === 'injection' && (
              <div className="cash-input-wrap">
                <label>Additional Cash ({activeCurrency.symbol})</label>
                <input type="number" step="any" className="cash-input-field mono" value={cashAmount} onChange={(e) => setCashAmount(e.target.value)} />
              </div>
            )}

            <div className="flow-summary">
              <div className="flow-row"><span>Total Buy Orders:</span><span className="mono" style={{ color: 'var(--teal-accent)' }}>{formatCurrency(summary.totalBuy)}</span></div>
              <div className="flow-row"><span>Total Sell Orders:</span><span className="mono" style={{ color: 'var(--coral-accent)' }}>{formatCurrency(summary.totalSell)}</span></div>
              <div className="flow-row" style={{ fontWeight: 600, marginTop: '0.5rem', borderTop: '1px solid var(--border)', paddingTop: '0.5rem' }}>
                <span>{summary.totalBuy >= summary.totalSell ? 'Net Cash Needed:' : 'Net Cash Freed:'}</span>
                <span className="mono">{formatCurrency(Math.abs(summary.totalBuy - summary.totalSell))}</span>
              </div>
            </div>

            <button className="execute-btn" disabled={!summary.isTargetValid || rebalanceActions.filter(a => Math.abs(a.suggestedUnits) > 0.000001).length === 0} onClick={() => executeRebalance(rebalanceActions)}>
              EXECUTE REBALANCE
            </button>
          </aside>

          <div className="rebalance-table-wrap">
            <table>
              <thead>
                <tr><th>Ticker</th><th>Action</th><th>Suggested Units</th><th>Est. Amount</th></tr>
              </thead>
              <tbody>
                {rebalanceActions.filter(a => Math.abs(a.suggestedUnits) > 0.000001).map(action => (
                  <tr key={action.id}>
                    <td>{action.ticker}</td>
                    <td><span className={`badge badge-${action.type.toLowerCase()}`}>{action.type}</span></td>
                    <td className="mono">{action.suggestedUnits > 0 ? "+" : ""}{action.suggestedUnits.toFixed(6)}</td>
                    <td className="mono" style={{ color: action.type === 'BUY' ? 'var(--teal-accent)' : 'var(--coral-accent)' }}>
                      {action.type === 'BUY' ? '-' : '+'}{formatCurrency(Math.abs(action.diffDollars))}
                    </td>
                  </tr>
                ))}
                {rebalanceActions.filter(a => Math.abs(a.suggestedUnits) > 0.000001).length === 0 && (
                  <tr><td colSpan="4" style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '3rem' }}>Portfolio is balanced.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  );
};

export default PortfolioRebalancer;
