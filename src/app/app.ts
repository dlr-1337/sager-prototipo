import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ThemeService } from './core/services/theme.service';
import { ToastComponent } from './components/ui/ui-components';
import { RoleSwitcherComponent } from './components/layout/role-switcher.component';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, ToastComponent, RoleSwitcherComponent],
  template: `
    <router-outlet />
    <app-role-switcher />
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
