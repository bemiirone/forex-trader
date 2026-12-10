// Define the exact shape of your data once
export interface ForexTick {
  symbol: string;
  price: number;
  timestamp: number;
  direction?: 'up' | 'down';
}

export interface Candle {
  symbol: string;
  timestamp: number;
  open: number;
  high: number;
  low: number;
  close: number;
}