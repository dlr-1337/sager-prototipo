import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { catchError, filter, map, of } from 'rxjs';
import { ExitRequestsService } from '../core/services/api/exit-requests.service';
import { AuthService } from '../core/services/auth.service';
import { AvatarComponent, IconComponent } from '../shared/ui/ui-components';
import { initialsFromName } from '../shared/utils/text';

interface NavItem {
  label: string;
  icon: string;
  path: string;
  pendingBadge?: boolean;
}

const GESTOR_NAV: NavItem[] = [
  { label: 'Dashboard', icon: 'home', path: '/gestor' },
  { label: 'Residentes', icon: 'users', path: '/gestor/residentes' },
  { label: 'Supervisores', icon: 'user', path: '/gestor/supervisores' },
  { label: 'Quartos', icon: 'bed', path: '/gestor/quartos' },
  { label: 'Relatorios', icon: 'chart', path: '/gestor/relatorios' },
];

const SUPERVISOR_NAV: NavItem[] = [
  { label: 'Inicio', icon: 'home', path: '/supervisor' },
  { label: 'Chamada noturna', icon: 'moon', path: '/supervisor/chamada' },
  { label: 'Saidas', icon: 'door', path: '/supervisor/saidas', pendingBadge: true },
  { label: 'Limpeza', icon: 'sparkles', path: '/supervisor/limpeza' },
  { label: 'Notificar advertencia', icon: 'warning', path: '/supervisor/advertencias' },
  { label: 'Residentes', icon: 'users', path: '/supervisor/residentes' },
  { label: 'Relatorios', icon: 'chart', path: '/supervisor/relatorios' },
];

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive, IconComponent, AvatarComponent],
  template: `
    <div class="app">
      <aside class="sidebar" [class.open]="sidebarOpen()">
        <div class="sidebar-header">
          <div class="logo-mark">SG</div>
          <div class="logo-text">
            <div class="logo-name">SAGER</div>
            <div class="logo-sub">IF Goiano - Urutai</div>
          </div>
        </div>

        <nav class="sidebar-nav">
          <a
            *ngFor="let item of navItems"
            class="nav-item"
            [routerLink]="item.path"
            routerLinkActive="active"
            [routerLinkActiveOptions]="{ exact: item.path === basePath }"
            (click)="sidebarOpen.set(false)"
          >
            <span class="icon"><app-icon [name]="item.icon" /></span>
            <span>{{ item.label }}</span>
            <span class="badge" *ngIf="item.pendingBadge && (pendingExits$ | async) as pending">{{ pending }}</span>
          </a>
        </nav>

        <div class="sidebar-user" *ngIf="auth.currentUser() as user">
          <app-avatar [initials]="initials(user.name)" />
          <div class="user-info">
            <div class="user-name">{{ user.name }}</div>
            <div class="user-role">{{ user.role === 'gestor' ? 'Gestor - AE' : 'Supervisor' }}</div>
          </div>
          <button class="btn btn-ghost btn-sm" type="button" (click)="logout()" title="Sair">
            <app-icon name="logout" />
          </button>
        </div>
      </aside>

      <div class="sidebar-overlay" *ngIf="sidebarOpen()" (click)="sidebarOpen.set(false)"></div>

      <main class="main">
        <div class="page-header">
          <button class="mobile-menu-btn" type="button" (click)="sidebarOpen.set(true)" aria-label="Menu">
            <app-icon name="menu" />
          </button>
          <div class="flex-1">
            <h1 class="page-title">{{ title() }}</h1>
            <div class="page-subtitle">{{ subtitle() }}</div>
          </div>
        </div>
        <div class="page-content">
          <router-outlet />
        </div>
      </main>
    </div>
  `,
})
export class MainLayoutComponent implements OnInit {
  readonly auth = inject(AuthService);
  private readonly exitRequestsService = inject(ExitRequestsService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  readonly sidebarOpen = signal(false);
  readonly title = signal('');
  readonly subtitle = signal('');
  readonly pendingExits$ = this.exitRequestsService.list().pipe(
    map((items) => items.filter((item) => item.status === 'Pendente').length),
    catchError(() => of(0)),
  );

  navItems: NavItem[] = GESTOR_NAV;
  basePath = '/gestor';

  ngOnInit(): void {
    this.configureNav();
    this.updateTitle();
    this.router.events.pipe(filter((event): event is NavigationEnd => event instanceof NavigationEnd)).subscribe(() => {
      this.configureNav();
      this.updateTitle();
    });
  }

  initials(name: string): string {
    return initialsFromName(name);
  }

  logout(): void {
    this.auth.logout();
    void this.router.navigate(['/login']);
  }

  private configureNav(): void {
    const root = this.router.url.startsWith('/supervisor') ? 'supervisor' : 'gestor';
    this.navItems = root === 'supervisor' ? SUPERVISOR_NAV : GESTOR_NAV;
    this.basePath = root === 'supervisor' ? '/supervisor' : '/gestor';
  }

  private updateTitle(): void {
    let activeRoute = this.route;
    while (activeRoute.firstChild) {
      activeRoute = activeRoute.firstChild;
    }
    this.title.set(activeRoute.snapshot.data['title'] ?? 'SAGER');
    this.subtitle.set(activeRoute.snapshot.data['subtitle'] ?? '');
  }
}
