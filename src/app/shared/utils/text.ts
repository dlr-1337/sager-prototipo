export function textMatch(value: unknown, query: unknown): boolean {
  return String(value ?? '').toLowerCase().includes(String(query ?? '').toLowerCase());
}

export function uniqueValues<T>(items: T[], key: keyof T): string[] {
  return [...new Set(items.map((item) => item[key]).filter(Boolean).map(String))];
}

export function initialsFromName(name: string): string {
  return name
    .split(' ')
    .filter(Boolean)
    .map((part) => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();
}

export function parseDemoDate(value: string): Date {
  return new Date(String(value || '').replace(' ', 'T'));
}

export function todayIsoDate(): string {
  return new Date().toISOString().slice(0, 10);
}

