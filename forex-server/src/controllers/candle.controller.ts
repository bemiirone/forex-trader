import { Request, Response } from 'express';
import { Candle } from '../models/candle.model';

export const getCandles = async (req: Request, res: Response) => {
  try {
    const { symbol } = req.params;
    const { timeframe = '1m', limit = 100 } = req.query;

    // Calculate time range based on timeframe
    let timeRange = 60 * 1000; // 1 minute in ms
    if (timeframe === '5m') timeRange = 5 * 60 * 1000;
    if (timeframe === '1h') timeRange = 60 * 60 * 1000;
    if (timeframe === '1d') timeRange = 24 * 60 * 60 * 1000;

    const startTime = Date.now() - (timeRange * Number(limit));

    const candles = await Candle.find({
      symbol,
      timestamp: { $gte: startTime }
    })
    .sort({ timestamp: 1 })
    .limit(Number(limit));

    res.json(candles);
  } catch (error) {
    console.error('Error fetching candles:', error);
    res.status(500).json({ error: 'Failed to fetch candles' });
  }
};