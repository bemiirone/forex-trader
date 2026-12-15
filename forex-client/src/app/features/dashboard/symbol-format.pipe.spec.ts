import { SymbolFormatPipe } from './symbol-format.pipe';

describe('SymbolFormatPipe', () => {
  let pipe: SymbolFormatPipe;

  beforeEach(() => {
    pipe = new SymbolFormatPipe();
  });

  it('should create an instance', () => {
    expect(pipe).toBeTruthy();
  });

  it('should remove "OANDA:" prefix and replace "_" with "/"', () => {
    expect(pipe.transform('OANDA:EUR_USD')).toBe('EUR/USD');
  });

  it('should handle GBP/USD format', () => {
    expect(pipe.transform('OANDA:GBP_USD')).toBe('GBP/USD');
  });

  it('should handle JPY pairs', () => {
    expect(pipe.transform('OANDA:USD_JPY')).toBe('USD/JPY');
  });

  it('should handle AUD pairs', () => {
    expect(pipe.transform('OANDA:AUD_USD')).toBe('AUD/USD');
  });

  it('should pass through strings without "OANDA:" prefix unchanged', () => {
    expect(pipe.transform('EUR_USD')).toBe('EUR/USD');
  });

  it('should pass through strings without "_" unchanged', () => {
    expect(pipe.transform('OANDA:EURUSD')).toBe('EURUSD');
  });

  it('should handle an empty string', () => {
    expect(pipe.transform('')).toBe('');
  });
});
