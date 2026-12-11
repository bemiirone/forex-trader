import { Candle } from '../models/candle.model';
import { ForexTick } from '@shared/models';

// In-memory buffer to accumulate ticks for the current minute
const candleBuffer: Map<string, {
  open: number;
  high: number;
  low: number;
  close: number;
  timestamp: number;
}> = new Map();

/**
 * Process a live tick and update the current minute's candle
 */
export const processTick = async (tick: ForexTick) => {
  const { symbol, price, timestamp } = tick;
  
  // Calculate the start of the current minute (floor to nearest minute)
  const minuteStart = Math.floor(timestamp / 60000) * 60000;
  const bufferKey = `${symbol}-${minuteStart}`;

  if (!candleBuffer.has(bufferKey)) {
    // First tick of this minute - initialize the candle
    candleBuffer.set(bufferKey, {
      open: price,
      high: price,
      low: price,
      close: price,
      timestamp: minuteStart
    });
  } else {
    // Update the existing candle's high/low/close
    const candle = candleBuffer.get(bufferKey)!;
    candle.high = Math.max(candle.high, price);
    candle.low = Math.min(candle.low, price);
    candle.close = price;
  }

  // Save the updated candle to MongoDB (upsert)
  const currentCandle = candleBuffer.get(bufferKey)!;
  await Candle.findOneAndUpdate(
    { symbol, timestamp: minuteStart },
    {
      symbol,
      timestamp: minuteStart,
      open: currentCandle.open,
      high: currentCandle.high,
      low: currentCandle.low,
      close: currentCandle.close
    },
    { upsert: true, new: true }
  );
};

/**
 * Clean up old candles from memory (keep only the last 5 minutes)
 */
setInterval(() => {
  const fiveMinutesAgo = Date.now() - (5 * 60 * 1000);
  
  for (const [key, candle] of candleBuffer.entries()) {
    if (candle.timestamp < fiveMinutesAgo) {
      candleBuffer.delete(key);
    }
  }
}, 60 * 1000); // Run every minute