import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { Router } from '@angular/router';
import { forkJoin, finalize } from 'rxjs';
import type { ExitRequest, Notice, Resident, WarningNotice } from '../../../core/models';
import { ExitRequestsService } from '../../../core/services/api/exit-requests.service';
import { NoticesService } from '../../../core/services/api/notices.service';
import { ResidentsService } from '../../../core/services/api/residents.service';
import { WarningsService } from '../../../core/services/api/warnings.service';
import { EmptyStateComponent, ErrorStateComponent, LoadingStateComponent } from '../../../components/state';
import { BadgeComponent, IconComponent, StatusBadgeComponent } from '../../../components/ui/ui-components';
import { DateOnlyPipe } from '../../../shared/utils/date-only.pipe';

@Component({
  selector: 'app-resident-home',
  standalone: true,
  imports: [CommonModule, IconComponent, BadgeComponent, StatusBadgeComponent, DateOnlyPipe, LoadingStateComponent, ErrorStateComponent, EmptyStateComponent],
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css', '../residente.shared.css'],
})
export class ResidentHomeComponent implements OnInit {
  private readonly residentsService = inject(ResidentsService);
  private readonly exitRequestsService = inject(ExitRequestsService);
  private readonly noticesService = inject(NoticesService);
  private readonly warningsService = inject(WarningsService);
  private readonly router = inject(Router);

  loading = false;
  error = '';
  me: Resident | null = null;
  exits: ExitRequest[] = [];
  notices: Notice[] = [];
  warnings: WarningNotice[] = [];

  ngOnInit(): void {
    this.loadHome();
  }

  get unreadWarnings(): number {
    return this.warnings.filter((warning) => !warning.read).length;
  }

  get lastExit(): ExitRequest | undefined {
    return this.exits[0];
  }

  get latestNotices(): Notice[] {
    return this.notices.slice(0, 2);
  }

  loadHome(): void {
    this.loading = true;
    this.error = '';

    forkJoin({
      me: this.residentsService.me(),
      exits: this.exitRequestsService.listMine(),
      notices: this.noticesService.list(),
      warnings: this.warningsService.listMine(),
    })
      .pipe(finalize(() => (this.loading = false)))
      .subscribe({
        next: ({ me, exits, notices, warnings }) => {
          this.me = me;
          this.exits = exits;
          this.notices = notices;
          this.warnings = warnings;
        },
        error: () => {
          this.error = 'Não foi possível carregar o início do residente.';
          this.me = null;
          this.exits = [];
          this.notices = [];
          this.warnings = [];
        },
      });
  }

  go(path: string): void {
    void this.router.navigate([path]);
  }
}
