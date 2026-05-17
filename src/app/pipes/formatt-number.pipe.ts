import { Pipe, PipeTransform } from '@angular/core';
import { formatCurrency }      from '@angular/common';

@Pipe({
  name: 'formattNumber',
})
export class FormattNumberPipe implements PipeTransform {
  transform(
    value: number,
    decimals: 0 | 2 | 5 = 2,
    currencyCode: string = 'EUR',
    display: 'code' | 'symbol' | 'symbol-narrow' | string | boolean = 'symbol',
    locale: string = 'it'
  ): string | null {
    // Si no tiene valor, usar 0 por defecto
    if (value == null) {
      value = 0;
    }

    // Redondear según los decimales especificados
    const roundedValue =
      Math.round(value * Math.pow(10, decimals)) / Math.pow(10, decimals);

    // Configurar el formato de decimales
    const digitsInfo = `1.${decimals}-${decimals}`;

    return formatCurrency(roundedValue, locale, '', currencyCode, digitsInfo);
  }
}
