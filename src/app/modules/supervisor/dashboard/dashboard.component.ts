import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { Router } from '@angular/router';
import { forkJoin, finalize } from 'rxjs';
import { CleaningService } from '../../../core/services/api/cleaning.service';
import { ExitRequestsService } from '../../../core/services/api/exit-requests.service';
import { RollCallService } from '../../../core/services/api/roll-call.service';
import { EmptyStateComponent, ErrorStateComponent, LoadingStateComponent } from '../../../components/state';
import { BadgeComponent, IconComponent, StatCardComponent } from '../../../components/ui/ui-components';

@Component({
  selector: 'app-supervisor-dashboard',
  standalone: true,
  imports: [CommonModule, IconComponent, StatCardComponent, BadgeComponent, LoadingStateComponent, ErrorStateComponent, EmptyStateComponent],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css', '../supervisor.shared.css'],
})
export class SupervisorDashboardComponent implements OnInit {
  private readonly rollCallService = inject(RollCallService);
  private readonly exitRequestsService = inject(ExitRequestsService);
  private readonly cleaningService = inject(CleaningService);
  private readonly router = inject(Router);

  loading = false;
  error = '';
  minorsToday = 0;
  checkedIn = 0;
  pendingExits = 0;
  cleaningEvaluations = 0;

  ngOnInit(): void {
    this.loadDashboard();
  }

  loadDashboard(): void {
    this.loading = true;
    this.error = '';

    forkJoin({
      rollCall: this.rollCallService.today(),
      exits: this.exitRequestsService.list(),
      cleaningHistory: this.cleaningService.history(),
    })
      .pipe(finalize(() => (this.loading = false)))
      .subscribe({
        next: ({ rollCall, exits, cleaningHistory }) => {
          this.minorsToday = rollCall.length;
          this.checkedIn = rollCall.filter((entry) => !!entry.status).length;
          this.pendingExits = exits.filter((request) => request.status === 'Pendente').length;
          this.cleaningEvaluations = cleaningHistory.length;
        },
        error: () => {
          this.error = 'Não foi possível carregar o painel do supervisor.';
          this.minorsToday = 0;
          this.checkedIn = 0;
          this.pendingExits = 0;
          this.cleaningEvaluations = 0;
        },
      });
  }

  go(path: string): void {
    void this.router.navigate([path]);
  }
}
