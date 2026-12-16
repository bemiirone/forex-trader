import { createFeatureSelector, createSelector } from '@ngrx/store';
import { ForexState, chartAdapter, forexAdapter } from './forex.reducer';

export const selectForexState = createFeatureSelector<ForexState>('forex');

const { selectAll, selectEntities } = forexAdapter.getSelectors();

export const selectAllTicks = createSelector(
  selectForexState,
  (state) => selectAll(state)
);

export const selectTickEntities = createSelector(
  selectForexState,
  (state) => selectEntities(state)
);

export const selectConnectionStatus = createSelector(
  selectForexState,
  (state) => state.connectionStatus
);

export const selectTickBySymbol = (symbol: string) => createSelector(
  selectTickEntities,
  (entities) => entities[symbol]
);

export const selectChartData = createSelector(
  selectForexState,
  (state) => state.chartData
);

export const selectChartLoading = createSelector(
  selectForexState,
  (state) => state.chartLoading
);

const { selectAll: selectAllCandles } = chartAdapter.getSelectors();

export const selectAllCandlesForChart = createSelector(
  selectChartData,
  (chartData) => selectAllCandles(chartData)
);

export const selectSelectedChartSymbol = createSelector(
  selectForexState,
  (state) => state.selectedChartSymbol
);

export const selectSelectedTimeframe = createSelector(
  selectForexState,
  (state) => state.selectedTimeframe
);

export const selectCandlesForSelectedSymbol = createSelector(
  selectChartData,
  selectSelectedChartSymbol,
  (chartData, symbol) => {
    const candles = selectAllCandles(chartData).filter(c => c.symbol === symbol);
    // Sort by timestamp ascending
    candles.sort((a, b) => a.timestamp - b.timestamp);
    // Deduplicate by timestamp: keep last candle per unique timestamp
    const uniqueByTime = new Map<number, typeof candles[0]>();
    for (const candle of candles) {
      uniqueByTime.set(candle.timestamp, candle);
    }
    return Array.from(uniqueByTime.values());
  }
);

export const selectWatchlistSymbols = createSelector(
  selectTickEntities,
  (entities) => entities ? Object.keys(entities).sort() : []
);

export const selectTickChange = (symbol: string) => createSelector(
  selectTickEntities,
  (entities) => {
    const tick = entities?.[symbol];
    if (!tick || tick.previousPrice == null) return null;
    return ((tick.price - tick.previousPrice) / tick.previousPrice) * 100;
  }
);
