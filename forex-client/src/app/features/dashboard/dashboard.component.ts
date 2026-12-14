import { Component } from '@angular/core';
import { TickerTableComponent } from './components/ticker-table/ticker-table.component';
import { ChartComponent } from './components/chart/chart.component';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [TickerTableComponent, ChartComponent],
  template: `
    <div class="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      
      <!-- Top Navigation Bar -->
      <header class="h-16 bg-slate-900 border-b border-slate-800 flex items-center justify-between px-6 shadow-lg">
        <div class="flex items-center space-x-3">
          <svg class="w-8 h-8 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"></path>
          </svg>
          <h1 class="text-xl font-bold tracking-tight">Angular<span class="text-blue-500">FX</span></h1>
        </div>
        
        <div class="flex items-center space-x-4">
          <span class="text-sm text-slate-400">Account Balance:</span>
          <span class="text-lg font-mono font-bold text-emerald-400">$10,000.00</span>
        </div>
      </header>

      <!-- Main Content Area -->
      <main class="flex-1 p-6 grid grid-cols-1 lg:grid-cols-4 gap-6">
        
        <!-- Left Sidebar: Watchlist -->
        <aside class="lg:col-span-1 bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-2xl h-fit">
          <h3 class="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-4">Watchlist</h3>
          <ul class="space-y-2">
            <li class="p-3 rounded-lg bg-slate-800/50 hover:bg-slate-800 cursor-pointer transition flex justify-between">
              <span class="font-medium">EUR/USD</span>
              <span class="text-emerald-400 font-mono text-sm">1.0849</span>
            </li>
            <li class="p-3 rounded-lg hover:bg-slate-800 cursor-pointer transition flex justify-between">
              <span class="font-medium">GBP/USD</span>
              <span class="text-rose-500 font-mono text-sm">1.2610</span>
            </li>
            <li class="p-3 rounded-lg hover:bg-slate-800 cursor-pointer transition flex justify-between">
              <span class="font-medium">USD/JPY</span>
              <span class="text-emerald-400 font-mono text-sm">148.25</span>
            </li>
          </ul>
        </aside>

        <!-- Right Content: Chart and Table -->
        <section class="lg:col-span-3 flex flex-col space-y-6">
          <app-forex-chart />
          <app-ticker-table />
        </section>
      </main>

      <!-- Footer -->
      <footer class="h-12 border-t border-slate-800 flex items-center justify-center text-xs text-slate-500">
        Data provided by Finnhub.io • Built with Angular 21, NgRx 21, and Tailwind CSS
      </footer>

    </div>
  `
})
export class DashboardComponent {}