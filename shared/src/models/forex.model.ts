export interface ForexTick {
  symbol: string;
  price: number;
  timestamp: number;
  previousPrice?: number;
  direction?: 'up' | 'down';
}

export interface Candle {
  symbol: string;
  timestamp: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}


// Client -> Server
export interface JoinRoomPayload {
  symbol: string; 
}
