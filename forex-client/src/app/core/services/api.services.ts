import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Candle } from '@shared/models';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private http = inject(HttpClient);
  private baseUrl = 'http://localhost:3000/api';

  getCandles(symbol: string, timeframe: string = '1m', limit: number = 100): Observable<Candle[]> {
    return this.http.get<Candle[]>(
      `${this.baseUrl}/candles/${symbol}?timeframe=${timeframe}&limit=${limit}`
    );
  }
}