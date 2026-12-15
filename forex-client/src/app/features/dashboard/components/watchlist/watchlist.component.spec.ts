import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { WatchlistComponent } from './watchlist.component';
import { Dictionary } from '@ngrx/entity';
import { ForexTick } from '@shared/models';
import { describe, it, beforeEach, expect, vi } from 'vitest';

@Component({
  standalone: true,
  selector: 'app-host',
  imports: [WatchlistComponent],
  template: `
    <app-watchlist
      [symbols]="symbols"
      [tickEntities]="tickEntities"
      [selectedSymbol]="selectedSymbol"
      (symbolSelected)="onSymbolSelected($event)"
    />
  `
})
class HostComponent {
  symbols: string[] = ['OANDA:EUR_USD', 'OANDA:GBP_USD'];
  tickEntities: Dictionary<ForexTick> = {
    'OANDA:EUR_USD': { symbol: 'OANDA:EUR_USD', price: 1.0850, timestamp: 1000, direction: 'up' },
    'OANDA:GBP_USD': { symbol: 'OANDA:GBP_USD', price: 1.2700, timestamp: 2000, direction: 'down' }
  };
  selectedSymbol = 'OANDA:EUR_USD';
  onSymbolSelected = vi.fn();
}

describe('WatchlistComponent', () => {
  let host: HostComponent;
  let fixture: ComponentFixture<HostComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HostComponent, WatchlistComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(HostComponent);
    host = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create the component', () => {
    const watchlist = fixture.debugElement.children[0].componentInstance;
    expect(watchlist).toBeTruthy();
  });

  it('should emit symbolSelected when a symbol item is clicked', () => {
    const watchlist = fixture.debugElement.children[0].componentInstance;
    const spy = vi.fn();
    watchlist.symbolSelected.subscribe(spy);

    watchlist.onSelect('OANDA:GBP_USD');

    expect(spy).toHaveBeenCalledWith('OANDA:GBP_USD');
  });

  it('should render all symbols in the watchlist', () => {
    const items = fixture.nativeElement.querySelectorAll('li');
    expect(items.length).toBe(2);
    expect(items[0].textContent).toContain('EUR/USD');
    expect(items[1].textContent).toContain('GBP/USD');
  });

  it('should display the price for ticks that exist', () => {
    const items = fixture.nativeElement.querySelectorAll('li');
    expect(items[0].textContent).toContain('1.08500');
  });

  it('should display placeholder when tick is missing', () => {
    host.tickEntities = {};
    fixture.detectChanges();

    const items = fixture.nativeElement.querySelectorAll('li');
    expect(items[0].textContent).toContain('--.-----');
  });

  it('should highlight the selected symbol', () => {
    const items = fixture.nativeElement.querySelectorAll('li');
    expect(items[0].classList.contains('border-blue-500/50')).toBe(true);
    expect(items[1].classList.contains('border-blue-500/50')).toBe(false);
  });
});
