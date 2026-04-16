import React, { useState } from "react";
import "./PortfolioRebalancer.css";
import { usePortfolioMath } from "./usePortfolioMath";

/**
 * Portfolio Rebalancer
 * Refactored Architecture for Readability & Maintenance
 */

// --- Constants & Config ---
const THEME_COLORS = {
  teal: "#00E5CC",
  coral: "#FF6B6B",
  amber: "#FFB86C",
};

const CURRENCIES = {
  USD: { code: 'USD', symbol: '$', locale: 'en-US' },
  THB: { code: 'THB', symbol: '฿', locale: 'th-TH' },
  JPY: { code: 'JPY', symbol: '¥', locale: 'ja-JP' },
  EUR: { code: 'EUR', symbol: '€', locale: 'de-DE' },
};

const INITIAL_HOLDINGS = [
  { id: "1", ticker: "AAPL", units: 50, price: 175.0, avgCost: 150.0, targetPct: 25 },
  { id: "2", ticker: "MSFT", units: 30, price: 420.0, avgCost: 380.0, targetPct: 25 },
  { id: "3", ticker: "GOOGL", units: 20, price: 150.0, avgCost: 140.0, targetPct: 20 },
  { id: "4", ticker: "BTC", units: 0.5, price: 65000.0, avgCost: 45000.0, targetPct: 20 },
  { id: "5", ticker: "CASH", units: 10000, price: 1.0, avgCost: 1.0, targetPct: 10 },
];

// --- Sub-components ---

const MetricCard = ({ label, value, subValue, subColor }) => (
  <div className="metric-card">
    <span className="metric-label">{label}</span>
    <div className="metric-value mono">{value}</div>
    {subValue && <div className="metric-sub mono" style={{ color: subColor }}>{subValue}</div>}
  </div>
);

const Badge = ({ type, text }) => (
  <span className={`badge badge-${type.toLowerCase()}`}>{text || type}</span>
);

