import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { forkJoin, finalize } from 'rxjs';
import type { Block, Resident } from '../../../core/models';
import { BlocksService } from '../../../core/services/api/blocks.service';
import { ResidentsService } from '../../../core/services/api/residents.service';
import { EmptyStateComponent, ErrorStateComponent, LoadingStateComponent } from '../../../components/state';
import { BadgeComponent, FilterFieldComponent, FilterPanelComponent, IconComponent } from '../../../components/ui/ui-components';
import { textMatch } from '../../../shared/utils/text';

@Component({
  selector: 'app-resident-ranking',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    IconComponent,
    BadgeComponent,
    FilterPanelComponent,
    FilterFieldComponent,
    LoadingStateComponent,
    ErrorStateComponent,
    EmptyStateComponent,
  ],
  templateUrl: './ranking.component.html',
  styleUrls: ['./ranking.component.css', '../residente.shared.css'],
})
export class ResidentRankingComponent implements OnInit {
  private readonly residentsService = inject(ResidentsService);
  private readonly blocksService = inject(BlocksService);
  private readonly fb = inject(FormBuilder);

  loading = false;
  error = '';
  period = 'Semanal';
  residents: Resident[] = [];
  blocks: Block[] = [];
  me: Resident | null = null;
  readonly periods = ['Semanal', 'Mensal', 'Semestral'];

  readonly filters = this.fb.nonNullable.group({
    search: '',
    block: 'Todos',
  });

  ngOnInit(): void {
    this.loadPage();
  }

  get ranked(): Resident[] {
    const filters = this.filters.getRawValue();
    return [...this.residents]
      .filter(
        (resident) =>
          (textMatch(resident.name, filters.search) || textMatch(resident.room, filters.search) || textMatch(resident.course, filters.search)) &&
          (filters.block === 'Todos' || resident.block === filters.block),
      )
      .sort((a, b) => b.score - a.score);
  }

  loadPage(): void {
    this.loading = true;
    this.error = '';

    forkJoin({
      residents: this.residentsService.list(),
      blocks: this.blocksService.list(),
      me: this.residentsService.me(),
    })
      .pipe(finalize(() => (this.loading = false)))
      .subscribe({
        next: ({ residents, blocks, me }) => {
          this.residents = residents;
          this.blocks = blocks;
          this.me = me;
        },
        error: () => {
          this.error = 'Não foi possível carregar o ranking.';
          this.residents = [];
          this.blocks = [];
          this.me = null;
        },
      });
  }

  resetFilters(): void {
    this.filters.setValue({ search: '', block: 'Todos' });
  }
}
