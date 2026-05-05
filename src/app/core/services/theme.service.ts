import { DOCUMENT } from '@angular/common';
import { Injectable, inject } from '@angular/core';

const PRIMARY_COLORS = {
  green: { soft: '#f0f7f0', border: '#b8dcb8', main: '#256628', hover: '#1b4d1e' },
};

@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly document = inject(DOCUMENT);

  applyDefaultTheme(): void {
    const root = this.document.documentElement;
    const color = PRIMARY_COLORS.green;

    root.dataset['theme'] = 'light';
    root.dataset['density'] = 'comfortable';
    root.style.setProperty('--primary', color.main);
    root.style.setProperty('--primary-hover', color.hover);
    root.style.setProperty('--primary-soft', color.soft);
    root.style.setProperty('--primary-border', color.border);
  }
}

