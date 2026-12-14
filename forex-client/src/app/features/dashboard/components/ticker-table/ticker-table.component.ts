import { Component, inject, ChangeDetectionStrategy, OnInit, OnDestroy } from '@angular/core';
import { Store } from '@ngrx/store';
import { toSignal } from '@angular/core/rxjs-interop';
import { DecimalPipe, DatePipe } from '@angular/common';
import { selectAllTicks, selectConnectionStatus } from '@store/forex/forex.selectors';
import { joinPair, leavePair } from '@store/forex/forex.actions';
import { SymbolFormatPipe } from '../../symbol-format.pipe';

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

  // Define the watchlist once
  private readonly WATCHLIST = ['OANDA:EUR_USD', 'OANDA:GBP_USD', 'OANDA:USD_JPY', 'OANDA:AUD_USD'];
  protected ticks = toSignal(this.store.select(selectAllTicks), { initialValue: [] });
  protected connectionStatus = toSignal(this.store.select(selectConnectionStatus), { initialValue: 'disconnected' });

  ngOnInit(): void {
    // Dispatch join only once on init
    this.WATCHLIST.forEach(symbol => {
      this.store.dispatch(joinPair({ symbol }));
    });
  }

  ngOnDestroy(): void {
    // Clean up rooms on destroy
    this.WATCHLIST.forEach(symbol => {
      this.store.dispatch(leavePair({ symbol }));
    });
  }
}