import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { forkJoin, finalize } from 'rxjs';
import type { Block, Resident, WarningNotice } from '../../../core/models';
import { BlocksService } from '../../../core/services/api/blocks.service';
import { ResidentsService } from '../../../core/services/api/residents.service';
import { WarningsService } from '../../../core/services/api/warnings.service';
import { ToastService } from '../../../core/services/toast.service';
import { EmptyStateComponent, ErrorStateComponent, LoadingStateComponent } from '../../../components/state';
import {
  BadgeComponent,
  FilterFieldComponent,
  FilterPanelComponent,
  IconComponent,
  ModalComponent,
} from '../../../components/ui/ui-components';
import { DateOnlyPipe } from '../../../shared/utils/date-only.pipe';
import { textMatch, uniqueValues } from '../../../shared/utils/text';

@Component({
  selector: 'app-warnings-panel',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    IconComponent,
    BadgeComponent,
    FilterPanelComponent,
    FilterFieldComponent,
    ModalComponent,
    DateOnlyPipe,
    LoadingStateComponent,
    ErrorStateComponent,
    EmptyStateComponent,
  ],
  templateUrl: './warnings.component.html',
  styleUrls: ['./warnings.component.css', '../supervisor.shared.css'],
})
export class WarningsPanelComponent implements OnInit {
  private readonly warningsService = inject(WarningsService);
  private readonly residentsService = inject(ResidentsService);
  private readonly blocksService = inject(BlocksService);
  private readonly toast = inject(ToastService);
  private readonly fb = inject(FormBuilder);

  loading = false;
  error = '';
  viewing: WarningNotice | null = null;
  warnings: WarningNotice[] = [];
  residents: Resident[] = [];
  blocks: Block[] = [];

  readonly filters = this.fb.nonNullable.group({
    search: '',
    block: 'Todos',
    level: 'Todas',
    read: 'Todas',
    supervisor: 'Todos',
  });

  ngOnInit(): void {
    this.loadPage();
  }

  get supervisors(): string[] {
    return uniqueValues(this.warnings, 'supervisor');
  }

  get filteredWarnings(): WarningNotice[] {
    const filters = this.filters.getRawValue();
    return this.warnings.filter((warning) => {
      const resident = this.residents.find((item) => item.id === warning.residentId);
      return (
        (textMatch(warning.residentName, filters.search) || textMatch(warning.reason, filters.search) || textMatch(warning.description, filters.search)) &&
        (filters.block === 'Todos' || resident?.block === filters.block) &&
        (filters.level === 'Todas' || warning.level === filters.level) &&
        (filters.read === 'Todas' || (filters.read === 'Lidas' ? warning.read : !warning.read)) &&
        (filters.supervisor === 'Todos' || warning.supervisor === filters.supervisor)
      );
    });
  }

  loadPage(): void {
    this.loading = true;
    this.error = '';

    forkJoin({
      warnings: this.warningsService.list(),
      residents: this.residentsService.list(),
      blocks: this.blocksService.list(),
    })
      .pipe(finalize(() => (this.loading = false)))
      .subscribe({
        next: ({ warnings, residents, blocks }) => {
          this.warnings = warnings;
          this.residents = residents;
          this.blocks = blocks;
        },
        error: () => {
          this.error = 'Não foi possível carregar advertências.';
          this.warnings = [];
          this.residents = [];
          this.blocks = [];
        },
      });
  }

  resetFilters(): void {
    this.filters.setValue({ search: '', block: 'Todos', level: 'Todas', read: 'Todas', supervisor: 'Todos' });
  }

  levelKind(level: string): 'default' | 'warning' | 'danger' {
    return level === 'Grave' ? 'danger' : level === 'Média' || level === 'Media' || level.includes('dia') ? 'warning' : 'default';
  }

  openWarning(warning: WarningNotice): void {
    this.viewing = warning;
    if (warning.read) return;

    this.warningsService.markRead(warning.id).subscribe({
      next: (updated) => {
        this.viewing = updated;
        this.warnings = this.warnings.map((item) => (item.id === updated.id ? updated : item));
        this.toast.show('Advertência marcada como lida');
      },
      error: () => this.toast.show('Não foi possível marcar a advertência como lida'),
    });
  }
}
