import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'symbolFormat',
  standalone: true
})
export class SymbolFormatPipe implements PipeTransform {
  transform(symbol: string): string {
    return symbol.replace('OANDA:', '').replace('_', '/');
  }
}