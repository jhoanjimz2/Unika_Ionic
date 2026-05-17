import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'shortCurrency'
})
export class ShortCurrencyPipe implements PipeTransform {

  transform(value: number, currencySymbol: string = '€'): string {
    if (value === null || value === undefined || isNaN(value)) return '';

    let suffix = '';
    let shortValue: number = value;

    if (value >= 1_000_000_000) {
      shortValue = value / 1_000_000_000;
      suffix = 'B';
    } else if (value >= 1_000_000) {
      shortValue = value / 1_000_000;
      suffix = 'M';
    } else if (value >= 1_000) {
      shortValue = value / 1_000;
      suffix = 'k';
    }

    const formattedValue = shortValue % 1 === 0 ? shortValue.toFixed(0) : shortValue.toFixed(2);

    return `${currencySymbol}${formattedValue}${suffix}`;
  }
}
