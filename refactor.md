# Refactoring Roadmap — Portfolio Rebalancer

This document outlines architectural and code-quality improvements to enhance maintainability, testability, and scalability.

## 1. Component Decomposition (High Priority)
`PortfolioRebalancer.jsx` acts as a "God Component." It should be broken down into specialized, atomic units:
- **`HeaderToolbar`**: Currency switcher, import/export, and panel toggles.
- **`StrategyManager`**: Logic and UI for local storage persistence.
- **`AllocationView`**: Wrapper for the Chart.js implementation.
- **`MetricsGrid`**: The top summary cards.
- **`AssetsTable`**: The main editable grid for holdings.
- **`PlannerDashboard`**: A layout component containing `RebalancePanel` and `DCAPanel`.

## 2. Business Logic & Utilities
- **Centralize Constants**: Move `CURRENCIES`, `THEME_COLORS`, and `INITIAL_HOLDINGS` to a `src/config/constants.js`.
- **Pure Utility Functions**: Move `formatCurrency`, `getDriftColor`, and `downloadCsv` to a `src/utils/helpers.js`. These are currently redefined or scoped within the component, making them harder to unit test.
- **Hook Refinement**: `usePortfolioMath` is good, but it could be split into `useRebalanceLogic` and `useDCALogic` to follow the Single Responsibility Principle.

## 3. State Management
- **React Context**: If component nesting goes deeper (e.g., deeply nested table cells), use Context API to provide `holdings`, `activeCurrency`, and `updateHandlers` without prop-drilling.
- **Reducer Pattern**: Replace multiple `useState` calls for holdings with `useReducer`. This would make complex operations like `executeRebalance` or `handleCsvImport` much cleaner and easier to debug.

## 4. Engineering Standards
- **Prop Types / TypeScript**: Convert to TypeScript to ensure the `holding` object schema is strictly enforced across the math hook and UI components.
- **Unit Testing**: Create a test suite for `usePortfolioMath.js`. Since it is a pure-function-driven hook, it is a prime candidate for Vitest/Jest to ensure rebalance math never regresses.
- **Error Boundaries**: Wrap the `AllocationCharts` in a React Error Boundary to prevent a Chart.js failure from crashing the entire application.

## 5. UX & Performance
- **Debounced Inputs**: Editing ticker names or units triggers a full re-calculation on every keystroke. Adding a 200ms debounce to the `updateHolding` handler would improve performance for large portfolios.
- **Memoization**: Wrap sub-components in `React.memo` to prevent unnecessary re-renders when unrelated state (like the "show charts" toggle) changes.
