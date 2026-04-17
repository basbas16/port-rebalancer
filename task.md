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

## Phase 8 · CSV / Excel Import
 
- [x] Add an "Import" button in the toolbar that opens a file picker (accept `.csv`)
- [x] Parse CSV using `Papa.parse` — map columns: ticker, units, price, avgCost, targetPct
- [ ] Parse XLSX using `SheetJS` (`xlsx` library) — convert first sheet to JSON rows
- [x] Show a column-mapping modal: let user match spreadsheet columns to holding fields (implemented via flexible key detection)
- [x] Validate parsed rows — skip rows with missing ticker or non-numeric values, show warning count
- [x] Merge imported rows into existing holdings state (append, not replace)
---
 
## Phase 9 · Export to CSV
 
- [ ] Add an "Export" button that triggers a CSV download of current holdings
- [ ] Include all derived columns in export: market value, cost basis, P&L $, P&L %, current %, drift
- [ ] Add a second export option: rebalance plan (ticker, action, suggested units, est. cost)
- [ ] Use `Blob` + `URL.createObjectURL` for client-side file download (no server needed)
---
 
## Phase 10 · Allocation Pie Chart
 
- [x] Add a chart panel toggle to show/hide the allocation view
- [x] Render a donut chart using Chart.js — one slice per holding
- [x] Show two donuts side by side: current weights vs target weights
- [x] Color slices consistently with holding row colors in the table
- [x] Show ticker labels and % values on hover tooltip
- [x] Highlight slices that are out of drift threshold with a border accent
---
 
## Phase 11 · DCA Planner
 
- [ ] Add a "DCA Planner" section below the rebalance panel
- [ ] Input: monthly buy amount (in active currency)
- [ ] Calculate how much of the monthly amount to allocate to each holding to reduce drift
- [ ] Render allocation breakdown table: Ticker | Suggested buy $ | Suggested units | New weight after buy
- [ ] Show projected weight % after DCA as a mini bar per row
- [ ] Warn if monthly amount is too small to meaningfully move any holding
---
 
## Phase 12 · Save & Load Portfolios
 
- [ ] Define portfolio schema: `{ id, name, createdAt, holdings, currency }`
- [ ] Save current portfolio to `localStorage` under a user-given name
- [ ] List saved portfolios in a sidebar or dropdown — show name, holding count, total value
- [ ] Load a saved portfolio — replace current holdings and currency state
- [ ] Delete a saved portfolio with confirmation prompt
- [ ] Auto-save current session to a `_draft` key on every change (restore on reload)
---
 
## Phase 13 · Polish & QA
 
- [ ] All numbers through `toFixed` / `toLocaleString` — no float artifacts
- [ ] Recalculate everything on every input change (no stale state)
- [ ] Ensure dark navy theme is consistent across table, cards, panel
- [ ] Test edge case: single holding, target = 100%
- [ ] Test edge case: units = 0 (new holding, price entered)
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
4. **Phase 5 rebalance logic** — trickiest piece, tackle before wiring up UI
5. **Phase 6 currency** — add `formatCurrency` helper early so all values use it from the start
6. **Phase 10 pie chart** — visual layer on top of already-derived weight data
7. **Phase 11 DCA planner** — builds on rebalance logic from Phase 5
8. **Phase 12 save/load** — wire localStorage last, after state shape is stable
9. **Phase 8 CSV import** — file parsing is self-contained, safe to do anytime after Phase 2
10. **Phase 9 CSV export** — simplest of the new features, good as a quick win
11. **Phase 13 QA** — float formatting, edge cases, theme consistency
