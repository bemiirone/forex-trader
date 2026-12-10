import { Component, inject, ChangeDetectionStrategy, OnInit, OnDestroy } from '@angular/core';
import { Store } from '@ngrx/store';
import { toSignal } from '@angular/core/rxjs-interop';
import { DecimalPipe, DatePipe } from '@angular/common';
import { selectAllTicks, selectConnectionStatus } from '../../../store/forex/forex.selectors';
import { joinPair, leavePair } from '../../../store/forex/forex.actions';

@Component({
  selector: 'app-ticker-table',
  standalone: true,
  imports: [DecimalPipe, DatePipe],
  templateUrl: './ticker-table.component.html',
  styleUrl: './ticker-table.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class TickerTableComponent implements OnInit, OnDestroy {
  private store = inject(Store);

  protected readonly WATCHLIST = ['EUR_USD', 'GBP_USD', 'USD_JPY', 'AUD_USD'];

  protected ticks = toSignal(
    this.store.select(selectAllTicks),
    { initialValue: [] }
  );

  protected connectionStatus = toSignal(
    this.store.select(selectConnectionStatus),
    { initialValue: 'disconnected' }
  );

  ngOnInit(): void {
    this.WATCHLIST.forEach(symbol => {
      this.store.dispatch(joinPair({ symbol }));
    });
  }

  ngOnDestroy(): void {
    this.WATCHLIST.forEach(symbol => {
      this.store.dispatch(leavePair({ symbol }));
    });
  }
}