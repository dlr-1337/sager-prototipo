import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { forkJoin, finalize } from 'rxjs';
import type { Block, Resident, Room } from '../../../core/models';
import { BlocksService } from '../../../core/services/api/blocks.service';
import { ResidentsService } from '../../../core/services/api/residents.service';
import { RoomsService } from '../../../core/services/api/rooms.service';
import { ToastService } from '../../../core/services/toast.service';
import { EmptyStateComponent, ErrorStateComponent, LoadingStateComponent } from '../../../components/state';
import {
  AvatarComponent,
  BadgeComponent,
  FilterFieldComponent,
  FilterPanelComponent,
  IconComponent,
  ModalComponent,
  StatusBadgeComponent,
} from '../../../components/ui/ui-components';
import { initialsFromName, textMatch, uniqueValues } from '../../../shared/utils/text';

@Component({
  selector: 'app-gestor-residents',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    IconComponent,
    AvatarComponent,
    BadgeComponent,
    StatusBadgeComponent,
    FilterPanelComponent,
    FilterFieldComponent,
    ModalComponent,
    LoadingStateComponent,
    ErrorStateComponent,
    EmptyStateComponent,
  ],
  templateUrl: './residents.component.html',
  styleUrls: ['./residents.component.css', '../gestor.shared.css'],
})
export class GestorResidentsComponent implements OnInit {
  private readonly residentsService = inject(ResidentsService);
  private readonly roomsService = inject(RoomsService);
  private readonly blocksService = inject(BlocksService);
  private readonly toast = inject(ToastService);
  private readonly fb = inject(FormBuilder);

  loading = false;
  saving = false;
  error = '';
  residents: Resident[] = [];
  rooms: Room[] = [];
  blocks: Block[] = [];
  residentModalOpen = false;
  editingResidentId: number | null = null;

  readonly filters = this.fb.nonNullable.group({
    search: '',
    block: 'Todos',
    course: 'Todos',
    status: 'Todos',
    ageGroup: 'Todos',
  });

  readonly residentForm = this.fb.nonNullable.group({
    name: '',
    age: 18,
    room: '',
    course: '',
    year: '',
    email: '',
    phone: '',
    responsible: '',
    medical: '',
  });

  ngOnInit(): void {
    this.loadPage();
  }

  get courses(): string[] {
    return uniqueValues(this.residents, 'course');
  }

  get statuses(): string[] {
    return uniqueValues(this.residents, 'status');
  }

  get filteredResidents(): Resident[] {
    const filters = this.filters.getRawValue();
    return this.residents.filter(
      (resident) =>
        (textMatch(resident.name, filters.search) || textMatch(resident.room, filters.search) || textMatch(resident.email, filters.search)) &&
        (filters.block === 'Todos' || resident.block === filters.block) &&
        (filters.course === 'Todos' || resident.course === filters.course) &&
        (filters.status === 'Todos' || resident.status === filters.status) &&
        (filters.ageGroup === 'Todos' || (filters.ageGroup === 'Menores' ? resident.minor : !resident.minor)),
    );
  }

  get residentModalTitle(): string {
    const resident = this.residents.find((item) => item.id === this.editingResidentId);
    return resident ? `Editar ${resident.name}` : 'Cadastrar novo residente';
  }

  loadPage(): void {
    this.loading = true;
    this.error = '';

    forkJoin({
      residents: this.residentsService.list(),
      rooms: this.roomsService.list(),
      blocks: this.blocksService.list(),
    })
      .pipe(finalize(() => (this.loading = false)))
      .subscribe({
        next: ({ residents, rooms, blocks }) => {
          this.residents = residents;
          this.rooms = rooms;
          this.blocks = blocks;
        },
        error: () => {
          this.error = 'Não foi possível carregar residentes, quartos e blocos.';
          this.residents = [];
          this.rooms = [];
          this.blocks = [];
        },
      });
  }

  resetFilters(): void {
    this.filters.setValue({ search: '', block: 'Todos', course: 'Todos', status: 'Todos', ageGroup: 'Todos' });
  }

  openResident(resident?: Resident): void {
    this.editingResidentId = resident?.id ?? null;
    this.residentForm.setValue({
      name: resident?.name ?? '',
      age: resident?.age ?? 18,
      room: resident?.room ?? this.rooms[0]?.number ?? '',
      course: resident?.course ?? '',
      year: resident?.year ?? '',
      email: resident?.email ?? '',
      phone: resident?.phone ?? '',
      responsible: resident?.responsible ?? '',
      medical: resident?.medical ?? '',
    });
    this.residentModalOpen = true;
  }

  saveResident(): void {
    if (this.saving) return;

    const form = this.residentForm.getRawValue();
    const room = this.rooms.find((item) => item.number === form.room);
    const payload = {
      ...form,
      age: Number(form.age),
      minor: Number(form.age) < 18,
      block: room?.block ?? '',
      photo: initialsFromName(form.name),
    };

    this.saving = true;
    const request$ = this.editingResidentId
      ? this.residentsService.update(this.editingResidentId, payload)
      : this.residentsService.create(payload);

    request$.pipe(finalize(() => (this.saving = false))).subscribe({
      next: () => {
        this.residentModalOpen = false;
        this.toast.show('Residente salvo com sucesso');
        this.loadPage();
      },
      error: () => this.toast.show('Não foi possível salvar o residente'),
    });
  }
}
