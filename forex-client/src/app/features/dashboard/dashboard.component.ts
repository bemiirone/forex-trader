import { Component, ChangeDetectionStrategy } from '@angular/core';
import { TickerTableComponent } from './components/ticker-table/ticker-table.component';
import { ChartComponent } from './components/chart/chart.component';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [TickerTableComponent, ChartComponent],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class DashboardComponent {}