import { Injectable, computed, signal } from '@angular/core';
import type { AuthUser, DemoAccount, UserRole } from '../models/sager.models';

const DEMO_ACCOUNTS: DemoAccount[] = [
  { email: 'ana.coordenadora@ifgoiano.edu.br', name: 'Ana Coordenadora', role: 'gestor' },
  { email: 'lucia.pacheco@ifgoiano.edu.br', name: 'Lúcia Pacheco', role: 'supervisor' },
  { email: 'ana.silva@estudante.ifgoiano.edu.br', name: 'Ana Silva', role: 'residente' },
];

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly currentUserState = signal<AuthUser | null>(null);

  readonly currentUser = this.currentUserState.asReadonly();
  readonly isLoggedIn = computed(() => this.currentUserState() !== null);
  readonly demoAccounts = DEMO_ACCOUNTS;

  login(email: string, password: string): { ok: true; user: AuthUser } | { ok: false; message: string } {
    if (!email || !password) {
      return { ok: false, message: 'Preencha e-mail e senha para continuar.' };
    }

    const account = DEMO_ACCOUNTS.find((item) => item.email === email.trim().toLowerCase());
    if (!account) {
      return { ok: false, message: 'E-mail não cadastrado no sistema.' };
    }

    const user: AuthUser = { ...account };
    this.currentUserState.set(user);
    return { ok: true, user };
  }

  logout(): void {
    this.currentUserState.set(null);
  }

  hasRole(role: UserRole): boolean {
    return this.currentUserState()?.role === role;
  }
}

