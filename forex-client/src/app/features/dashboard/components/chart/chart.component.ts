import {
  Component, ElementRef, viewChild, AfterViewInit, OnDestroy,
  inject, ChangeDetectionStrategy, effect
} from '@angular/core';
import { CandlestickData, ColorType, createChart, IChartApi, ISeriesApi, Time } from 'lightweight-charts';
import { Store } from '@ngrx/store';
import { Subscription, switchMap } from 'rxjs';
import { toSignal } from '@angular/core/rxjs-interop';
import { selectCandlesForSelectedSymbol, selectChartLoading, selectSelectedChartSymbol, selectSelectedTimeframe, selectTickBySymbol } from '@store/forex/forex.selectors';
import { DecimalPipe } from '@angular/common';
import { joinPair, loadCandles, selectChartSymbol, selectChartTimeframe } from '@store/forex/forex.actions';
import { ForexTick } from '@shared/models';
import { SymbolFormatPipe } from '../../symbol-format.pipe';

@Component({
  selector: 'app-forex-chart',
  standalone: true,
  templateUrl: './chart.component.html',
  styleUrl: './chart.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DecimalPipe, SymbolFormatPipe]
})
export class ChartComponent implements AfterViewInit, OnDestroy {
  private store = inject(Store);
  chartContainer = viewChild.required<ElementRef<HTMLDivElement>>('chartContainer');

  private chart!: IChartApi;
  private series!: ISeriesApi<'Candlestick'>;
  private lastCandle: CandlestickData<Time> | null = null;
  private oldestCandleTime: Time | null = null;

  private sub!: Subscription;
  private tickSub!: Subscription;

  protected selectedSymbol = toSignal(
    this.store.select(selectSelectedChartSymbol),
    { initialValue: 'OANDA:EUR_USD' }
  );

  protected selectedTimeframe = toSignal(
    this.store.select(selectSelectedTimeframe),
    { initialValue: '1m' }
  );

  // Reactive tick using switchMap to follow symbol changes
  protected currentTick = toSignal(
    this.store.select(selectSelectedChartSymbol).pipe(
      switchMap(symbol => this.store.select(selectTickBySymbol(symbol)))
    ),
    { initialValue: null }
  );

  protected chartLoading = toSignal(
    this.store.select(selectChartLoading),
    { initialValue: false }
  );

  // Effect: load candles when symbol or timeframe changes
  constructor() {
    effect(() => {
      const symbol = this.selectedSymbol();
      const timeframe = this.selectedTimeframe();

      // Only dispatch after chart is initialized
      if (this.series) {
        this.lastCandle = null;
        this.oldestCandleTime = null;
        this.store.dispatch(joinPair({ symbol }));
        this.store.dispatch(loadCandles({ symbol, timeframe, limit: 100 }));
      }
    });
  }

  ngAfterViewInit(): void {
    const el = this.chartContainer().nativeElement;

    this.chart = createChart(el, {
      layout: {
        background: { type: ColorType.Solid, color: '#0F172A' },
        textColor: '#94A3B8'
      },
      grid: {
        vertLines: { color: '#1E293B' },
        horzLines: { color: '#1E293B' }
      },
      rightPriceScale: { borderColor: '#334155' },
      timeScale: {
        borderColor: '#334155',
        timeVisible: true,
        secondsVisible: false
      }
    });

    this.series = this.chart.addCandlestickSeries({
      upColor: '#10B981',
      downColor: '#EF4444',
      borderUpColor: '#10B981',
      borderDownColor: '#EF4444',
      wickUpColor: '#10B981',
      wickDownColor: '#EF4444'
    });

    // Subscribe to candle changes and update chart
    this.sub = this.store.select(selectCandlesForSelectedSymbol).subscribe(candles => {
      if (candles.length > 0) {
        const chartData: CandlestickData<Time>[] = candles.map(candle => ({
          time: (candle.timestamp / 1000) as Time,
          open: candle.open,
          high: candle.high,
          low: candle.low,
          close: candle.close
        }));
        this.series.setData(chartData);
        this.lastCandle = chartData[chartData.length - 1] ?? null;
        this.oldestCandleTime = chartData[0]?.time ?? null;
      }
    });

    // Reactive live tick subscription using switchMap
    this.tickSub = this.store.select(selectSelectedChartSymbol).pipe(
      switchMap(symbol => this.store.select(selectTickBySymbol(symbol)))
    ).subscribe(tick => {
      if (tick) {
        this.updateLiveCandle(tick);
      }
    });
  }

  private updateLiveCandle(tick: ForexTick): void {
    const currentTime = Math.floor(tick.timestamp / 1000) as Time;

    // Skip stale ticks that are older than the oldest candle in the series
    if (this.oldestCandleTime !== null && (currentTime as number) < (this.oldestCandleTime as number)) {
      return;
    }

    if (this.lastCandle && this.lastCandle.time === currentTime) {
      this.lastCandle = {
        time: currentTime,
        open: this.lastCandle.open,
        high: Math.max(this.lastCandle.high, tick.price),
        low: Math.min(this.lastCandle.low, tick.price),
        close: tick.price
      };
    } else {
      this.lastCandle = {
        time: currentTime,
        open: tick.price,
        high: tick.price,
        low: tick.price,
        close: tick.price
      };
    }

    this.series.update(this.lastCandle);
  }

  protected readonly timeframes = ['1m', '5m', '15m', '1h', '4h', '1d'];

  protected changeTimeframe(timeframe: string): void {
    this.store.dispatch(selectChartTimeframe({ timeframe }));
  }

  protected changeSymbol(symbol: string): void {
    this.store.dispatch(selectChartSymbol({ symbol }));
  }

  ngOnDestroy(): void {
    this.sub?.unsubscribe();
    this.tickSub?.unsubscribe();
    this.chart?.remove();
  }
}
