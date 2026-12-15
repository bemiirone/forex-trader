import {
  Component,
  ChangeDetectionStrategy,
  input,
  output
} from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { Dictionary } from '@ngrx/entity';
import { ForexTick } from '@shared/models';
import { SymbolFormatPipe } from '../../symbol-format.pipe';

@Component({
  selector: 'app-watchlist',
  standalone: true,
  imports: [DecimalPipe, SymbolFormatPipe],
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
