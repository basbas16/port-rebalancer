import { useState, useRef, useEffect } from "react";
import Papa from "papaparse";
import "./PortfolioRebalancer.css";
import { usePortfolioMath } from "./usePortfolioMath";
import {
  THEME_COLORS,
  CURRENCIES,
  INITIAL_HOLDINGS,
  STORAGE_KEY,
  DRAFT_KEY,
} from "./constants";
import {
  HeaderToolbar,
  MetricsGrid,
  StrategyManager,
  AssetsTable,
  RebalancePanel,
  DCAPanel,
  AllocationCharts,
} from "./components";

/**
 * Portfolio Rebalancer - Clean Architecture
 * Main entry point.
 */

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

  // --- Logic ---
  const { enrichedHoldings, rebalanceActions, dcaActions, summary } =
    usePortfolioMath(holdings, rebalanceMode, cashAmount, dcaAmount);

  // --- Persistence ---
  useEffect(() => {
    localStorage.setItem(
      DRAFT_KEY,
      JSON.stringify({ holdings, currency: activeCurrency }),
    );
  }, [holdings, activeCurrency]);

  // --- Handlers ---
  const updateHolding = (id, field, value) => {
    setHoldings((prev) =>
      prev.map((h) =>
        h.id === id
          ? {
              ...h,
              [field]: field === "ticker" ? value : parseFloat(value) || 0,
            }
          : h,
      ),
    );
  };

  const addHolding = () => {
    setHoldings((prev) => [
      ...prev,
      {
        id: Math.random().toString(36).substring(2, 9),
        ticker: "NEW",
        units: 0,
        price: 0,
        avgCost: 0,
        targetPct: 0,
      },
    ]);
  };

  const deleteHolding = (id) =>
    setHoldings((prev) => prev.filter((h) => h.id !== id));

  const executeRebalance = () => {
    setHoldings((prev) =>
      prev.map((h) => {
        const rec = rebalanceActions.find((r) => r.id === h.id);
        return rec
          ? {
              ...h,
              units: parseFloat((h.units + rec.suggestedUnits).toFixed(8)),
            }
          : h;
      }),
    );
    setCashAmount(0);
  };

  const executeDca = () => {
    setHoldings((prev) =>
      prev.map((h) => {
        const rec = dcaActions.find((r) => r.id === h.id);
        return rec
          ? {
              ...h,
              units: parseFloat((h.units + rec.suggestedUnits).toFixed(8)),
            }
          : h;
      }),
    );
    setDcaAmount(0);
  };

  const resetToDefaults = () => {
    if (confirm("Reset everything?")) {
      setHoldings(INITIAL_HOLDINGS);
      setActiveCurrency(CURRENCIES.USD);
      localStorage.removeItem(DRAFT_KEY);
    }
  };

  const saveCurrentPortfolio = () => {
    if (!portfolioName.trim()) return;
    const newP = {
      id: Date.now().toString(),
      name: portfolioName,
      createdAt: new Date().toISOString(),
      holdings,
      currency: activeCurrency,
    };
    const updated = [
      ...savedPortfolios.filter((p) => p.name !== portfolioName),
      newP,
    ];
    setSavedPortfolios(updated);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    setPortfolioName("");
  };

  const loadPortfolio = (p) => {
    if (confirm(`Load "${p.name}"?`)) {
      setHoldings(p.holdings);
      setActiveCurrency(p.currency);
      setShowPortfolioManager(false);
    }
  };

  const deletePortfolio = (id) => {
    if (confirm("Delete?")) {
      const updated = savedPortfolios.filter((p) => p.id !== id);
      setSavedPortfolios(updated);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    }
  };

  // --- Helpers ---
  const formatCurrency = (val) =>
    new Intl.NumberFormat(activeCurrency.locale, {
      style: "currency",
      currency: activeCurrency.code,
      minimumFractionDigits: activeCurrency.code === "JPY" ? 0 : 2,
      maximumFractionDigits: activeCurrency.code === "JPY" ? 0 : 2,
    }).format(val);
  const getDriftColor = (drift) => {
    const abs = Math.abs(drift);
    if (abs <= 2) return THEME_COLORS.teal;
    if (abs <= 5) return THEME_COLORS.amber;
    return THEME_COLORS.coral;
  };

  // --- Marshalling ---
  const chartData = {
    actual: {
      labels: enrichedHoldings.map((h) => h.ticker),
      datasets: [
        {
          data: enrichedHoldings.map((h) => h.currentWeight),
          backgroundColor: THEME_COLORS.chartPalette,
          borderColor: "rgba(255,255,255,0.05)",
          borderWidth: 2,
        },
      ],
    },
    target: {
      labels: enrichedHoldings.map((h) => h.ticker),
      datasets: [
        {
          data: enrichedHoldings.map((h) => h.targetPct),
          backgroundColor: THEME_COLORS.chartPalette,
          borderColor: "rgba(255,255,255,0.05)",
          borderWidth: 2,
        },
      ],
    },
  };
  const chartOptions = {
    cutout: "70%",
    maintainAspectRatio: false,
    plugins: {
      legend: { position: "right", labels: { color: "#8B949E", boxWidth: 10 } },
    },
  };

  // --- File I/O ---
  const handleExportHoldings = () => {
    const csv = Papa.unparse(
      enrichedHoldings.map((h) => ({
        Ticker: h.ticker,
        Units: h.units,
        Price: h.price,
        MarketValue: h.marketValue.toFixed(2),
        Pnl: h.pnl.toFixed(2),
        Weight: h.currentWeight.toFixed(2) + "%",
      })),
    );
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const link = document.body.appendChild(document.createElement("a"));
    link.href = url;
    link.download = "portfolio.csv";
    link.click();
    document.body.removeChild(link);
  };

  const handleCsvImport = (e) => {
    const file = e.target.files[0];
    if (file)
      Papa.parse(file, {
        header: true,
        complete: (res) => {
          const imported = res.data.map((r) => ({
            id: Math.random().toString(36).substr(2, 9),
            ticker: r.Ticker || "NEW",
            units: parseFloat(r.Units) || 0,
            price: parseFloat(r.Price) || 0,
            avgCost: 0,
            targetPct: 0,
          }));
          setHoldings((prev) => [...prev, ...imported]);
        },
      });
  };

  return (
    <div className="app-container">
      <HeaderToolbar
        onExportHoldings={handleExportHoldings}
        onExportPlan={() => {}}
        onImportClick={() => fileInputRef.current.click()}
        showPortfolioManager={showPortfolioManager}
        setShowPortfolioManager={setShowPortfolioManager}
        showCharts={showCharts}
        setShowCharts={setShowCharts}
        onReset={resetToDefaults}
        activeCurrency={activeCurrency}
        setActiveCurrency={setActiveCurrency}
      />
      <input
        type="file"
        accept=".csv"
        style={{ display: "none" }}
        ref={fileInputRef}
        onChange={handleCsvImport}
      />

      <main>
        {showPortfolioManager && (
          <StrategyManager
            portfolioName={portfolioName}
            setPortfolioName={setPortfolioName}
            onSave={saveCurrentPortfolio}
            savedPortfolios={savedPortfolios}
            onLoad={loadPortfolio}
            onDelete={deletePortfolio}
          />
        )}
        {!summary.isTargetValid && (
          <div className="warning-banner">
            <span>⚠️</span>
            <span>
              Allocation sum is {summary.totalTargetPct.toFixed(2)}%.
              Rebalancing disabled.
            </span>
          </div>
        )}
        <AllocationCharts
          show={showCharts}
          data={chartData}
          options={chartOptions}
        />
        <MetricsGrid
          summary={summary}
          formatCurrency={formatCurrency}
          getDriftColor={getDriftColor}
        />
        <AssetsTable
          holdings={enrichedHoldings}
          updateHolding={updateHolding}
          deleteHolding={deleteHolding}
          formatCurrency={formatCurrency}
          getDriftColor={getDriftColor}
          onAdd={addHolding}
        />

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: "2rem",
          }}
        >
          <RebalancePanel
            rebalanceMode={rebalanceMode}
            setRebalanceMode={setRebalanceMode}
            cashAmount={cashAmount}
            setCashAmount={setCashAmount}
            actions={rebalanceActions}
            onExecute={executeRebalance}
            formatCurrency={formatCurrency}
            activeCurrency={activeCurrency}
            isTargetValid={summary.isTargetValid}
          />
          <DCAPanel
            dcaAmount={dcaAmount}
            setDcaAmount={setDcaAmount}
            actions={dcaActions}
            onExecute={executeDca}
            formatCurrency={formatCurrency}
            activeCurrency={activeCurrency}
            isTargetValid={summary.isTargetValid}
          />
        </div>
      </main>
    </div>
  );
};

export default PortfolioRebalancer;
