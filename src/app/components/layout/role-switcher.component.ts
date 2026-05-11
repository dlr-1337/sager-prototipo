import { CommonModule } from '@angular/common';
import { Component, OnDestroy, OnInit, inject, signal } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { Subscription, filter } from 'rxjs';

interface RoleOption {
  id: 'gestor' | 'supervisor' | 'residente';
  label: string;
  path: string;
}

const ROLE_OPTIONS: RoleOption[] = [
  { id: 'gestor', label: 'Gestor', path: '/gestor' },
  { id: 'supervisor', label: 'Supervisor', path: '/supervisor' },
  { id: 'residente', label: 'Residente', path: '/residente' },
];

@Component({
  selector: 'app-role-switcher',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="role-switcher" [class.collapsed]="collapsed()" *ngIf="visible()">
      <span class="role-switcher-label">Ver como:</span>
      <button
        *ngFor="let role of roles"
        type="button"
        [class.active]="activeRole() === role.id"
        (click)="go(role.path)"
      >
        {{ role.label }}
      </button>
      <button
        class="role-switcher-toggle"
        type="button"
        (click)="collapsed.set(!collapsed())"
        [title]="collapsed() ? 'Expandir' : 'Recolher'"
      >
        {{ collapsed() ? 'Ver' : '×' }}
      </button>
    </div>
  `,
  styleUrl: './role-switcher.component.css',
})
export class RoleSwitcherComponent implements OnInit, OnDestroy {
  private readonly router = inject(Router);
  private subscription: Subscription | null = null;

  readonly roles = ROLE_OPTIONS;
  readonly collapsed = signal(false);
  readonly activeRole = signal<RoleOption['id'] | null>(null);
  readonly visible = signal(false);

  ngOnInit(): void {
    this.syncFromUrl();
    this.subscription = this.router.events
      .pipe(filter((event): event is NavigationEnd => event instanceof NavigationEnd))
      .subscribe(() => this.syncFromUrl());
  }

  ngOnDestroy(): void {
    this.subscription?.unsubscribe();
  }

  go(path: string): void {
    void this.router.navigate([path]);
  }

  private syncFromUrl(): void {
    const url = this.router.url.split('?')[0];
    const active = this.roles.find((role) => url === role.path || url.startsWith(`${role.path}/`));
    this.activeRole.set(active?.id ?? null);
    this.visible.set(!!active);
    if (typeof window !== 'undefined' && window.innerWidth <= 480) {
      this.collapsed.set(true);
    }
  }
}
