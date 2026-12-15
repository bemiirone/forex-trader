import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Observable, of, throwError, Subject } from 'rxjs';
import { ForexEffects } from './forex.effects';
import { ApiService } from '../../core/services/api.services';
import { ForexWebSocketService } from '../../core/services/websocket.service';
import * as ForexActions from './forex.actions';
import { describe, it, beforeEach, expect, vi } from 'vitest';

describe('ForexEffects', () => {
  let effects: ForexEffects;
  let apiService: { getCandles: ReturnType<typeof vi.fn> };
  let wsService: { joinPair: ReturnType<typeof vi.fn>; leavePair: ReturnType<typeof vi.fn>; ticks$: Observable<any> };
  let actions$: Observable<any>;
  let ticksSubject: Subject<any>;

  const mockTick = { symbol: 'OANDA:EUR_USD', price: 1.0850, timestamp: 1000 };
  const mockCandles = [
    { symbol: 'OANDA:EUR_USD', timestamp: 1000, open: 1.08, high: 1.09, low: 1.07, close: 1.085, volume: 100 }
  ];

  beforeEach(() => {
    ticksSubject = new Subject();
    apiService = { getCandles: vi.fn() };
    wsService = {
      joinPair: vi.fn(),
      leavePair: vi.fn(),
      ticks$: ticksSubject.asObservable()
    };
  });

  function setupEffects(actions: Observable<any>) {
    actions$ = actions;

    TestBed.configureTestingModule({
      providers: [
        ForexEffects,
        provideMockActions(() => actions$),
        { provide: ApiService, useValue: apiService },
        { provide: ForexWebSocketService, useValue: wsService }
      ]
    });

    return TestBed.inject(ForexEffects);
  }

  describe('listenToTicks$', () => {
    it('should dispatch tickReceived action when ticks are emitted', () => {
      effects = setupEffects(of());

      let dispatchedAction: any;
      effects.listenToTicks$.subscribe(action => {
        dispatchedAction = action;
      });

      ticksSubject.next(mockTick);

      expect(dispatchedAction).toEqual(ForexActions.tickReceived({ tick: mockTick }));
    });
  });

  describe('joinPair$', () => {
    it('should call wsService.joinPair with the correct symbol', () => {
      effects = setupEffects(of(ForexActions.joinPair({ symbol: 'OANDA:EUR_USD' })));

      effects.joinPair$.subscribe();

      expect(wsService.joinPair).toHaveBeenCalledWith('OANDA:EUR_USD');
    });
  });

  describe('leavePair$', () => {
    it('should call wsService.leavePair with the correct symbol', () => {
      effects = setupEffects(of(ForexActions.leavePair({ symbol: 'OANDA:EUR_USD' })));

      effects.leavePair$.subscribe();

      expect(wsService.leavePair).toHaveBeenCalledWith('OANDA:EUR_USD');
    });
  });

  describe('loadCandles$', () => {
    it('should dispatch loadCandlesSuccess on successful API call', () => {
      apiService.getCandles.mockReturnValue(of(mockCandles));

      const actionsSubject = new Subject();
      effects = setupEffects(actionsSubject.asObservable());

      let dispatchedAction: any;
      effects.loadCandles$.subscribe(action => {
        dispatchedAction = action;
      });

      actionsSubject.next(ForexActions.loadCandles({
        symbol: 'OANDA:EUR_USD',
        timeframe: '1m',
        limit: 100
      }));

      expect(dispatchedAction).toEqual(ForexActions.loadCandlesSuccess({ candles: mockCandles }));
      expect(apiService.getCandles).toHaveBeenCalledWith('OANDA:EUR_USD', '1m', 100);
    });

    it('should dispatch loadCandlesFailure on API error', () => {
      const error = new Error('Network error');
      apiService.getCandles.mockReturnValue(throwError(() => error));

      const actionsSubject = new Subject();
      effects = setupEffects(actionsSubject.asObservable());

      let dispatchedAction: any;
      effects.loadCandles$.subscribe(action => {
        dispatchedAction = action;
      });

      actionsSubject.next(ForexActions.loadCandles({
        symbol: 'OANDA:EUR_USD',
        timeframe: '1m',
        limit: 100
      }));

      expect(dispatchedAction).toEqual(ForexActions.loadCandlesFailure({ error: 'Network error' }));
    });

    it('should dispatch loadCandlesFailure with string error for non-Error objects', () => {
      apiService.getCandles.mockReturnValue(throwError(() => 'Something went wrong'));

      const actionsSubject = new Subject();
      effects = setupEffects(actionsSubject.asObservable());

      let dispatchedAction: any;
      effects.loadCandles$.subscribe(action => {
        dispatchedAction = action;
      });

      actionsSubject.next(ForexActions.loadCandles({
        symbol: 'OANDA:EUR_USD',
        timeframe: '1m',
        limit: 100
      }));

      expect(dispatchedAction).toEqual(ForexActions.loadCandlesFailure({ error: 'Something went wrong' }));
    });

    it('should pass the correct parameters to the API service', () => {
      apiService.getCandles.mockReturnValue(of(mockCandles));

      const actionsSubject = new Subject();
      effects = setupEffects(actionsSubject.asObservable());

      effects.loadCandles$.subscribe();

      actionsSubject.next(ForexActions.loadCandles({
        symbol: 'OANDA:GBP_USD',
        timeframe: '15m',
        limit: 50
      }));

      expect(apiService.getCandles).toHaveBeenCalledWith('OANDA:GBP_USD', '15m', 50);
    });
  });
});
