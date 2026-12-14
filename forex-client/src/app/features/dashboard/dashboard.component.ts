import { Component, ChangeDetectionStrategy, inject } from '@angular/core';
import { Store } from '@ngrx/store';
import { toSignal } from '@angular/core/rxjs-interop';
import { DecimalPipe } from '@angular/common';
import { Dictionary } from '@ngrx/entity'; // ✅ Import Dictionary from NgRx

import { TickerTableComponent } from './components/ticker-table/ticker-table.component';
import { ChartComponent } from './components/chart/chart.component';
import { selectTickEntities } from '@store/forex/forex.selectors';
import { ForexTick } from '@shared/models';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [TickerTableComponent, ChartComponent, DecimalPipe],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class DashboardComponent {
  private store = inject(Store);

  protected readonly watchlistSymbols = [
    'OANDA:EUR_USD',
    'OANDA:GBP_USD',
    'OANDA:USD_JPY'
  ];

  // ✅ Let TypeScript infer the type, but cast the initial value to Dictionary
  protected tickEntities = toSignal(
    this.store.select(selectTickEntities), 
    { initialValue: {} as Dictionary<ForexTick> }
  );

  protected formatSymbol(symbol: string): string {
    return symbol.replace('OANDA:', '').replace('_', '/');
  }
}