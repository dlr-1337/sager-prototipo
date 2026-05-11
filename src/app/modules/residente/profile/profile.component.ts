import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { Router } from '@angular/router';
import { finalize } from 'rxjs';
import type { Resident } from '../../../core/models';
import { ResidentsService } from '../../../core/services/api/residents.service';
import { AuthService } from '../../../core/services/auth.service';
import { EmptyStateComponent, ErrorStateComponent, LoadingStateComponent } from '../../../components/state';
import { AvatarComponent, BadgeComponent, IconComponent } from '../../../components/ui/ui-components';
import { DateOnlyPipe } from '../../../shared/utils/date-only.pipe';
import { initialsFromName } from '../../../shared/utils/text';

@Component({
  selector: 'app-resident-profile',
  standalone: true,
  imports: [CommonModule, AvatarComponent, BadgeComponent, IconComponent, DateOnlyPipe, LoadingStateComponent, ErrorStateComponent, EmptyStateComponent],
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.css', '../residente.shared.css'],
})
export class ResidentProfileComponent implements OnInit {
  private readonly residentsService = inject(ResidentsService);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  loading = false;
  error = '';
  me: Resident | null = null;

  ngOnInit(): void {
    this.loadProfile();
  }

  get avatarInitials(): string {
    return this.me?.photo || initialsFromName(this.me?.name ?? '');
  }

  loadProfile(): void {
    this.loading = true;
    this.error = '';

    this.residentsService
      .me()
      .pipe(finalize(() => (this.loading = false)))
      .subscribe({
        next: (me) => (this.me = me),
        error: () => {
          this.error = 'Não foi possível carregar seu perfil.';
          this.me = null;
        },
      });
  }

  logout(): void {
    this.auth.logout();
    void this.router.navigate(['/login']);
  }
}
