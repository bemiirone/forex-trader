import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { WatchlistItemComponent } from './watchlist-item.component';
import { ForexTick } from '@shared/models';
import { describe, it, beforeEach, expect, vi } from 'vitest';

@Component({
  standalone: true,
  selector: 'app-host',
  imports: [WatchlistItemComponent],
  template: `
    <app-watchlist-item
      [symbol]="symbol"
      [tick]="tick"
      [isSelected]="isSelected"
      (symbolSelected)="onSymbolSelected($event)"
    />
  `
})
class HostComponent {
  symbol = 'OANDA:EUR_USD';
  tick: ForexTick | null = { symbol: 'OANDA:EUR_USD', price: 1.0850, timestamp: 1000, direction: 'up' };
  isSelected = false;
  onSymbolSelected = vi.fn();
}

describe('WatchlistItemComponent', () => {
  let host: HostComponent;
  let fixture: ComponentFixture<HostComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HostComponent, WatchlistItemComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(HostComponent);
    host = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create the component', () => {
    const item = fixture.debugElement.children[0].componentInstance;
    expect(item).toBeTruthy();
  });

  it('should display the formatted symbol name', () => {
    const text = fixture.nativeElement.querySelector('li .font-medium').textContent;
    expect(text).toContain('EUR/USD');
  });

  it('should display the price when tick is provided', () => {
    const text = fixture.nativeElement.querySelector('li .font-mono').textContent;
    expect(text).toContain('1.08500');
  });

  it('should display placeholder when tick is null', () => {
    host.tick = null;
    fixture.detectChanges();

    const text = fixture.nativeElement.querySelector('li .font-mono').textContent;
    expect(text).toContain('--.-----');
  });

  it('should highlight when isSelected is true', () => {
    host.isSelected = true;
    fixture.detectChanges();

    const li = fixture.nativeElement.querySelector('li');
    expect(li.classList.contains('border-blue-500/50')).toBe(true);
  });

  it('should apply direction-based color classes', () => {
    host.tick = { symbol: 'OANDA:EUR_USD', price: 1.0850, timestamp: 1000, direction: 'up' };
    fixture.detectChanges();

    const priceEl = fixture.nativeElement.querySelector('li .font-mono');
    expect(priceEl.classList.contains('text-emerald-400')).toBe(true);
  });

  it('should emit symbolSelected when clicked', () => {
    const item = fixture.debugElement.children[0].componentInstance;
    item.onSelect();

    expect(host.onSymbolSelected).toHaveBeenCalledWith('OANDA:EUR_USD');
  });
});
