import React, { useState, useRef, useEffect } from "react";
import Papa from "papaparse";
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import { Doughnut } from 'react-chartjs-2';
import "./PortfolioRebalancer.css";
import { usePortfolioMath } from "./usePortfolioMath";

// Register Chart.js components
ChartJS.register(ArcElement, Tooltip, Legend);

/**
 * Portfolio Rebalancer
 * Phase 13: Final Polish & QA
 */

// --- Constants & Config ---
const THEME_COLORS = {
  teal: "#00E5CC",
  coral: "#FF6B6B",
  amber: "#FFB86C",
  chartPalette: [
    "#00E5CC", "#FF6B6B", "#FFB86C", "#6B8EFF", "#D46BFF", 
    "#FF6BD4", "#6BFF8E", "#FFD46B", "#6BE2FF", "#B86BFF"
  ]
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

const STORAGE_KEY = "zenyatta_portfolios";
const DRAFT_KEY = "zenyatta_draft";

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
  const [holdings, setHoldings] = useState(() => {
    const draft = localStorage.getItem(DRAFT_KEY);
    return draft ? JSON.parse(draft).holdings : INITIAL_HOLDINGS;
  });
  
  const [activeCurrency, setActiveCurrency] = useState(() => {
    const draft = localStorage.getItem(DRAFT_KEY);
    return draft ? JSON.parse(draft).currency : CURRENCIES.USD;
  });

  const [savedPortfolios, setSavedPortfolios] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  });

  const [portfolioName, setPortfolioName] = useState("");
  const [rebalanceMode, setRebalanceMode] = useState("injection");
  const [cashAmount, setCashAmount] = useState(0);
  const [dcaAmount, setDcaAmount] = useState(0);
  const [showCharts, setShowCharts] = useState(false);
  const [showPortfolioManager, setShowPortfolioManager] = useState(false);
  
  const fileInputRef = useRef(null);

  // --- Logic (Custom Hook) ---
  const { enrichedHoldings, rebalanceActions, dcaActions, summary } = usePortfolioMath(holdings, rebalanceMode, cashAmount, dcaAmount);

  // --- Effects ---
  useEffect(() => {
    localStorage.setItem(DRAFT_KEY, JSON.stringify({ holdings, currency: activeCurrency }));
  }, [holdings, activeCurrency]);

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

  const executeDca = () => {
    setHoldings(prev => prev.map(h => {
      const rec = dcaActions.find(r => r.id === h.id);
      return rec ? { ...h, units: parseFloat((h.units + rec.suggestedUnits).toFixed(8)) } : h;
    }));
    setDcaAmount(0);
  };

  const resetToDefaults = () => {
    if (confirm("Reset everything to sample data? All unsaved work will be lost.")) {
      setHoldings(INITIAL_HOLDINGS);
      setActiveCurrency(CURRENCIES.USD);
      localStorage.removeItem(DRAFT_KEY);
    }
  };

  const saveCurrentPortfolio = () => {
    if (!portfolioName.trim()) return;
    const newPortfolio = { id: Date.now().toString(), name: portfolioName, createdAt: new Date().toISOString(), holdings, currency: activeCurrency };
    const updated = [...savedPortfolios.filter(p => p.name !== portfolioName), newPortfolio];
    setSavedPortfolios(updated);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    setPortfolioName("");
  };

  const loadPortfolio = (portfolio) => {
    if (confirm(`Load "${portfolio.name}"? Unsaved changes will be lost.`)) {
      setHoldings(portfolio.holdings);
      setActiveCurrency(portfolio.currency);
      setShowPortfolioManager(false);
    }
  };

  const deletePortfolio = (id) => {
    if (confirm("Delete this portfolio?")) {
      const updated = savedPortfolios.filter(p => p.id !== id);
      setSavedPortfolios(updated);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    }
  };

  // --- Export/Import Logic ---
  const downloadCsv = (data, filename) => {
    const csv = Papa.unparse(data);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const exportHoldings = () => {
    const data = enrichedHoldings.map(h => ({
      Ticker: h.ticker, Units: h.units, Price: h.price, AvgCost: h.avgCost,
      MarketValue: h.marketValue.toFixed(2), CostBasis: h.costBasis.toFixed(2),
      Pnl: h.pnl.toFixed(2), PnlPct: h.pnlPct.toFixed(2) + "%",
      Weight: h.currentWeight.toFixed(2) + "%", Target: h.targetPct.toFixed(2) + "%", Drift: h.drift.toFixed(2) + "%"
    }));
    downloadCsv(data, `portfolio_holdings_${new Date().toISOString().split('T')[0]}.csv`);
  };

  const exportPlan = () => {
    const data = rebalanceActions.filter(a => Math.abs(a.suggestedUnits) > 0.000001).map(a => ({
      Ticker: a.ticker, Action: a.type, Units: a.suggestedUnits.toFixed(6), Amount: a.diffDollars.toFixed(2)
    }));
    downloadCsv(data, `rebalance_plan_${new Date().toISOString().split('T')[0]}.csv`);
  };

  const handleCsvImport = (event) => {
    const file = event.target.files[0];
    if (!file) return;
    Papa.parse(file, {
      header: true, skipEmptyLines: true,
      complete: (results) => {
        const imported = results.data.map((row) => {
          const ticker = row.ticker || row.Ticker || row.symbol || row.Symbol || 'NEW';
          const units = parseFloat(row.units || row.Units || row.quantity || row.Qty || 0);
          const price = parseFloat(row.price || row.Price || row.currentPrice || 0);
          const avgCost = parseFloat(row.avgCost || row.AvgCost || row.costBasis || row.avgPrice || 0);
          const targetPct = parseFloat(row.targetPct || row.TargetPct || row.target || row.allocation || 0);
          return { id: Math.random().toString(36).substring(2, 9), ticker, units, price, avgCost, targetPct };
        }).filter(h => h.ticker !== 'NEW' || h.units !== 0);
        if (imported.length > 0) setHoldings(prev => [...prev, ...imported]);
        event.target.value = null;
      }
    });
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

  const getChartData = (isTarget) => {
    const data = enrichedHoldings.map(h => isTarget ? h.targetPct : h.currentWeight);
    const labels = enrichedHoldings.map(h => h.ticker);
    const bgColors = enrichedHoldings.map((h, i) => THEME_COLORS.chartPalette[i % THEME_COLORS.chartPalette.length]);
    const borderColors = enrichedHoldings.map(h => Math.abs(h.drift) > 5 ? THEME_COLORS.coral : 'rgba(255,255,255,0.05)');
    return { labels, datasets: [{ data, backgroundColor: bgColors, borderColor: borderColors, borderWidth: 2, hoverOffset: 10 }] };
  };

  return (
    <div className="app-container">
      <header className="header-toolbar">
        <h1>Portfolio Rebalancer</h1>
        
        <div className="toolbar-group">
          <div className="currency-selector">
            <button className="currency-btn" onClick={exportHoldings} title="Export current holdings">Export</button>
            <button className="currency-btn" onClick={exportPlan} title="Export rebalance plan" style={{ borderLeft: '1px solid var(--border)' }}>Plan</button>
            <button className="currency-btn" onClick={() => fileInputRef.current.click()} title="Import holdings from CSV" style={{ borderLeft: '1px solid var(--border)' }}>Import</button>
            <input type="file" accept=".csv" style={{ display: 'none' }} ref={fileInputRef} onChange={handleCsvImport} />
          </div>

          <div className="currency-selector">
            <button className={`currency-btn ${showPortfolioManager ? 'active' : ''}`} onClick={() => setShowPortfolioManager(!showPortfolioManager)}>Portfolios</button>
            <button className={`currency-btn ${showCharts ? 'active' : ''}`} onClick={() => setShowCharts(!showCharts)} style={{ borderLeft: '1px solid var(--border)' }}>Charts</button>
            <button className="currency-btn" onClick={resetToDefaults} style={{ borderLeft: '1px solid var(--border)' }} title="Reset to sample data">Reset</button>
          </div>
          
          <div className="currency-selector">
            {Object.values(CURRENCIES).map((curr, i) => (
              <button 
                key={curr.code} 
                className={`currency-btn ${activeCurrency.code === curr.code ? 'active' : ''}`} 
                onClick={() => setActiveCurrency(curr)}
                style={i > 0 ? { borderLeft: '1px solid var(--border)' } : {}}
              >
                {curr.code}
              </button>
            ))}
          </div>
        </div>
      </header>

      <main>
        {showPortfolioManager && (
          <section className="metric-card" style={{ marginBottom: '2rem' }}>
            <span className="metric-label">Portfolio Manager</span>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: '2rem', marginTop: '1rem' }}>
              <div>
                <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem' }}>
                  <input type="text" className="cash-input-field mono" placeholder="New Portfolio Name..." value={portfolioName} onChange={(e) => setPortfolioName(e.target.value)} />
                  <button className="execute-btn" style={{ width: 'auto', padding: '0 2rem' }} onClick={saveCurrentPortfolio}>Save Strategy</button>
                </div>
                <div className="table-container" style={{ margin: 0, maxHeight: '240px' }}>
                  <table>
                    <thead><tr><th>Strategy Name</th><th>Assets</th><th>Currency</th><th>Modified</th><th></th></tr></thead>
                    <tbody>
                      {savedPortfolios.map(p => (
                        <tr key={p.id}>
                          <td><button className="currency-btn" style={{ textAlign: 'left', width: '100%', fontSize: '0.85rem' }} onClick={() => loadPortfolio(p)}>{p.name}</button></td>
                          <td className="mono">{p.holdings.length}</td>
                          <td className="mono">{p.currency.code}</td>
                          <td className="mono" style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{new Date(p.createdAt).toLocaleDateString()}</td>
                          <td style={{ textAlign: 'right' }}><button className="btn-delete" onClick={() => deletePortfolio(p.id)}>✕</button></td>
                        </tr>
                      ))}
                      {savedPortfolios.length === 0 && (
                        <tr><td colSpan="5" style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>No saved strategies yet.</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
              <div style={{ background: 'rgba(255,255,255,0.02)', padding: '1.25rem', borderRadius: '4px', fontSize: '0.8rem', color: 'var(--text-muted)', lineHeight: '1.6' }}>
                <p style={{ marginTop: 0 }}><strong>Local Storage Persistence:</strong> Strategies are stored locally in your browser.</p>
                <p><strong>Auto-Save:</strong> Your active session is automatically cached as a draft.</p>
                <p><strong>Safe Loading:</strong> Loading a strategy will replace your current active draft.</p>
              </div>
            </div>
          </section>
        )}

        {!summary.isTargetValid && (
          <div className="warning-banner">
            <span>⚠️</span>
            <span>Allocation sum is {summary.totalTargetPct.toFixed(2)}%. Rebalancing and DCA are disabled until total equals 100%.</span>
          </div>
        )}

        {showCharts && (
          <section className="summary-bar" style={{ height: '320px', marginBottom: '2.5rem' }}>
            <div className="metric-card" style={{ gridColumn: 'span 2', display: 'flex', flexDirection: 'column' }}>
              <span className="metric-label">Actual Allocation</span>
              <div style={{ flex: 1, position: 'relative' }}><Doughnut data={getChartData(false)} options={{ cutout: '70%', maintainAspectRatio: false, plugins: { legend: { position: 'right', labels: { color: '#8B949E', boxWidth: 10 } } } }} /></div>
            </div>
            <div className="metric-card" style={{ gridColumn: 'span 2', display: 'flex', flexDirection: 'column' }}>
              <span className="metric-label">Target Allocation</span>
              <div style={{ flex: 1, position: 'relative' }}><Doughnut data={getChartData(true)} options={{ cutout: '70%', maintainAspectRatio: false, plugins: { legend: { position: 'right', labels: { color: '#8B949E', boxWidth: 10 } } } }} /></div>
            </div>
          </section>
        )}

        <section className="summary-bar">
          <MetricCard label="Net Worth" value={formatCurrency(summary.totalPortfolioValue)} />
          <MetricCard label="Cost Basis" value={formatCurrency(summary.totalCostBasis)} />
          <MetricCard 
            label="Profit / Loss" 
            value={`${summary.totalPnL >= 0 ? "+" : ""}${formatCurrency(Math.abs(summary.totalPnL))}`}
            subValue={`${summary.totalPnLPct.toFixed(2)}%`}
            subColor={summary.totalPnL >= 0 ? THEME_COLORS.teal : THEME_COLORS.coral}
          />
          <MetricCard 
            label="Max Drift" 
            value={summary.largestDrift.ticker}
            subValue={`${summary.largestDrift.value > 0 ? "+" : ""}${summary.largestDrift.value.toFixed(2)}%`}
            subColor={getDriftColor(summary.largestDrift.value)}
          />
        </section>

        <div className="table-container">
          <table>
            <thead><tr><th>Ticker</th><th>Units</th><th>Price</th><th>Avg Cost</th><th>Value</th><th>Basis</th><th>P&L</th><th>%</th><th>Wt %</th><th className="target-cell">Target %</th><th>Drift</th><th>Action</th><th></th></tr></thead>
            <tbody>
              {enrichedHoldings.map(h => (
                <tr key={h.id}>
                  <td className="editable-cell"><input type="text" value={h.ticker} onChange={e => updateHolding(h.id, "ticker", e.target.value)} /></td>
                  <td className="editable-cell mono"><input type="number" step="any" value={h.units} onChange={e => updateHolding(h.id, "units", e.target.value)} /></td>
                  <td className="editable-cell mono"><input type="number" step="any" value={h.price} onChange={e => updateHolding(h.id, "price", e.target.value)} /></td>
                  <td className="editable-cell mono"><input type="number" step="any" value={h.avgCost} onChange={e => updateHolding(h.id, "avgCost", e.target.value)} /></td>
                  <td className="mono">{formatCurrency(h.marketValue)}</td>
                  <td className="mono">{formatCurrency(h.costBasis)}</td>
                  <td className="mono" style={{ color: h.pnl >= 0 ? THEME_COLORS.teal : THEME_COLORS.coral }}>{h.pnl >= 0 ? "+" : ""}{formatCurrency(Math.abs(h.pnl))}</td>
                  <td className="mono" style={{ color: h.pnl >= 0 ? THEME_COLORS.teal : THEME_COLORS.coral }}>{h.pnlPct.toFixed(2)}%</td>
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
          <button className="btn-add" onClick={addHolding}>+ ADD ASSET</button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
          <section className="rebalance-section">
            <div className="metric-card" style={{ padding: '1.5rem' }}>
              <span className="metric-label" style={{ marginBottom: '1.25rem' }}>Rebalance Planner</span>
              <div style={{ display: 'flex', gap: '1.5rem', marginBottom: '1.5rem' }}>
                <div style={{ flex: 1 }}>
                  <span className="metric-label">Mode</span>
                  <div className="toggle-group">
                    <button className={`toggle-btn ${rebalanceMode === 'injection' ? 'active' : ''}`} onClick={() => setRebalanceMode('injection')}>INJECTION</button>
                    <button className={`toggle-btn ${rebalanceMode === 'sell' ? 'active' : ''}`} onClick={() => setRebalanceMode('sell')}>SELL-ALL</button>
                  </div>
                </div>
                {rebalanceMode === 'injection' && (
                  <div style={{ flex: 1 }}>
                    <label className="metric-label">Cash ({activeCurrency.symbol})</label>
                    <input type="number" step="any" className="cash-input-field mono" value={cashAmount} onChange={e => setCashAmount(e.target.value)} />
                  </div>
                )}
              </div>
              <div className="rebalance-table-wrap" style={{ marginBottom: '1.5rem' }}>
                <table style={{ background: 'transparent' }}>
                  <thead><tr><th>Ticker</th><th>Action</th><th>Units</th><th>Amount</th></tr></thead>
                  <tbody>
                    {rebalanceActions.filter(a => Math.abs(a.suggestedUnits) > 0.000001).map(action => (
                      <tr key={action.id}>
                        <td>{action.ticker}</td>
                        <td><Badge type={action.type} /></td>
                        <td className="mono">{action.suggestedUnits > 0 ? "+" : ""}{action.suggestedUnits.toFixed(6)}</td>
                        <td className="mono" style={{ color: action.type === 'BUY' ? THEME_COLORS.teal : THEME_COLORS.coral }}>{formatCurrency(Math.abs(action.diffDollars))}</td>
                      </tr>
                    ))}
                    {rebalanceActions.filter(a => Math.abs(a.suggestedUnits) > 0.000001).length === 0 && (
                      <tr><td colSpan="4" style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '3rem' }}>Portfolio is balanced.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
              <button className="execute-btn" disabled={!summary.isTargetValid || rebalanceActions.filter(a => Math.abs(a.suggestedUnits) > 0.000001).length === 0} onClick={executeRebalance}>EXECUTE PLAN</button>
            </div>
          </section>

          <section className="rebalance-section">
            <div className="metric-card" style={{ padding: '1.5rem' }}>
              <span className="metric-label" style={{ marginBottom: '1.25rem' }}>DCA Planner</span>
              <div style={{ marginBottom: '1.5rem' }}>
                <label className="metric-label">Monthly Investment ({activeCurrency.symbol})</label>
                <input type="number" step="any" className="cash-input-field mono" value={dcaAmount} onChange={e => setDcaAmount(e.target.value)} placeholder="0.00" />
              </div>
              <div className="rebalance-table-wrap" style={{ marginBottom: '1.5rem' }}>
                <table style={{ background: 'transparent' }}>
                  <thead><tr><th>Ticker</th><th>Allocation</th><th>Units</th><th>Proj. Wt</th></tr></thead>
                  <tbody>
                    {dcaActions.filter(a => a.suggestedBuy > 0).map(action => (
                      <tr key={action.id}>
                        <td>{action.ticker}</td>
                        <td className="mono" style={{ color: THEME_COLORS.teal }}>{formatCurrency(action.suggestedBuy)}</td>
                        <td className="mono">+{action.suggestedUnits.toFixed(6)}</td>
                        <td className="mono">{action.projectedWeight.toFixed(2)}%<div className="allocation-bar-bg" style={{ width: '40px', display: 'inline-block', marginLeft: '8px', verticalAlign: 'middle' }}><div className="allocation-bar-fill" style={{ width: `${Math.min(action.projectedWeight, 100)}%` }}></div></div></td>
                      </tr>
                    ))}
                    {dcaActions.filter(a => a.suggestedBuy > 0).length === 0 && (
                      <tr><td colSpan="4" style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '3rem' }}>Enter recurring amount.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
              <button className="execute-btn" disabled={!summary.isTargetValid || dcaAmount <= 0} onClick={executeDca} style={{ background: 'transparent', border: `1px solid ${THEME_COLORS.teal}`, color: THEME_COLORS.teal }}>APPLY RECURRING</button>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
};

export default PortfolioRebalancer;
