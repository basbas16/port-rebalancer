import { useMemo } from 'react';

/**
 * Custom hook for portfolio rebalancing math.
 * Separates business logic from UI rendering.
 */
export const usePortfolioMath = (holdings, rebalanceMode, cashAmount) => {
  return useMemo(() => {
    // 1. Base Calculations (MV, Cost, P&L)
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

    // 2. Relative Metrics & Drift
    let largestDrift = { ticker: "None", value: 0 };
    const enrichedHoldings = baseCalculations.map((h) => {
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

    // 3. Rebalance Logic
    const newTotalValue = rebalanceMode === "injection" 
      ? totalPortfolioValue + (parseFloat(cashAmount) || 0)
      : totalPortfolioValue;

    const rebalanceActions = enrichedHoldings.map(h => {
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
      enrichedHoldings,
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
};
