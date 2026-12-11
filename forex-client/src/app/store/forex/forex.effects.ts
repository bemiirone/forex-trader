import { Injectable, inject } from '@angular/core';
import { createEffect, Actions, ofType } from '@ngrx/effects';
import { of } from 'rxjs';
import { catchError, map, switchMap, tap } from 'rxjs/operators';
import { ApiService } from '../../core/services/api.services';
import { ForexWebSocketService } from '../../core/services/websocket.service';
import * as ForexActions from './forex.actions';

@Injectable()
export class ForexEffects {
  private apiService = inject(ApiService);
  private wsService = inject(ForexWebSocketService);
  private actions$ = inject(Actions);

  listenToTicks$ = createEffect(() =>
    this.wsService.ticks$.pipe(
      map((tick) => ForexActions.tickReceived({ tick }))
    )
  );

  joinPair$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(ForexActions.joinPair),
        tap(({ symbol }) => this.wsService.joinPair(symbol))
      ),
    { dispatch: false }
  );

  leavePair$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(ForexActions.leavePair),
        tap(({ symbol }) => this.wsService.leavePair(symbol))
      ),
    { dispatch: false }
  );

  loadCandles$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ForexActions.loadCandles),
      switchMap(({ symbol, timeframe, limit }) =>
        this.apiService.getCandles(symbol, timeframe, limit).pipe(
          map(candles => ForexActions.loadCandlesSuccess({ candles })),
          catchError((error: unknown) =>
            of(ForexActions.loadCandlesFailure({
              error: error instanceof Error ? error.message : String(error)
            }))
          )
        )
      )
    )
  );
}