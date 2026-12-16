import { Component, inject, ChangeDetectionStrategy, OnInit, OnDestroy } from '@angular/core';
import { Store } from '@ngrx/store';
import { toSignal } from '@angular/core/rxjs-interop';
import { DecimalPipe, DatePipe } from '@angular/common';
import { selectAllTicks, selectConnectionStatus } from '@store/forex/forex.selectors';
import { joinPair, leavePair } from '@store/forex/forex.actions';
import { SymbolFormatPipe } from '../../symbol-format.pipe';
import { WATCHLIST_SYMBOLS } from '../../../../core/config/watchlist.config';

@Component({
  selector: 'app-ticker-table',
  standalone: true,
  imports: [DecimalPipe, DatePipe, SymbolFormatPipe],
  templateUrl: './ticker-table.component.html',
  styleUrl: './ticker-table.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class TickerTableComponent implements OnInit, OnDestroy {
  private store = inject(Store);

  protected ticks = toSignal(this.store.select(selectAllTicks), { initialValue: [] });
  protected connectionStatus = toSignal(this.store.select(selectConnectionStatus), { initialValue: 'disconnected' });

  ngOnInit(): void {
    WATCHLIST_SYMBOLS.forEach(symbol => {
      this.store.dispatch(joinPair({ symbol }));
    });
  }

  ngOnDestroy(): void {
    WATCHLIST_SYMBOLS.forEach(symbol => {
      this.store.dispatch(leavePair({ symbol }));
    });
  }
}