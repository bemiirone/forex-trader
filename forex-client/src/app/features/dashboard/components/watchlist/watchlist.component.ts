import {
  Component,
  ChangeDetectionStrategy,
  input,
  output
} from '@angular/core';
import { Dictionary } from '@ngrx/entity';
import { ForexTick } from '@shared/models';
import { WatchlistItemComponent } from './watchlist-item.component';

@Component({
  selector: 'app-watchlist',
  standalone: true,
  imports: [WatchlistItemComponent],
  templateUrl: './watchlist.component.html',
  styleUrl: './watchlist.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class WatchlistComponent {
  symbols = input.required<string[]>();
  tickEntities = input.required<Dictionary<ForexTick>>();
  selectedSymbol = input<string>('');

  symbolSelected = output<string>();

  protected onSelect(symbol: string): void {
    this.symbolSelected.emit(symbol);
  }

  protected trackBySymbol(_index: number, symbol: string): string {
    return symbol;
  }
}
