import { CommonModule } from '@angular/common';
import { Component, HostListener, OnInit, inject, signal } from '@angular/core';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { AuthService } from '../core/services/auth.service';
import { IconComponent } from '../shared/ui/ui-components';

interface ResidentTab {
  id: string;
  label: string;
  icon: string;
  path: string;
}

const TABS: ResidentTab[] = [
  { id: 'home', label: 'Início', icon: 'home', path: '/residente' },
  { id: 'exits', label: 'Saídas', icon: 'door', path: '/residente/saidas' },
  { id: 'notices', label: 'Avisos', icon: 'bell', path: '/residente/avisos' },
  { id: 'ranking', label: 'Ranking', icon: 'trophy', path: '/residente/ranking' },
  { id: 'profile', label: 'Meu perfil', icon: 'user', path: '/residente/perfil' },
];

@Component({
  selector: 'app-resident-shell',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive, IconComponent],
  template: `
    <div class="resident-shell-wrap" [class.desktop]="isDesktop()">
      <div class="phone-shell">
        <div class="phone-header">
          <a *ngIf="!isDesktop() && currentPath() !== '/residente'" class="btn btn-ghost btn-sm" routerLink="/residente">
            <app-icon name="chevronLeft" />
          </a>
          <div *ngIf="isDesktop()" class="logo-mark logo-mark-small">SG</div>
          <div class="phone-title">{{ title() }}</div>
          <button class="btn btn-ghost btn-sm" type="button" (click)="logout()" title="Sair">
            <app-icon name="logout" />
          </button>
        </div>

        <div class="phone-tabbar">
          <a
            *ngFor="let tab of visibleTabs"
            class="tabbar-item"
            [routerLink]="tab.path"
            routerLinkActive="active"
            [routerLinkActiveOptions]="{ exact: tab.path === '/residente' }"
          >
            <app-icon [name]="tab.icon" className="ico tabbar-icon" />
            {{ tab.label }}
          </a>
        </div>

        <div class="phone-content">
          <router-outlet />
        </div>
      </div>
    </div>
  `,
})
export class ResidentShellComponent implements OnInit {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  readonly isDesktop = signal(typeof window !== 'undefined' && window.innerWidth >= 900);
  readonly currentPath = signal('/residente');
  readonly title = signal('SAGER');

  get visibleTabs(): ResidentTab[] {
    return this.isDesktop() ? TABS : TABS.slice(0, 4);
  }

  ngOnInit(): void {
    this.syncRouteState();
    this.router.events.pipe(filter((event): event is NavigationEnd => event instanceof NavigationEnd)).subscribe(() => this.syncRouteState());
  }

  @HostListener('window:resize')
  onResize(): void {
    this.isDesktop.set(window.innerWidth >= 900);
  }

  logout(): void {
    this.auth.logout();
    void this.router.navigate(['/login']);
  }

  private syncRouteState(): void {
    const path = this.router.url.split('?')[0];
    this.currentPath.set(path);
    const titles: Record<string, string> = {
      '/residente': 'SAGER',
      '/residente/saidas': 'Solicitações de Saída',
      '/residente/avisos': 'Avisos e Advertências',
      '/residente/ranking': 'Ranking de Organização',
      '/residente/perfil': 'Meu Perfil',
    };
    this.title.set(titles[path] ?? 'SAGER');
  }
}

