import { forexReducer, initialState } from './forex.reducer';
import * as ForexActions from './forex.actions';

describe('ForexReducer', () => {
  it('should return the default state for an unknown action', () => {
    const action = { type: 'Unknown' } as any;
    const state = forexReducer(undefined, action);

    expect(state).toEqual(initialState);
  });

  describe('tickReceived', () => {
    it('should add the tick to the entity state', () => {
      const tick = { symbol: 'OANDA:EUR_USD', price: 1.0850, timestamp: Date.now() };
      const action = ForexActions.tickReceived({ tick });
      const state = forexReducer(initialState, action);

      expect(state.ids).toContain('OANDA:EUR_USD');
      expect(state.entities['OANDA:EUR_USD']).toEqual(tick);
    });

    it('should update an existing tick', () => {
      const tick1 = { symbol: 'OANDA:EUR_USD', price: 1.0850, timestamp: 1000 };
      const tick2 = { symbol: 'OANDA:EUR_USD', price: 1.0860, timestamp: 2000 };

      const state1 = forexReducer(initialState, ForexActions.tickReceived({ tick: tick1 }));
      const state2 = forexReducer(state1, ForexActions.tickReceived({ tick: tick2 }));

      expect(state2.entities['OANDA:EUR_USD']?.price).toBe(1.0860);
      expect(state2.ids.length).toBe(1);
    });

    it('should set connectionStatus to "connected"', () => {
      const tick = { symbol: 'OANDA:EUR_USD', price: 1.0850, timestamp: Date.now() };
      const action = ForexActions.tickReceived({ tick });
      const state = forexReducer(initialState, action);

      expect(state.connectionStatus).toBe('connected');
    });
  });

  describe('joinPair', () => {
    it('should set connectionStatus to "connected"', () => {
      const disconnectedState = { ...initialState, connectionStatus: 'disconnected' as const };
      const action = ForexActions.joinPair({ symbol: 'OANDA:EUR_USD' });
      const state = forexReducer(disconnectedState, action);

      expect(state.connectionStatus).toBe('connected');
    });

    it('should not modify tick entities', () => {
      const tick = { symbol: 'OANDA:EUR_USD', price: 1.0850, timestamp: 1000 };
      const stateWithTick = forexReducer(initialState, ForexActions.tickReceived({ tick }));
      const action = ForexActions.joinPair({ symbol: 'OANDA:GBP_USD' });
      const state = forexReducer(stateWithTick, action);

      expect(state.entities).toEqual(stateWithTick.entities);
    });
  });

  describe('leavePair', () => {
    it('should return the state unchanged', () => {
      const action = ForexActions.leavePair({ symbol: 'OANDA:EUR_USD' });
      const state = forexReducer(initialState, action);

      expect(state).toEqual(initialState);
    });

    it('should not remove tick entities', () => {
      const tick = { symbol: 'OANDA:EUR_USD', price: 1.0850, timestamp: 1000 };
      const stateWithTick = forexReducer(initialState, ForexActions.tickReceived({ tick }));
      const action = ForexActions.leavePair({ symbol: 'OANDA:EUR_USD' });
      const state = forexReducer(stateWithTick, action);

      expect(state.entities['OANDA:EUR_USD']).toEqual(tick);
    });
  });

  describe('loadCandles', () => {
    it('should set chartLoading to true', () => {
      const action = ForexActions.loadCandles({ symbol: 'OANDA:EUR_USD', timeframe: '1m', limit: 100 });
      const state = forexReducer(initialState, action);

      expect(state.chartLoading).toBe(true);
    });

    it('should clear chartError', () => {
      const stateWithError = { ...initialState, chartError: 'Something went wrong' };
      const action = ForexActions.loadCandles({ symbol: 'OANDA:EUR_USD', timeframe: '1m', limit: 100 });
      const state = forexReducer(stateWithError, action);

      expect(state.chartLoading).toBe(true);
      expect(state.chartError).toBeNull();
    });
  });

  describe('loadCandlesSuccess', () => {
    it('should set chartLoading to false and populate chartData', () => {
      const candles = [
        { symbol: 'OANDA:EUR_USD', timestamp: 1000, open: 1.08, high: 1.09, low: 1.07, close: 1.085, volume: 100 },
        { symbol: 'OANDA:EUR_USD', timestamp: 2000, open: 1.085, high: 1.095, low: 1.08, close: 1.09, volume: 150 }
      ];
      const loadingState = { ...initialState, chartLoading: true };
      const action = ForexActions.loadCandlesSuccess({ candles });
      const state = forexReducer(loadingState, action);

      expect(state.chartLoading).toBe(false);
      expect(state.chartData.ids.length).toBe(2);
    });

    it('should replace existing chartData', () => {
      const oldCandle = { symbol: 'OANDA:EUR_USD', timestamp: 1000, open: 1.08, high: 1.09, low: 1.07, close: 1.085, volume: 100 };
      const stateWithData = forexReducer(initialState, ForexActions.loadCandlesSuccess({ candles: [oldCandle] }));

      const newCandle = { symbol: 'OANDA:EUR_USD', timestamp: 3000, open: 1.09, high: 1.10, low: 1.085, close: 1.095, volume: 200 };
      const action = ForexActions.loadCandlesSuccess({ candles: [newCandle] });
      const state = forexReducer(stateWithData, action);

      expect(state.chartData.ids.length).toBe(1);
      expect(state.chartData.entities[`${newCandle.symbol}-${newCandle.timestamp}`]).toEqual(newCandle);
    });
  });

  describe('loadCandlesFailure', () => {
    it('should set chartLoading to false and set chartError', () => {
      const loadingState = { ...initialState, chartLoading: true };
      const action = ForexActions.loadCandlesFailure({ error: 'Failed to fetch' });
      const state = forexReducer(loadingState, action);

      expect(state.chartLoading).toBe(false);
      expect(state.chartError).toBe('Failed to fetch');
    });
  });
});