const PortfolioRebalancer = () => {
  // --- State ---
  const [holdings, setHoldings] = useState(INITIAL_HOLDINGS);
  const [rebalanceMode, setRebalanceMode] = useState("injection");
  const [cashAmount, setCashAmount] = useState(0);
  const [activeCurrency, setActiveCurrency] = useState(CURRENCIES.USD);

  // --- Logic (Custom Hook) ---
  const { enrichedHoldings, rebalanceActions, summary } = usePortfolioMath(holdings, rebalanceMode, cashAmount);

  // --- Handlers ---
  const updateHolding = (id, field, value) => {
    setHoldings(prev => prev.map(h => {
      if (h.id === id) {
        const val = field === "ticker" ? value : parseFloat(value) || 0;
        return { ...h, [field]: val };
      }
      return h;
    }));
  };

  const addHolding = () => {
    const newId = Math.random().toString(36).substring(2, 9);
    setHoldings(prev => [...prev, { id: newId, ticker: "NEW", units: 0, price: 0, avgCost: 0, targetPct: 0 }]);
  };

  const deleteHolding = id => setHoldings(prev => prev.filter(h => h.id !== id));

  const executeRebalance = () => {
    setHoldings(prev => prev.map(h => {
      const rec = rebalanceActions.find(r => r.id === h.id);
      return rec ? { ...h, units: parseFloat((h.units + rec.suggestedUnits).toFixed(8)) } : h;
    }));
    setCashAmount(0);
  };

  // --- Helpers ---
  const formatCurrency = val => new Intl.NumberFormat(activeCurrency.locale, {
    style: 'currency', currency: activeCurrency.code,
    minimumFractionDigits: activeCurrency.code === 'JPY' ? 0 : 2,
    maximumFractionDigits: activeCurrency.code === 'JPY' ? 0 : 2,
  }).format(val);

  const getDriftColor = drift => {
    const abs = Math.abs(drift);
    if (abs <= 2) return THEME_COLORS.teal;
    if (abs <= 5) return THEME_COLORS.amber;
    return THEME_COLORS.coral;
  };

  return (
    <div className="app-container">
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
            <span>Target allocation sum is {summary.totalTargetPct.toFixed(2)}%. Must be 100% to rebalance.</span>
          </div>
        )}

        {/* 1. Summary Metrics */}
        <section className="summary-bar">
          <MetricCard label="Total Portfolio Value" value={formatCurrency(summary.totalPortfolioValue)} />
          <MetricCard label="Total Cost Basis" value={formatCurrency(summary.totalCostBasis)} />
          <MetricCard 
            label="Unrealized P&L" 
            value={`${summary.totalPnL >= 0 ? "+" : ""}${formatCurrency(Math.abs(summary.totalPnL))}`}
            subValue={`${summary.totalPnLPct.toFixed(2)}%`}
            subColor={summary.totalPnL >= 0 ? THEME_COLORS.teal : THEME_COLORS.coral}
          />
          <MetricCard 
            label="Largest Drift" 
            value={summary.largestDrift.ticker}
            subValue={`${summary.largestDrift.value > 0 ? "+" : ""}${summary.largestDrift.value.toFixed(2)}%`}
            subColor={getDriftColor(summary.largestDrift.value)}
          />
        </section>

        {/* 2. Holdings Table */}
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Ticker</th><th>Units</th><th>Price</th><th>Avg Cost</th><th>MV</th><th>Basis</th><th>P&L</th><th>%</th><th>Wt %</th><th className="target-cell">Target %</th><th>Drift</th><th>Action</th><th></th>
              </tr>
            </thead>
            <tbody>
              {enrichedHoldings.map(h => (
                <tr key={h.id}>
                  <td className="editable-cell"><input type="text" value={h.ticker} onChange={e => updateHolding(h.id, "ticker", e.target.value)} /></td>
                  <td className="editable-cell mono"><input type="number" step="any" value={h.units} onChange={e => updateHolding(h.id, "units", e.target.value)} /></td>
                  <td className="editable-cell mono"><input type="number" step="any" value={h.price} onChange={e => updateHolding(h.id, "price", e.target.value)} /></td>
                  <td className="editable-cell mono"><input type="number" step="any" value={h.avgCost} onChange={e => updateHolding(h.id, "avgCost", e.target.value)} /></td>
                  <td className="mono">{formatCurrency(h.marketValue)}</td>
                  <td className="mono">{formatCurrency(h.costBasis)}</td>
                  <td className="mono" style={{ color: h.pnl >= 0 ? THEME_COLORS.teal : THEME_COLORS.coral }}>
                    {h.pnl >= 0 ? "+" : ""}{formatCurrency(Math.abs(h.pnl))}
                  </td>
                  <td className="mono">{h.pnlPct.toFixed(2)}%</td>
                  <td className="mono">{h.currentWeight.toFixed(2)}%</td>
                  <td className="editable-cell target-cell mono">
                    <input type="number" step="any" value={h.targetPct} onChange={e => updateHolding(h.id, "targetPct", e.target.value)} />
                    <div className="allocation-bar-bg"><div className="allocation-bar-fill" style={{ width: `${Math.min(h.targetPct, 100)}%` }}></div></div>
                  </td>
                  <td className="mono" style={{ color: getDriftColor(h.drift) }}>{h.drift > 0 ? "+" : ""}{h.drift.toFixed(2)}%</td>
                  <td><Badge type={h.action} /></td>
                  <td><button className="btn-delete" onClick={() => deleteHolding(h.id)}>✕</button></td>
                </tr>
              ))}
            </tbody>
          </table>
          <button className="btn-add" onClick={addHolding}>+ Add New Holding</button>
        </div>

        {/* 3. Rebalance Section */}
        <section className="rebalance-section">
          <aside className="rebalance-controls">
            <div>
              <span className="metric-label">Mode</span>
              <div className="toggle-group">
                <button className={`toggle-btn ${rebalanceMode === 'injection' ? 'active' : ''}`} onClick={() => setRebalanceMode('injection')}>INJECTION</button>
                <button className={`toggle-btn ${rebalanceMode === 'sell' ? 'active' : ''}`} onClick={() => setRebalanceMode('sell')}>SELL-ALL</button>
              </div>
            </div>

            {rebalanceMode === 'injection' && (
              <div className="cash-input-wrap">
                <label>Add Cash ({activeCurrency.symbol})</label>
                <input type="number" step="any" className="cash-input-field mono" value={cashAmount} onChange={e => setCashAmount(e.target.value)} />
              </div>
            )}

            <div className="flow-summary">
              <div className="flow-row"><span>Buys:</span><span className="mono" style={{ color: THEME_COLORS.teal }}>{formatCurrency(summary.totalBuy)}</span></div>
              <div className="flow-row"><span>Sells:</span><span className="mono" style={{ color: THEME_COLORS.coral }}>{formatCurrency(summary.totalSell)}</span></div>
              <div className="flow-row" style={{ fontWeight: 600, marginTop: '0.5rem', borderTop: '1px solid var(--border)', paddingTop: '0.5rem' }}>
                <span>Net:</span>
                <span className="mono">{formatCurrency(Math.abs(summary.totalBuy - summary.totalSell))}</span>
              </div>
            </div>

            <button 
              className="execute-btn" 
              disabled={!summary.isTargetValid || rebalanceActions.filter(a => Math.abs(a.suggestedUnits) > 0.000001).length === 0} 
              onClick={executeRebalance}
            >
              EXECUTE
            </button>
          </aside>

          <div className="rebalance-table-wrap">
            <table>
              <thead>
                <tr><th>Ticker</th><th>Action</th><th>Units</th><th>Est. Amount</th></tr>
              </thead>
              <tbody>
                {rebalanceActions.filter(a => Math.abs(a.suggestedUnits) > 0.000001).map(action => (
                  <tr key={action.id}>
                    <td>{action.ticker}</td>
                    <td><Badge type={action.type} /></td>
                    <td className="mono">{action.suggestedUnits > 0 ? "+" : ""}{action.suggestedUnits.toFixed(6)}</td>
                    <td className="mono" style={{ color: action.type === 'BUY' ? THEME_COLORS.teal : THEME_COLORS.coral }}>
                      {action.type === 'BUY' ? '-' : '+'}{formatCurrency(Math.abs(action.diffDollars))}
                    </td>
                  </tr>
                ))}
                {rebalanceActions.filter(a => Math.abs(a.suggestedUnits) > 0.000001).length === 0 && (
                  <tr><td colSpan="4" style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '3rem' }}>Balanced.</td></tr>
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
