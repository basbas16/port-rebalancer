# Portfolio Rebalancer — Build Tasks

> 32 tasks across 6 phases. Work through phases in order — data model before UI.

---

## Phase 1 · Project Setup

- [x] Scaffold React JSX artifact with default export
- [x] Import Google Fonts — IBM Plex Mono for numbers, sans for labels
- [x] Define CSS variables: navy bg, charcoal cards, teal accent, coral accent
- [x] Create 5 sample holdings as initial state (AAPL, MSFT, GOOGL, BTC, CASH)

---

## Phase 2 · Data Model & Calculations

- [x] Define holding schema: `id`, `ticker`, `units`, `price`, `avgCost`, `targetPct`
- [x] `useMemo`: derive `marketValue = units × price` per holding
- [x] `useMemo`: derive `costBasis = units × avgCost` per holding
- [x] `useMemo`: derive P&L $ and P&L % per holding
- [x] `useMemo`: derive `totalPortfolioValue`, `totalCostBasis`, `totalPnL`
- [x] `useMemo`: derive `currentWeight % = marketValue ÷ totalPortfolioValue`
- [x] `useMemo`: derive `drift = currentWeight % − targetPct`
- [x] Validate: warn if sum of `targetPct` ≠ 100%

---

## Phase 3 · Holdings Table

- [x] Render table with columns: Ticker, Units, Price, Avg Cost, Market Value, Cost Basis, P&L $, P&L %, Current %, Target %, Drift, Action
- [x] Make Units, Price, Avg Cost, Target % cells inline-editable (input on click)
- [x] Color-code Drift: green ≤ ±2%, amber ±2–5%, red > ±5%
- [x] Color-code P&L: green positive, coral/red negative
- [x] Draw inline allocation bar inside Target % cell (thin div bar)
- [x] Show BUY / SELL / HOLD badge in Action column
- [x] Add row button appends blank holding
- [x] Delete icon per row removes holding from state

---

## Phase 4 · Summary Metric Bar

- [x] Metric card: Total portfolio value (formatted currency)
- [x] Metric card: Total cost basis
- [x] Metric card: Total unrealized P&L ($ and %)
- [x] Metric card: Largest drift — ticker + drift value
- [x] Show target sum warning badge if total ≠ 100%

---

## Phase 5 · Rebalance Panel

- [x] Toggle between "cash injection" and "sell to rebalance" modes
- [x] Cash injection input field (shown in injection mode)
- [x] Calculate suggested BUY/SELL units per holding to hit target %
- [x] Render rebalance action table: Ticker | Action | Suggested Units | Est. Cost
- [x] Show running total: cash needed or cash freed
- [x] Execute all button — apply suggested units to holdings state

---

## Phase 6 · Polish & QA

- [x] All numbers through `toFixed` / `toLocaleString` — no float artifacts
- [x] Recalculate everything on every input change (no stale state)
- [x] Ensure dark navy theme is consistent across table, cards, panel
- [x] Test edge case: single holding, target = 100%
- [x] Test edge case: units = 0 (new holding, price entered)

---
## Phase 7 · Currency Unit Selector

- [x] Define currency config list: { symbol, code, locale } for USD ($), THB (฿), JPY (¥), EUR (€) — extensible array
- [x] Add useState for activeCurrency (default USD)
- [x] Render currency selector in top toolbar — pill buttons or dropdown showing symbol + code
- [x] Create formatCurrency(value, currency) helper using Intl.NumberFormat with correct locale and symbol
- [x] Apply formatCurrency to all monetary display values: market value, cost basis, P&L, metric cards, rebalance est. cost
- [x] Test JPY edge case — no decimal places (¥ uses integer amounts by convention)
 
---
## Tag Legend

| Tag | Meaning |
|-----|---------|
| `logic` | Calculations and state derivations |
| `ui` | Rendering and visual components |
| `ux` | Interactions and user flows |
| `data` | Schema and initial state setup |

---

## Build Order Recommendation

1. **Phase 2 first** — get all `useMemo` derivations correct before touching UI
2. **Phase 3 table** — display what's already computed, add inline editing
3. **Phase 4 summary bar** — aggregates already available from Phase 2
4. **Phase 5 rebalance logic (r3)** — trickiest piece, tackle before wiring up UI
5. **Phase 5 UI** — wire toggle, table, execute button around the logic
6. **Phase 6 QA** — float formatting, edge cases, theme consistency
