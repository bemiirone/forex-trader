import { TestBed } from '@angular/core/testing';
import { DashboardComponent } from './dashboard.component';
import { provideMockStore, MockStore } from '@ngrx/store/testing';
import * as ForexActions from '@store/forex/forex.actions';
import { initialState } from '@store/forex/forex.reducer';
import { describe, it, beforeEach, expect, vi } from 'vitest';

describe('DashboardComponent', () => {
  let component: DashboardComponent;
  let store: MockStore;

  const mockTickEntities = {
    'OANDA:EUR_USD': { symbol: 'OANDA:EUR_USD', price: 1.0850, timestamp: 1000 },
    'OANDA:GBP_USD': { symbol: 'OANDA:GBP_USD', price: 1.2700, timestamp: 2000 },
    'OANDA:USD_JPY': { symbol: 'OANDA:USD_JPY', price: 149.50, timestamp: 3000 }
  };

  const defaultState = {
    forex: {
      ...initialState,
      ids: ['OANDA:EUR_USD', 'OANDA:GBP_USD', 'OANDA:USD_JPY'],
      entities: mockTickEntities,
      connectionStatus: 'connected' as const,
      chartData: { ids: [], entities: {} },
      chartLoading: false,
      chartError: null
    }
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        DashboardComponent,
        provideMockStore({ initialState: defaultState })
      ]
    });

    store = TestBed.inject(MockStore);
    component = TestBed.inject(DashboardComponent);
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should have the default watchlist symbols', () => {
    expect((component as any).watchlistSymbols()).toEqual([
      'OANDA:EUR_USD',
      'OANDA:GBP_USD',
      'OANDA:USD_JPY'
    ]);
  });

  it('should select tickEntities from the store', () => {
    const entities = (component as any).tickEntities();
    expect(entities['OANDA:EUR_USD']).toEqual(mockTickEntities['OANDA:EUR_USD']);
    expect(entities['OANDA:GBP_USD']).toEqual(mockTickEntities['OANDA:GBP_USD']);
  });

  it('should select the default chart symbol from the store', () => {
    const symbol = (component as any).selectedSymbol();
    expect(symbol).toBe('OANDA:EUR_USD');
  });

  it('should dispatch selectChartSymbol when selecting a symbol', () => {
    const dispatchSpy = vi.spyOn(store, 'dispatch');

    (component as any).selectSymbolForChart('OANDA:GBP_USD');

    expect(dispatchSpy).toHaveBeenCalledWith(
      ForexActions.selectChartSymbol({ symbol: 'OANDA:GBP_USD' })
    );
  });
});
