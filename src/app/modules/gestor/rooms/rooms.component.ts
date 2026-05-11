import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { forkJoin, finalize } from 'rxjs';
import type { Block, Room } from '../../../core/models';
import { BlocksService } from '../../../core/services/api/blocks.service';
import { RoomsService } from '../../../core/services/api/rooms.service';
import { ToastService } from '../../../core/services/toast.service';
import { EmptyStateComponent, ErrorStateComponent, LoadingStateComponent } from '../../../components/state';
import { BadgeComponent, FilterFieldComponent, FilterPanelComponent, IconComponent, ModalComponent } from '../../../components/ui/ui-components';
import { textMatch, uniqueValues } from '../../../shared/utils/text';

@Component({
  selector: 'app-gestor-rooms',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    IconComponent,
    BadgeComponent,
    FilterPanelComponent,
    FilterFieldComponent,
    ModalComponent,
    LoadingStateComponent,
    ErrorStateComponent,
    EmptyStateComponent,
  ],
  templateUrl: './rooms.component.html',
  styleUrls: ['./rooms.component.css', '../gestor.shared.css'],
})
export class GestorRoomsComponent implements OnInit {
  private readonly roomsService = inject(RoomsService);
  private readonly blocksService = inject(BlocksService);
  private readonly toast = inject(ToastService);
  private readonly fb = inject(FormBuilder);

  loading = false;
  saving = false;
  error = '';
  rooms: Room[] = [];
  blocks: Block[] = [];
  roomModalOpen = false;
  editingRoomId: number | null = null;

  readonly filters = this.fb.nonNullable.group({
    search: '',
    block: 'Todos',
    floor: 'Todos',
    occupancy: 'Todos',
  });

  readonly roomForm = this.fb.nonNullable.group({
    number: '',
    block: '',
    floor: '',
    capacity: 4,
  });

  ngOnInit(): void {
    this.loadPage();
  }

  get floors(): string[] {
    return uniqueValues(this.rooms, 'floor');
  }

  get filteredRooms(): Room[] {
    const filters = this.filters.getRawValue();
    return this.rooms.filter(
      (room) =>
        (textMatch(room.number, filters.search) || textMatch(room.block, filters.search) || textMatch(room.floor, filters.search)) &&
        (filters.block === 'Todos' || room.block === filters.block) &&
        (filters.floor === 'Todos' || room.floor === filters.floor) &&
        (filters.occupancy === 'Todos' || (filters.occupancy === 'Com vagas' ? room.occupants < room.capacity : room.occupants >= room.capacity)),
    );
  }

  get roomModalTitle(): string {
    const room = this.rooms.find((item) => item.id === this.editingRoomId);
    return room ? `Editar quarto ${room.number}` : 'Cadastrar quarto';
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
          this.error = 'Não foi possível carregar quartos e blocos.';
          this.rooms = [];
          this.blocks = [];
        },
      });
  }

  resetFilters(): void {
    this.filters.setValue({ search: '', block: 'Todos', floor: 'Todos', occupancy: 'Todos' });
  }

  openRoom(room?: Room): void {
    this.editingRoomId = room?.id ?? null;
    this.roomForm.setValue({
      number: room?.number ?? '',
      block: room?.block ?? this.blocks[0]?.id ?? '',
      floor: room?.floor ?? '',
      capacity: room?.capacity ?? 4,
    });
    this.roomModalOpen = true;
  }

  saveRoom(): void {
    if (this.saving) return;

    const form = this.roomForm.getRawValue();
    const payload = {
      number: form.number,
      block: form.block,
      floor: form.floor,
      capacity: Number(form.capacity),
    };

    this.saving = true;
    const request$ = this.editingRoomId ? this.roomsService.update(this.editingRoomId, payload) : this.roomsService.create(payload);

    request$.pipe(finalize(() => (this.saving = false))).subscribe({
      next: () => {
        this.roomModalOpen = false;
        this.toast.show('Quarto salvo');
        this.loadPage();
      },
      error: () => this.toast.show('Não foi possível salvar o quarto'),
    });
  }
}
