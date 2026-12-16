import {
  selectForexState,
  selectAllTicks,
  selectTickEntities,
  selectConnectionStatus,
  selectTickBySymbol,
  selectChartData,
  selectChartLoading,
  selectAllCandlesForChart,
  selectCandlesForSelectedSymbol,
  selectSelectedChartSymbol,
  selectWatchlistSymbols
} from './forex.selectors';
import { initialState, ForexState, forexAdapter, chartAdapter } from './forex.reducer';

describe('Forex Selectors', () => {
  const tick1 = { symbol: 'OANDA:EUR_USD', price: 1.0850, timestamp: 1000 };
  const tick2 = { symbol: 'OANDA:GBP_USD', price: 1.2700, timestamp: 2000 };

  const mockState: ForexState = {
    ...initialState,
    ...forexAdapter.setAll([tick1, tick2], {
      ids: ['OANDA:EUR_USD', 'OANDA:GBP_USD'],
      entities: {
        'OANDA:EUR_USD': tick1,
        'OANDA:GBP_USD': tick2
      }
    }),
    connectionStatus: 'connected',
    chartData: chartAdapter.setAll([
      { symbol: 'OANDA:EUR_USD', timestamp: 1000, open: 1.08, high: 1.09, low: 1.07, close: 1.085, volume: 100 }
    ], chartAdapter.getInitialState()),
    chartLoading: false,
    chartError: null
  };

  const mockRootState = { forex: mockState };

  describe('selectForexState', () => {
    it('should select the forex feature state', () => {
      const result = selectForexState(mockRootState);
      expect(result).toEqual(mockState);
    });
  });

  describe('selectAllTicks', () => {
    it('should return all ticks as an array', () => {
      const result = selectAllTicks(mockRootState);
      expect(result).toHaveLength(2);
      expect(result).toEqual([tick1, tick2]);
    });

    it('should return an empty array when no ticks exist', () => {
      const emptyState = {
        forex: {
          ...initialState,
          connectionStatus: 'disconnected' as const,
          chartData: chartAdapter.getInitialState(),
          chartLoading: false,
          chartError: null
        }
      };
      const result = selectAllTicks(emptyState);
      expect(result).toEqual([]);
    });
  });

  describe('selectTickEntities', () => {
    it('should return tick entities as a dictionary', () => {
      const result = selectTickEntities(mockRootState);
      expect(result['OANDA:EUR_USD']).toEqual(tick1);
      expect(result['OANDA:GBP_USD']).toEqual(tick2);
    });
  });

  describe('selectConnectionStatus', () => {
    it('should return the connection status', () => {
      const result = selectConnectionStatus(mockRootState);
      expect(result).toBe('connected');
    });

    it('should return disconnected when no ticks received', () => {
      const emptyState = {
        forex: {
          ...initialState,
          connectionStatus: 'disconnected' as const,
          chartData: chartAdapter.getInitialState(),
          chartLoading: false,
          chartError: null
        }
      };
      const result = selectConnectionStatus(emptyState);
      expect(result).toBe('disconnected');
    });
  });

  describe('selectTickBySymbol', () => {
    it('should return the tick for a given symbol', () => {
      const selector = selectTickBySymbol('OANDA:EUR_USD');
      const result = selector(mockRootState);
      expect(result).toEqual(tick1);
    });

    it('should return undefined for a non-existent symbol', () => {
      const selector = selectTickBySymbol('OANDA:USD_CHF');
      const result = selector(mockRootState);
      expect(result).toBeUndefined();
    });
  });

  describe('selectChartData', () => {
    it('should return the chartData entity state', () => {
      const result = selectChartData(mockRootState);
      expect(result.ids).toContain('OANDA:EUR_USD-1000');
    });
  });

  describe('selectChartLoading', () => {
    it('should return the chartLoading flag', () => {
      const result = selectChartLoading(mockRootState);
      expect(result).toBe(false);
    });

    it('should return true when loading', () => {
      const loadingState = {
        forex: {
          ...mockState,
          chartLoading: true
        }
      };
      const result = selectChartLoading(loadingState);
      expect(result).toBe(true);
    });
  });

  describe('selectAllCandlesForChart', () => {
    it('should return all candles as a sorted array', () => {
      const result = selectAllCandlesForChart(mockRootState);
      expect(result).toHaveLength(1);
      expect(result[0].symbol).toBe('OANDA:EUR_USD');
    });

    it('should return an empty array when no candles exist', () => {
      const emptyState = {
        forex: {
          ...initialState,
          connectionStatus: 'disconnected' as const,
          chartData: chartAdapter.getInitialState(),
          chartLoading: false,
          chartError: null
        }
      };
      const result = selectAllCandlesForChart(emptyState);
      expect(result).toEqual([]);
    });

    it('should return candles sorted by timestamp', () => {
      const candle1 = { symbol: 'OANDA:EUR_USD', timestamp: 2000, open: 1.08, high: 1.09, low: 1.07, close: 1.085, volume: 100 };
      const candle2 = { symbol: 'OANDA:EUR_USD', timestamp: 1000, open: 1.07, high: 1.08, low: 1.06, close: 1.075, volume: 50 };
      const stateWithCandles = {
        forex: {
          ...initialState,
          connectionStatus: 'disconnected' as const,
          chartData: chartAdapter.setAll([candle1, candle2], chartAdapter.getInitialState()),
          chartLoading: false,
          chartError: null
        }
      };
      const result = selectAllCandlesForChart(stateWithCandles);
      expect(result[0].timestamp).toBe(1000);
      expect(result[1].timestamp).toBe(2000);
    });
  });

  describe('selectCandlesForSelectedSymbol', () => {
    it('should return candles only for the selected symbol', () => {
      const candle1 = { symbol: 'OANDA:EUR_USD', timestamp: 1000, open: 1.08, high: 1.09, low: 1.07, close: 1.085, volume: 100 };
      const candle2 = { symbol: 'OANDA:GBP_USD', timestamp: 2000, open: 1.27, high: 1.28, low: 1.26, close: 1.275, volume: 50 };
      const stateWithCandles = {
        forex: {
          ...initialState,
          selectedChartSymbol: 'OANDA:EUR_USD',
          chartData: chartAdapter.setAll([candle1, candle2], chartAdapter.getInitialState()),
          chartLoading: false,
          chartError: null
        }
      };
      const result = selectCandlesForSelectedSymbol.projector(
        stateWithCandles.forex.chartData,
        stateWithCandles.forex.selectedChartSymbol
      );
      expect(result).toHaveLength(1);
      expect(result[0].symbol).toBe('OANDA:EUR_USD');
    });

    it('should sort candles by timestamp ascending', () => {
      const candle1 = { symbol: 'OANDA:EUR_USD', timestamp: 2000, open: 1.08, high: 1.09, low: 1.07, close: 1.085, volume: 100 };
      const candle2 = { symbol: 'OANDA:EUR_USD', timestamp: 1000, open: 1.07, high: 1.08, low: 1.06, close: 1.075, volume: 50 };
      const stateWithCandles = {
        forex: {
          ...initialState,
          selectedChartSymbol: 'OANDA:EUR_USD',
          chartData: chartAdapter.setAll([candle1, candle2], chartAdapter.getInitialState()),
          chartLoading: false,
          chartError: null
        }
      };
      const result = selectCandlesForSelectedSymbol.projector(
        stateWithCandles.forex.chartData,
        stateWithCandles.forex.selectedChartSymbol
      );
      expect(result[0].timestamp).toBe(1000);
      expect(result[1].timestamp).toBe(2000);
    });

    it('should remove duplicate timestamps, keeping the last one', () => {
      const candle1 = { symbol: 'OANDA:EUR_USD', timestamp: 1000, open: 1.08, high: 1.09, low: 1.07, close: 1.085, volume: 100 };
      const candle2 = { symbol: 'OANDA:EUR_USD', timestamp: 1000, open: 1.09, high: 1.10, low: 1.08, close: 1.095, volume: 150 };
      const stateWithCandles = {
        forex: {
          ...initialState,
          selectedChartSymbol: 'OANDA:EUR_USD',
          chartData: chartAdapter.setAll([candle1, candle2], chartAdapter.getInitialState()),
          chartLoading: false,
          chartError: null
        }
      };
      const result = selectCandlesForSelectedSymbol.projector(
        stateWithCandles.forex.chartData,
        stateWithCandles.forex.selectedChartSymbol
      );
      expect(result).toHaveLength(1);
      expect(result[0].close).toBe(1.095);
    });

    it('should return an empty array when no candles match the symbol', () => {
      const candle = { symbol: 'OANDA:GBP_USD', timestamp: 1000, open: 1.27, high: 1.28, low: 1.26, close: 1.275, volume: 50 };
      const stateWithCandles = {
        forex: {
          ...initialState,
          selectedChartSymbol: 'OANDA:EUR_USD',
          chartData: chartAdapter.setAll([candle], chartAdapter.getInitialState()),
          chartLoading: false,
          chartError: null
        }
      };
      const result = selectCandlesForSelectedSymbol.projector(
        stateWithCandles.forex.chartData,
        stateWithCandles.forex.selectedChartSymbol
      );
      expect(result).toEqual([]);
    });
  });

  describe('selectWatchlistSymbols', () => {
    it('should return sorted symbol keys', () => {
      const result = selectWatchlistSymbols.projector(mockState.entities);
      expect(result).toEqual(['OANDA:EUR_USD', 'OANDA:GBP_USD']);
    });

    it('should return an empty array when no ticks exist', () => {
      const result = selectWatchlistSymbols.projector({});
      expect(result).toEqual([]);
    });

    it('should return sorted keys regardless of insertion order', () => {
      const entities = {
        'OANDA:USD_JPY': { symbol: 'OANDA:USD_JPY', price: 149.50, timestamp: 3000 },
        'OANDA:AUD_USD': { symbol: 'OANDA:AUD_USD', price: 0.6500, timestamp: 4000 }
      };
      const result = selectWatchlistSymbols.projector(entities);
      expect(result).toEqual(['OANDA:AUD_USD', 'OANDA:USD_JPY']);
    });
  });
});
