Build a single-page portfolio rebalancing tool as a React component (JSX artifact).

## Core data model
Each holding has:
- ticker / name (editable text)
- units held (number)
- current price (number, user-entered or mock)
- average cost price (number)
- target allocation % (user-set)

Derive automatically:
- market value = units × current price
- cost basis = units × avg price
- unrealized P&L = market value − cost basis
- current weight % = market value ÷ total portfolio value
- drift = current weight % − target %
- rebalance action = BUY / SELL / HOLD with suggested units and dollar amount

## Layout — three sections

### 1. Holdings table (top)
Columns: Ticker | Units | Price | Avg Cost | Market Value | Cost Basis | P&L ($) | P&L (%) | Current % | Target % | Drift | Action
- Inline-editable cells for: units, price, avg cost, target %
- Color-code drift: green if within ±2%, amber ±2–5%, red >±5%
- Color-code P&L: green positive, red negative
- "Add row" button; delete icon per row

### 2. Summary bar (middle)
Four metric cards:
- Total portfolio value
- Total cost basis
- Total unrealized P&L ($ and %)
- Largest drift (ticker + value)

### 3. Rebalance panel (bottom)
- Toggle: "Rebalance by cash injection" OR "Rebalance by selling"
- Cash injection input (if applicable)
- Table: ticker | action (BUY/SELL) | suggested units | estimated cost
- "Execute all" button that updates units in the holdings table
- Running total of cash needed / freed

## UX requirements
- Target % column shows a live bar chart inside each cell (thin horizontal bar)
- Auto-recalculate everything on any input change
- Validate: target % must sum to 100% — show a warning badge if not
- Pre-populate with 5 sample holdings (e.g. AAPL, MSFT, GOOGL, BTC, cash) 
  so the tool is immediately usable

## Visual style
Dark-themed dashboard aesthetic. Use a deep navy (#0D1117) background with 
charcoal card surfaces (#161B22). Accent color: electric teal (#00E5CC) for 
positive actions, coral (#FF6B6B) for sells/losses. 
Font: 'IBM Plex Mono' from Google Fonts for numbers, clean sans for labels.
Tight, dense table layout — this is a power-user tool, not a consumer app.
Thin 1px borders, no rounded corners on the table, subtle hover highlights.

## Technical
- Pure React with hooks (useState, useMemo, useCallback)
- No external charting library needed — draw the allocation bars with inline divs
- All calculations in useMemo, recalculated whenever holdings or targets change
- Default export