import { createReducer, on } from '@ngrx/store';
import { createEntityAdapter, EntityState } from '@ngrx/entity';
import { ForexTick, Candle } from '@shared/models';
import * as ForexActions from './forex.actions';

export const forexAdapter = createEntityAdapter<ForexTick>({
  selectId: (tick) => tick.symbol,
});

export const chartAdapter = createEntityAdapter<Candle>({
  selectId: (candle) => `${candle.symbol}-${candle.timestamp}`,
  sortComparer: (a, b) => a.timestamp - b.timestamp
});

export interface ForexState extends EntityState<ForexTick> {
  connectionStatus: 'connected' | 'disconnected';
  chartData: EntityState<Candle>;
  chartLoading: boolean;
  chartError: string | null;
  selectedChartSymbol: string;
  selectedTimeframe: string;
}

export const initialState: ForexState = forexAdapter.getInitialState({
  connectionStatus: 'disconnected',
  chartData: chartAdapter.getInitialState(),
  chartLoading: false,
  chartError: null,
  selectedChartSymbol: 'OANDA:EUR_USD',  // ✅ Default
  selectedTimeframe: '1m'   
});

//Reducers
export const forexReducer = createReducer(
  initialState,

  on(ForexActions.tickReceived, (state, { tick }) => {
    const existingTick = state.entities[tick.symbol];
    const tickWithPrevious = existingTick
      ? { ...tick, previousPrice: existingTick.price }
      : tick;
    return forexAdapter.upsertOne(tickWithPrevious, {
      ...state,
      connectionStatus: 'connected'
    });
  }),

  on(ForexActions.joinPair, (state) => ({
    ...state,
    connectionStatus: 'connected'
  })),

  on(ForexActions.leavePair, (state) => state),

  on(ForexActions.loadCandles, (state) => ({
    ...state,
    chartLoading: true,
    chartError: null
  })),

  on(ForexActions.loadCandlesSuccess, (state, { candles }) => ({
    ...state,
    chartLoading: false,
    chartData: chartAdapter.setAll(candles, state.chartData)
  })),

  on(ForexActions.loadCandlesFailure, (state, { error }) => ({
    ...state,
    chartLoading: false,
    chartError: error
  })),

  on(ForexActions.selectChartSymbol, (state, { symbol }) => ({
    ...state,
    selectedChartSymbol: symbol
  })),

  on(ForexActions.selectChartTimeframe, (state, { timeframe }) => ({
    ...state,
    selectedTimeframe: timeframe
  }))
);