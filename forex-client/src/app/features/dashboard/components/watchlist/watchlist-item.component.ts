import {
  Component,
  ChangeDetectionStrategy,
  input,
  output,
  computed
} from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { ForexTick } from '@shared/models';

@Component({
  selector: 'app-watchlist-item',
  standalone: true,
  imports: [DecimalPipe],
  templateUrl: './watchlist-item.component.html',
  styleUrl: './watchlist-item.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class WatchlistItemComponent {
  symbol = input.required<string>();
  tick = input<ForexTick | null>(null);
  isSelected = input<boolean>(false);

  symbolSelected = output<string>();

  protected displayName = computed(() => this.symbol().replace('OANDA:', '').replace('_', '/'));

  protected onSelect(): void {
    this.symbolSelected.emit(this.symbol());
  }
}
