import { Candle } from '../models/candle.model';

/**
 * Fetches 1-minute candles from MongoDB and aggregates them 
 * into larger timeframes (5m, 15m, 1h, 4h, 1d) on-the-fly.
 */
export const getAggregatedCandles = async (
  symbol: string,
  timeframe: string,
  limit: number
): Promise<any[]> => {
  // Define timeframe durations in milliseconds
  const durations: Record<string, number> = {
    '1m': 60 * 1000,
    '5m': 5 * 60 * 1000,
    '15m': 15 * 60 * 1000,
    '1h': 60 * 60 * 1000,
    '4h': 4 * 60 * 60 * 1000,
    '1d': 24 * 60 * 60 * 1000
  };

  const bucketSize = durations[timeframe] || durations['1m'];
  
  // Calculate how many 1-minute candles we need to fetch to build the requested limit
  // e.g., for 1h candles, we need 60 1m candles per bucket.
  const candlesNeededPerBucket = bucketSize / (60 * 1000);
  const total1mCandlesNeeded = Math.ceil(candlesNeededPerBucket * limit * 1.2); // 20% buffer for gaps

  // Fetch the raw 1-minute candles, sorted newest first
  const oneMinuteCandles = await Candle.find({ symbol })
    .sort({ timestamp: -1 })
    .limit(total1mCandlesNeeded)
    .lean();

  if (oneMinuteCandles.length === 0) return [];

  // If the requested timeframe is 1m, just reverse and slice (no aggregation needed)
  if (timeframe === '1m') {
    return oneMinuteCandles.reverse().slice(-limit);
  }

  // Group 1m candles into larger timeframe buckets
  const buckets = new Map<number, {
    timestamp: number;
    open: number;
    high: number;
    low: number;
    close: number;
    volume?: number;
  }>();

  for (const candle of oneMinuteCandles) {
    // Floor the timestamp to the nearest bucket boundary
    const bucketTimestamp = Math.floor(candle.timestamp / bucketSize) * bucketSize;
    
    if (!buckets.has(bucketTimestamp)) {
      buckets.set(bucketTimestamp, {
        timestamp: bucketTimestamp,
        open: candle.open,
        high: candle.high,
        low: candle.low,
        close: candle.close,
        volume: candle.volume || 0
      });
    } else {
      const bucket = buckets.get(bucketTimestamp)!;
      bucket.high = Math.max(bucket.high, candle.high);
      bucket.low = Math.min(bucket.low, candle.low);
      bucket.close = candle.close; // The last close in the bucket becomes the bucket's close
      bucket.volume = (bucket.volume || 0) + (candle.volume || 0);
    }
  }

  // Convert map to array, sort oldest to newest, and return the requested limit
  return Array.from(buckets.values())
    .sort((a, b) => a.timestamp - b.timestamp)
    .slice(-limit);
};