export const THEME_COLORS = {
  teal: "#00E5CC",
  coral: "#FF6B6B",
  amber: "#FFB86C",
  chartPalette: [
    "#00E5CC", "#FF6B6B", "#FFB86C", "#6B8EFF", "#D46BFF", 
    "#FF6BD4", "#6BFF8E", "#FFD46B", "#6BE2FF", "#B86BFF"
  ]
};

export const CURRENCIES = {
  USD: { code: 'USD', symbol: '$', locale: 'en-US' },
  THB: { code: 'THB', symbol: '฿', locale: 'th-TH' },
  JPY: { code: 'JPY', symbol: '¥', locale: 'ja-JP' },
  EUR: { code: 'EUR', symbol: '€', locale: 'de-DE' },
};

export const INITIAL_HOLDINGS = [
  { id: "1", ticker: "AAPL", units: 50, price: 175.0, avgCost: 150.0, targetPct: 25 },
  { id: "2", ticker: "MSFT", units: 30, price: 420.0, avgCost: 380.0, targetPct: 25 },
  { id: "3", ticker: "GOOGL", units: 20, price: 150.0, avgCost: 140.0, targetPct: 20 },
  { id: "4", ticker: "BTC", units: 0.5, price: 65000.0, avgCost: 45000.0, targetPct: 20 },
  { id: "5", ticker: "CASH", units: 10000, price: 1.0, avgCost: 1.0, targetPct: 10 },
];

export const STORAGE_KEY = "zenyatta_portfolios";
export const DRAFT_KEY = "zenyatta_draft";
