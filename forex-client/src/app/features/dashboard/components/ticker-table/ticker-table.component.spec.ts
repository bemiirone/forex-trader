import { TestBed } from '@angular/core/testing';
import { TickerTableComponent } from './ticker-table.component';
import { provideMockStore, MockStore } from '@ngrx/store/testing';
import * as ForexActions from '@store/forex/forex.actions';
import { initialState } from '@store/forex/forex.reducer';
import { WATCHLIST_SYMBOLS } from '../../../../core/config/watchlist.config';
import { describe, it, beforeEach, expect, vi } from 'vitest';

describe('TickerTableComponent', () => {
  let component: TickerTableComponent;
  let store: MockStore;

  const mockTicks = [
    { symbol: 'OANDA:EUR_USD', price: 1.0850, timestamp: 1000 },
    { symbol: 'OANDA:GBP_USD', price: 1.2700, timestamp: 2000 }
  ];

  const defaultState = {
    forex: {
      ...initialState,
      ids: ['OANDA:EUR_USD', 'OANDA:GBP_USD'],
      entities: {
        'OANDA:EUR_USD': mockTicks[0],
        'OANDA:GBP_USD': mockTicks[1]
      },
      connectionStatus: 'connected' as const,
      chartData: { ids: [], entities: {} },
      chartLoading: false,
      chartError: null
    }
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        TickerTableComponent,
        provideMockStore({ initialState: defaultState })
      ]
    });

    store = TestBed.inject(MockStore);
    component = TestBed.inject(TickerTableComponent);
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should dispatch joinPair for each watchlist symbol on init', () => {
    const dispatchSpy = vi.spyOn(store, 'dispatch');
    component.ngOnInit();

    expect(dispatchSpy).toHaveBeenCalledTimes(WATCHLIST_SYMBOLS.length);
    WATCHLIST_SYMBOLS.forEach(symbol => {
      expect(dispatchSpy).toHaveBeenCalledWith(
        ForexActions.joinPair({ symbol })
      );
    });
  });

  it('should dispatch leavePair for each watchlist symbol on destroy', () => {
    const dispatchSpy = vi.spyOn(store, 'dispatch');

    component.ngOnDestroy();

    expect(dispatchSpy).toHaveBeenCalledTimes(WATCHLIST_SYMBOLS.length);
    WATCHLIST_SYMBOLS.forEach(symbol => {
      expect(dispatchSpy).toHaveBeenCalledWith(
        ForexActions.leavePair({ symbol })
      );
    });
  });

  it('should select ticks from the store', () => {
    const ticks = (component as any).ticks();
    expect(ticks).toEqual(mockTicks);
  });

  it('should select connectionStatus from the store', () => {
    const status = (component as any).connectionStatus();
    expect(status).toBe('connected');
  });
});
