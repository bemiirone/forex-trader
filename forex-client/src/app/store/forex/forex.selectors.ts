import { createFeatureSelector, createSelector } from '@ngrx/store';
import { ForexState, forexAdapter } from './forex.reducer';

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