import { createAction, props } from '@ngrx/store';
import { ForexTick } from '@shared/models';
import { Candle } from '@shared/models';

export const tickReceived = createAction(
  '[Forex] Tick Received',
  props<{ tick: ForexTick }>()
);

export const joinPair = createAction(
  '[Forex] Join Pair',
  props<{ symbol: string }>()
);

export const leavePair = createAction(
  '[Forex] Leave Pair',
  props<{ symbol: string }>()
);

export const loadCandles = createAction(
  '[Forex] Load Candles',
  props<{ symbol: string; timeframe: string; limit: number }>()
);

export const loadCandlesSuccess = createAction(
  '[Forex] Load Candles Success',
  props<{ candles: Candle[] }>()
);

export const loadCandlesFailure = createAction(
  '[Forex] Load Candles Failure',
  props<{ error: string }>()
);

export const selectChartSymbol = createAction(
  '[Forex] Select Chart Symbol',
  props<{ symbol: string }>()
);

export const selectChartTimeframe = createAction(
  '[Forex] Select Chart Timeframe',
  props<{ timeframe: string }>()
);