import React from "react";
import MetricCard from "./MetricCard";
import { THEME_COLORS } from "../constants";

const MetricsGrid = ({ summary, formatCurrency, getDriftColor }) => (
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
);

export default MetricsGrid;
