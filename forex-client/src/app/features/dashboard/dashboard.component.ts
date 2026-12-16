import { Component, ChangeDetectionStrategy, inject, computed } from '@angular/core';
import { Store } from '@ngrx/store';
import { toSignal } from '@angular/core/rxjs-interop';
import { Dictionary } from '@ngrx/entity';
import { selectChartSymbol } from '@store/forex/forex.actions';
import { TickerTableComponent } from './components/ticker-table/ticker-table.component';
import { ChartComponent } from './components/chart/chart.component';
import { WatchlistComponent } from './components/watchlist/watchlist.component';
import { selectTickEntities, selectSelectedChartSymbol, selectWatchlistSymbols } from '@store/forex/forex.selectors';
import { ForexTick } from '@shared/models';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [TickerTableComponent, ChartComponent, WatchlistComponent],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class DashboardComponent {
  private store = inject(Store);

  protected watchlistSymbols = toSignal(
    this.store.select(selectWatchlistSymbols),
    { initialValue: [] }
  );

  protected tickEntities = toSignal(
    this.store.select(selectTickEntities),
    { initialValue: {} as Dictionary<ForexTick> }
  );

  protected selectedSymbol = toSignal(
    this.store.select(selectSelectedChartSymbol),
    { initialValue: 'OANDA:EUR_USD' }
  );

  protected selectSymbolForChart(symbol: string): void {
    this.store.dispatch(selectChartSymbol({ symbol }));
  }
}