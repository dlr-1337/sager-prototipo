import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { catchError, filter, map, of } from 'rxjs';
import { ExitRequestsService } from '../../core/services/api/exit-requests.service';
import { AuthService } from '../../core/services/auth.service';
import { AvatarComponent, IconComponent } from '../ui/ui-components';
import { initialsFromName } from '../../shared/utils/text';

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
  templateUrl: './main-layout.component.html',
  styleUrl: './main-layout.component.css',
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
