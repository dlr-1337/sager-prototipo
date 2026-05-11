import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { forkJoin, finalize } from 'rxjs';
import type { Block, Room } from '../../../core/models';
import { BlocksService } from '../../../core/services/api/blocks.service';
import { CleaningService } from '../../../core/services/api/cleaning.service';
import { RoomsService } from '../../../core/services/api/rooms.service';
import { ToastService } from '../../../core/services/toast.service';
import { EmptyStateComponent, ErrorStateComponent, LoadingStateComponent } from '../../../components/state';
import { BadgeComponent, FilterFieldComponent, FilterPanelComponent, IconComponent } from '../../../components/ui/ui-components';
import { DateOnlyPipe } from '../../../shared/utils/date-only.pipe';
import { textMatch } from '../../../shared/utils/text';

@Component({
  selector: 'app-cleaning-eval',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    IconComponent,
    BadgeComponent,
    FilterPanelComponent,
    FilterFieldComponent,
    DateOnlyPipe,
    LoadingStateComponent,
    ErrorStateComponent,
    EmptyStateComponent,
  ],
  templateUrl: './cleaning-eval.component.html',
  styleUrls: ['./cleaning-eval.component.css', '../supervisor.shared.css'],
})
export class CleaningEvalComponent implements OnInit {
  private readonly roomsService = inject(RoomsService);
  private readonly blocksService = inject(BlocksService);
  private readonly cleaningService = inject(CleaningService);
  private readonly toast = inject(ToastService);
  private readonly fb = inject(FormBuilder);

  loading = false;
  saving = false;
  error = '';
  rooms: Room[] = [];
  blocks: Block[] = [];
  selectedRoom: Room | null = null;
  readonly scoreValues = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
  readonly criteria = [
    { key: 'organization', label: 'Organizacao', desc: 'Pertences arrumados, mesas livres, armario organizado' },
    { key: 'hygiene', label: 'Higiene', desc: 'Piso, banheiro e ausencia de lixo' },
    { key: 'beds', label: 'Camas', desc: 'Lencois arrumados e travesseiros no lugar' },
  ] as const;

  readonly filters = this.fb.nonNullable.group({
    search: '',
    block: 'Todos',
    score: 'Todos',
  });

  readonly evaluationForm = this.fb.nonNullable.group({
    organization: 0,
    hygiene: 0,
    beds: 0,
    note: '',
  });

  ngOnInit(): void {
    this.loadPage();
  }

  get filteredRooms(): Room[] {
    const filters = this.filters.getRawValue();
    return this.rooms.filter(
      (room) =>
        (textMatch(room.number, filters.search) || textMatch(room.block, filters.search) || textMatch(room.floor, filters.search)) &&
        (filters.block === 'Todos' || room.block === filters.block) &&
        (filters.score === 'Todos' ||
          (filters.score === 'Excelente' && room.score >= 9) ||
          (filters.score === 'Atencao' && room.score >= 7 && room.score < 9) ||
          (filters.score === 'Critico' && room.score < 7)),
    );
  }

  get total(): number {
    const form = this.evaluationForm.getRawValue();
    return Number(((form.organization + form.hygiene + form.beds) / 3).toFixed(1));
  }

  loadPage(): void {
    this.loading = true;
    this.error = '';

    forkJoin({
      rooms: this.roomsService.list(),
      blocks: this.blocksService.list(),
    })
      .pipe(finalize(() => (this.loading = false)))
      .subscribe({
        next: ({ rooms, blocks }) => {
          this.rooms = rooms;
          this.blocks = blocks;
        },
        error: () => {
          this.error = 'Não foi possível carregar quartos para avaliação.';
          this.rooms = [];
          this.blocks = [];
          this.selectedRoom = null;
        },
      });
  }

  resetFilters(): void {
    this.filters.setValue({ search: '', block: 'Todos', score: 'Todos' });
  }

  selectRoom(room: Room): void {
    this.selectedRoom = room;
  }

  scoreFor(key: 'organization' | 'hygiene' | 'beds'): number {
    return Number(this.evaluationForm.controls[key].value);
  }

  setScore(key: 'organization' | 'hygiene' | 'beds', value: number): void {
    this.evaluationForm.controls[key].setValue(value);
  }

  saveEvaluation(): void {
    if (!this.selectedRoom || this.saving) return;

    const form = this.evaluationForm.getRawValue();
    this.saving = true;
    this.cleaningService
      .createEvaluation({
        roomId: this.selectedRoom.id,
        organization: Number(form.organization),
        hygiene: Number(form.hygiene),
        beds: Number(form.beds),
        note: form.note,
      })
      .pipe(finalize(() => (this.saving = false)))
      .subscribe({
        next: () => {
          this.evaluationForm.setValue({ organization: 0, hygiene: 0, beds: 0, note: '' });
          this.toast.show('Avaliação de limpeza registrada');
          this.loadPage();
        },
        error: () => this.toast.show('Não foi possível registrar a avaliação'),
      });
  }
}
