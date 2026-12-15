import { Request, Response } from 'express';
import { getAggregatedCandles } from '../utils/historicalAggregator';

export const getCandles = async (req: Request, res: Response) => {
  try {
    const symbol = req.params.symbol as string;
    const timeframe = (req.query.timeframe as string) || '1m';
    const limit = Number(req.query.limit) || 100;

    // Use the new aggregator utility
    const candles = await getAggregatedCandles(
      symbol,
      timeframe as string,
      limit
    );

    res.json(candles);
  } catch (error) {
    console.error('Error fetching candles:', error);
    res.status(500).json({ error: 'Failed to fetch candles' });
  }
};