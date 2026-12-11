import { Schema, model } from 'mongoose';

const CandleSchema = new Schema({
  symbol: { type: String, required: true, index: true },
  timestamp: { type: Number, required: true },
  open: { type: Number, required: true },
  high: { type: Number, required: true },
  low: { type: Number, required: true },
  close: { type: Number, required: true },
  volume: { type: Number, default: 0 }
});

CandleSchema.index({ symbol: 1, timestamp: -1 });

export const Candle = model('Candle', CandleSchema);