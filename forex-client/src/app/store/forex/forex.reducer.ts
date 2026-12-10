import { createReducer, on } from '@ngrx/store';
import { createEntityAdapter, EntityState } from '@ngrx/entity';
import { ForexTick } from '@shared/models';
import * as ForexActions from './forex.actions';

export const forexAdapter = createEntityAdapter<ForexTick>({
  selectId: (tick) => tick.symbol,
});

export interface ForexState extends EntityState<ForexTick> {
  connectionStatus: 'connected' | 'disconnected';
}

export const initialState: ForexState = forexAdapter.getInitialState({
  connectionStatus: 'disconnected',
});

export const forexReducer = createReducer(
  initialState,

  on(ForexActions.tickReceived, (state, { tick }) => {
    return forexAdapter.upsertOne(tick, {
      ...state,
      connectionStatus: 'connected'
    });
  }),

  on(ForexActions.joinPair, (state) => ({
    ...state,
    connectionStatus: 'connected'
  })),

  on(ForexActions.leavePair, (state) => state)
);