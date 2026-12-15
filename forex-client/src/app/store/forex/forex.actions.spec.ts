import * as ForexActions from './forex.actions';

describe('Forex Actions', () => {
  describe('tickReceived', () => {
    it('should create an action with type and tick payload', () => {
      const tick = { symbol: 'OANDA:EUR_USD', price: 1.0850, timestamp: Date.now() };
      const action = ForexActions.tickReceived({ tick });

      expect(action.type).toBe('[Forex] Tick Received');
      expect(action.tick).toEqual(tick);
    });
  });

  describe('joinPair', () => {
    it('should create an action with type and symbol payload', () => {
      const action = ForexActions.joinPair({ symbol: 'OANDA:EUR_USD' });

      expect(action.type).toBe('[Forex] Join Pair');
      expect(action.symbol).toBe('OANDA:EUR_USD');
    });
  });

  describe('leavePair', () => {
    it('should create an action with type and symbol payload', () => {
      const action = ForexActions.leavePair({ symbol: 'OANDA:EUR_USD' });

      expect(action.type).toBe('[Forex] Leave Pair');
      expect(action.symbol).toBe('OANDA:EUR_USD');
    });
  });

  describe('loadCandles', () => {
    it('should create an action with type and payload', () => {
      const action = ForexActions.loadCandles({
        symbol: 'OANDA:EUR_USD',
        timeframe: '1m',
        limit: 50
      });

      expect(action.type).toBe('[Forex] Load Candles');
      expect(action.symbol).toBe('OANDA:EUR_USD');
      expect(action.timeframe).toBe('1m');
      expect(action.limit).toBe(50);
    });
  });

  describe('loadCandlesSuccess', () => {
    it('should create an action with type and candles payload', () => {
      const candles = [
        { symbol: 'OANDA:EUR_USD', timestamp: 1000, open: 1.08, high: 1.09, low: 1.07, close: 1.085, volume: 100 }
      ];
      const action = ForexActions.loadCandlesSuccess({ candles });

      expect(action.type).toBe('[Forex] Load Candles Success');
      expect(action.candles).toEqual(candles);
    });
  });

  describe('loadCandlesFailure', () => {
    it('should create an action with type and error payload', () => {
      const action = ForexActions.loadCandlesFailure({ error: 'Network error' });

      expect(action.type).toBe('[Forex] Load Candles Failure');
      expect(action.error).toBe('Network error');
    });
  });
});
