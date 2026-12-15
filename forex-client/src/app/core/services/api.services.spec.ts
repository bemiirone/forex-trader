import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { ApiService } from './api.services';
import { describe, it, beforeEach, afterEach, expect, vi } from 'vitest';

describe('ApiService', () => {
  let service: ApiService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [ApiService]
    });

    service = TestBed.inject(ApiService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('getCandles', () => {
    const baseUrl = 'http://localhost:3000/api';

    it('should make a GET request to the correct URL with default parameters', () => {
      const mockCandles = [
        { symbol: 'OANDA:EUR_USD', timestamp: 1000, open: 1.08, high: 1.09, low: 1.07, close: 1.085, volume: 100 }
      ];

      service.getCandles('OANDA:EUR_USD').subscribe(candles => {
        expect(candles).toEqual(mockCandles);
      });

      const req = httpMock.expectOne(`${baseUrl}/candles/OANDA:EUR_USD?timeframe=1m&limit=100`);
      expect(req.request.method).toBe('GET');
      req.flush(mockCandles);
    });

    it('should make a GET request with custom timeframe and limit', () => {
      const mockCandles: any[] = [];

      service.getCandles('OANDA:GBP_USD', '15m', 50).subscribe(candles => {
        expect(candles).toEqual(mockCandles);
      });

      const req = httpMock.expectOne(`${baseUrl}/candles/OANDA:GBP_USD?timeframe=15m&limit=50`);
      expect(req.request.method).toBe('GET');
      req.flush(mockCandles);
    });

    it('should handle an empty response', () => {
      service.getCandles('OANDA:USD_JPY').subscribe(candles => {
        expect(candles).toEqual([]);
      });

      const req = httpMock.expectOne(`${baseUrl}/candles/OANDA:USD_JPY?timeframe=1m&limit=100`);
      req.flush([]);
    });

    it('should propagate errors from the HTTP call', () => {
      service.getCandles('OANDA:EUR_USD').subscribe({
        next: () => {
          throw new Error('expected an error, not candles');
        },
        error: (error) => {
          expect(error.status).toBe(500);
        }
      });

      const req = httpMock.expectOne(`${baseUrl}/candles/OANDA:EUR_USD?timeframe=1m&limit=100`);
      req.flush('Internal Server Error', { status: 500, statusText: 'Internal Server Error' });
    });
  });
});
