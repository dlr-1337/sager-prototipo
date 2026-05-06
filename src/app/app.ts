import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ThemeService } from './core/services/theme.service';
import { ToastComponent } from './components/ui/ui-components';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, ToastComponent],
  template: `
    <router-outlet />
    <app-toast />
  `,
  styleUrl: './app.css',
})
export class App {
  private readonly theme = inject(ThemeService);

  constructor() {
    this.theme.applyDefaultTheme();
  }
}
