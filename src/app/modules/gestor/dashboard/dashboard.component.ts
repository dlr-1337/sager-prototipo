import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { Router } from '@angular/router';
import { forkJoin, finalize } from 'rxjs';
import { ExitRequestsService } from '../../../core/services/api/exit-requests.service';
import { ResidentsService } from '../../../core/services/api/residents.service';
import { RoomsService } from '../../../core/services/api/rooms.service';
import { IconComponent, StatCardComponent } from '../../../components/ui/ui-components';
import { ErrorStateComponent, LoadingStateComponent } from '../../../components/state';

@Component({
  selector: 'app-gestor-dashboard',
  standalone: true,
  imports: [CommonModule, IconComponent, StatCardComponent, LoadingStateComponent, ErrorStateComponent],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css', '../gestor.shared.css'],
})
export class GestorDashboardComponent implements OnInit {
  private readonly residentsService = inject(ResidentsService);
  private readonly roomsService = inject(RoomsService);
  private readonly exitRequestsService = inject(ExitRequestsService);
  private readonly router = inject(Router);

  loading = false;
  error = '';
  totalResidents = 0;
  totalRooms = 0;
  occupiedRooms = 0;
  minorCount = 0;
  pendingExits = 0;
  avgScore = '--';

  ngOnInit(): void {
    this.loadDashboard();
  }

  loadDashboard(): void {
    this.loading = true;
    this.error = '';

    forkJoin({
      residents: this.residentsService.list(),
      rooms: this.roomsService.list(),
      exits: this.exitRequestsService.list(),
    })
      .pipe(finalize(() => (this.loading = false)))
      .subscribe({
        next: ({ residents, rooms, exits }) => {
          this.totalResidents = residents.length;
          this.totalRooms = rooms.length;
          this.occupiedRooms = rooms.filter((room) => room.occupants > 0).length;
          this.minorCount = residents.filter((resident) => resident.minor).length;
          this.pendingExits = exits.filter((request) => request.status === 'Pendente').length;
          this.avgScore = residents.length
            ? (residents.reduce((sum, resident) => sum + resident.score, 0) / residents.length).toFixed(1)
            : '--';
        },
        error: () => {
          this.error = 'Não foi possível carregar os indicadores. Verifique se o backend está disponível.';
          this.totalResidents = 0;
          this.totalRooms = 0;
          this.occupiedRooms = 0;
          this.minorCount = 0;
          this.pendingExits = 0;
          this.avgScore = '--';
        },
      });
  }

  go(path: string): void {
    void this.router.navigate([path]);
  }
}
