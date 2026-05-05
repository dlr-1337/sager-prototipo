import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'dateOnly',
  standalone: true,
})
export class DateOnlyPipe implements PipeTransform {
  transform(value: string | null | undefined): string {
    if (!value) return '';

    const [date] = value.split(' ');
    const [year, month, day] = date.split('-');
    if (!year || !month || !day) return value;

    return `${day}/${month}/${year}`;
  }
}

