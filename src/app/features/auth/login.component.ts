import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="login-page">
      <div class="login-card">
        <div class="login-logo">
          <div class="logo-mark">SG</div>
          <div class="logo-text">
            <div class="logo-name">SAGER</div>
            <div class="logo-sub">IF Goiano · Campus Urutaí</div>
          </div>
        </div>
        <h2 class="login-title">Bem-vindo</h2>
        <p class="login-sub">Sistema de Apoio à Gestão de Residentes</p>

        <form [formGroup]="form" (ngSubmit)="submit()">
          <div class="field">
            <label class="label" for="email">E-mail institucional</label>
            <input
              id="email"
              class="input"
              type="email"
              formControlName="email"
              placeholder="seu.email@ifgoiano.edu.br"
              autofocus
              (input)="error = ''"
            />
          </div>
          <div class="field">
            <label class="label" for="password">Senha</label>
            <input id="password" class="input" type="password" formControlName="password" placeholder="••••••••" (input)="error = ''" />
          </div>

          <div class="form-error" *ngIf="error">{{ error }}</div>
          <button type="submit" class="btn btn-primary btn-block btn-lg">Entrar</button>

          <div class="login-help">
            <div class="login-help-title">Contas de demonstração</div>
            <button
              type="button"
              class="login-help-item"
              *ngFor="let account of auth.demoAccounts"
              (click)="useDemo(account.email)"
            >
              <span class="login-help-role">{{ roleLabel(account.role) }}</span>
              <span class="login-help-email">{{ account.email }}</span>
            </button>
            <div class="login-help-note">Use qualquer senha — protótipo demonstrativo.</div>
          </div>
        </form>
      </div>
    </div>
  `,
})
export class LoginComponent {
  readonly auth = inject(AuthService);
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);

  error = '';
  readonly form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required],
  });

  submit(): void {
    const result = this.auth.login(this.form.controls.email.value, this.form.controls.password.value);
    if (!result.ok) {
      this.error = result.message;
      return;
    }

    void this.router.navigate(['/', result.user.role]);
  }

  useDemo(email: string): void {
    this.form.setValue({ email, password: 'demo' });
    this.error = '';
  }

  roleLabel(role: string): string {
    return role === 'gestor' ? 'Gestor' : role === 'supervisor' ? 'Supervisor' : 'Residente';
  }
}

