import mongoose from 'mongoose';
import { Candle } from '../models/candle.model';
import dotenv from 'dotenv';

dotenv.config();

const SYMBOLS = ['EUR_USD', 'GBP_USD', 'USD_JPY'];

async function seed() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/forex_app');
  console.log('Connected to MongoDB');

  for (const symbol of SYMBOLS) {
    console.log(`Seeding historical data for ${symbol}...`);
    
    // Generate 100 fake candles for demo purposes
    // In production, you'd fetch from Alpha Vantage or Twelve Data REST API
    const now = Date.now();
    const candles = [];
    
    let basePrice = symbol === 'USD_JPY' ? 148.00 : 1.0850;
    
    for (let i = 100; i >= 0; i--) {
      const timestamp = now - (i * 60 * 1000);
      const open = basePrice;
      const change = (Math.random() - 0.5) * 0.0010; // Random walk
      const close = open + change;
      const high = Math.max(open, close) + Math.random() * 0.0005;
      const low = Math.min(open, close) - Math.random() * 0.0005;
      
      candles.push({
        symbol,
        timestamp,
        open,
        high,
        low,
        close
      });
      
      basePrice = close;
    }
    
    await Candle.insertMany(candles);
    console.log(`✅ Inserted ${candles.length} candles for ${symbol}`);
  }

  await mongoose.disconnect();
  console.log('Seeding complete!');
  process.exit(0);
}

seed().catch(err => {
  console.error('Seeding failed:', err);
  process.exit(1);
});