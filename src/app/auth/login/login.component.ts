import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { finalize } from 'rxjs';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css',
})
export class LoginComponent {
  private readonly auth = inject(AuthService);
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);

  loading = false;
  error = '';
  readonly demoAccounts = [
    { role: 'Gestor', email: 'ana.coordenadora@ifgoiano.edu.br' },
    { role: 'Supervisor', email: 'lucia.pacheco@ifgoiano.edu.br' },
    { role: 'Residente', email: 'ana.silva@estudante.ifgoiano.edu.br' },
  ];

  readonly form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required],
  });

  submit(): void {
    if (this.form.invalid || this.loading) {
      this.form.markAllAsTouched();
      return;
    }

    this.loading = true;
    this.error = '';

    this.auth
      .login(this.form.getRawValue())
      .pipe(finalize(() => (this.loading = false)))
      .subscribe({
        next: (response) => void this.router.navigate(['/', response.user.role]),
        error: () => {
          this.error = 'Não foi possível conectar ao servidor.';
        },
      });
  }

  useDemo(email: string): void {
    this.form.setValue({ email, password: 'demo' });
    this.error = '';
  }
}
