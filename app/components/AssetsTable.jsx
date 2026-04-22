import React from "react";
import Badge from "./Badge";
import { THEME_COLORS } from "../constants";

const AssetsTable = ({
  holdings,
  updateHolding,
  deleteHolding,
  formatCurrency,
  getDriftColor,
  onAdd,
}) => (
  <>
    <div className="table-container">
      <table>
        <thead>
          <tr>
            <th>Ticker</th>
            <th>Units</th>
            <th>Price</th>
            <th>Avg Cost</th>
            <th>Value</th>
            <th>Basis</th>
            <th>P&L</th>
            <th>%</th>
            <th>Wt %</th>
            <th className="target-cell">Target %</th>
            <th>Drift</th>
            <th>Action</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {holdings.map((h) => (
            <tr key={h.id}>
              <td className="editable-cell">
                <input
                  type="text"
                  value={h.ticker}
                  onChange={(e) =>
                    updateHolding(h.id, "ticker", e.target.value)
                  }
                />
              </td>
              <td className="editable-cell mono">
                <input
                  type="number"
                  step="any"
                  value={h.units}
                  min={0}
                  onChange={(e) => updateHolding(h.id, "units", e.target.value)}
                />
              </td>
              <td className="editable-cell mono">
                <input
                  type="number"
                  step="any"
                  value={h.price}
                  min={0}
                  onChange={(e) => updateHolding(h.id, "price", e.target.value)}
                />
              </td>
              <td className="editable-cell mono">
                <input
                  type="number"
                  step="any"
                  value={h.avgCost}
                  min={0}
                  onChange={(e) =>
                    updateHolding(h.id, "avgCost", e.target.value)
                  }
                />
              </td>
              <td className="mono">{formatCurrency(h.marketValue)}</td>
              <td className="mono">{formatCurrency(h.costBasis)}</td>
              <td
                className="mono"
                style={{
                  color: h.pnl >= 0 ? THEME_COLORS.teal : THEME_COLORS.coral,
                }}
              >
                {h.pnl >= 0 ? "+" : ""}
                {formatCurrency(Math.abs(h.pnl))}
              </td>
              <td
                className="mono"
                style={{
                  color: h.pnl >= 0 ? THEME_COLORS.teal : THEME_COLORS.coral,
                }}
              >
                {h.pnlPct.toFixed(2)}%
              </td>
              <td className="mono">{h.currentWeight.toFixed(2)}%</td>
              <td className="editable-cell target-cell mono">
                <input
                  type="number"
                  step="any"
                  value={h.targetPct}
                  onChange={(e) =>
                    updateHolding(h.id, "targetPct", e.target.value)
                  }
                />
                <div className="allocation-bar-bg">
                  <div
                    className="allocation-bar-fill"
                    style={{ width: `${Math.min(h.targetPct, 100)}%` }}
                  ></div>
                </div>
              </td>
              <td className="mono" style={{ color: getDriftColor(h.drift) }}>
                {h.drift > 0 ? "+" : ""}
                {h.drift.toFixed(2)}%
              </td>
              <td>
                <Badge type={h.action} />
              </td>
              <td>
                <button
                  className="btn-delete"
                  onClick={() => deleteHolding(h.id)}
                >
                  ✕
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
    <button className="btn-add" onClick={onAdd}>
      + ADD ASSET
    </button>
  </>
);

export default AssetsTable;
