import { Pipe, PipeTransform } from '@angular/core';

/** 24900 halalas → "249 ر.س". Money stays a whole number until this last moment. */
@Pipe({ name: 'money' })
export class MoneyPipe implements PipeTransform {
  private readonly format = new Intl.NumberFormat('ar-SA-u-nu-latn', { style: 'currency', currency: 'SAR', minimumFractionDigits: 0 });
  transform(cents: number): string { return this.format.format(cents / 100); }
}
