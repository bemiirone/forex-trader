import { Injectable, inject } from '@angular/core';
import { createEffect, Actions, ofType } from '@ngrx/effects';
import { map, tap } from 'rxjs/operators';
import { ForexWebSocketService } from '../../core/services/websocket.service';
import * as ForexActions from './forex.actions';

@Injectable()
export class ForexEffects {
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
}