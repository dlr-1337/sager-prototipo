import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import type { Resident, Room, Supervisor } from '../../core/models/sager.models';
import { SagerDataService } from '../../core/services/sager-data.service';
import { ToastService } from '../../core/services/toast.service';
import {
  AvatarComponent,
  BadgeComponent,
  FilterFieldComponent,
  FilterPanelComponent,
  IconComponent,
  ModalComponent,
  StatCardComponent,
  StatusBadgeComponent,
} from '../../shared/ui/ui-components';
import { initialsFromName, textMatch, uniqueValues } from '../../shared/utils/text';
import { DateOnlyPipe } from '../../shared/utils/date-only.pipe';

const GESTOR_IMPORTS = [
  CommonModule,
  ReactiveFormsModule,
  IconComponent,
  AvatarComponent,
  BadgeComponent,
  StatusBadgeComponent,
  StatCardComponent,
  FilterPanelComponent,
  FilterFieldComponent,
  ModalComponent,
  DateOnlyPipe,
];

@Component({
  selector: 'app-gestor-dashboard',
  standalone: true,
  imports: GESTOR_IMPORTS,
  template: `
    <div class="stats-grid">
      <app-stat-card label="Residentes ativos" [value]="residents.length" [trend]="minorCount + ' menores de idade'" />
      <app-stat-card label="Quartos ocupados" [value]="rooms.length + '/' + rooms.length" trend="100% de ocupação" />
      <app-stat-card label="Saídas pendentes" [value]="pendingExits" trend="Requer aprovação" trendDir="down" />
      <app-stat-card label="Média de organização" [value]="avgScore" trend="+0.3 esta semana" />
    </div>

    <div class="card">
      <div class="card-header"><h3 class="card-title">Atalhos</h3></div>
      <div class="card-body shortcut-grid">
        <button class="btn btn-outline btn-block" type="button" (click)="go('/gestor/residentes')">
          <app-icon name="users" /> Gerenciar residentes
        </button>
        <button class="btn btn-outline btn-block" type="button" (click)="go('/gestor/supervisores')">
          <app-icon name="user" /> Gerenciar supervisores
        </button>
        <button class="btn btn-outline btn-block" type="button" (click)="go('/gestor/quartos')">
          <app-icon name="bed" /> Gerenciar quartos
        </button>
        <button class="btn btn-outline btn-block" type="button" (click)="go('/gestor/relatorios')">
          <app-icon name="chart" /> Gerar relatórios
        </button>
      </div>
    </div>
  `,
})
export class GestorDashboardComponent {
  private readonly data = inject(SagerDataService);
  private readonly router = inject(Router);

  get residents() {
    return this.data.snapshot.residents;
  }

  get rooms() {
    return this.data.snapshot.rooms;
  }

  get minorCount() {
    return this.residents.filter((resident) => resident.minor).length;
  }

  get pendingExits() {
    return this.data.snapshot.exitRequests.filter((request) => request.status === 'Pendente').length;
  }

  get avgScore() {
    return (this.residents.reduce((sum, resident) => sum + resident.score, 0) / this.residents.length).toFixed(1);
  }

  go(path: string): void {
    void this.router.navigate([path]);
  }
}

@Component({
  selector: 'app-gestor-residents',
  standalone: true,
  imports: GESTOR_IMPORTS,
  template: `
    <form [formGroup]="filters">
      <div class="page-actions">
        <button class="btn btn-primary" type="button" (click)="openResident()"><app-icon name="plus" /> Novo residente</button>
      </div>
      <app-filter-panel [resultText]="filteredResidents.length + ' de ' + residents.length + ' residentes'">
        <app-filter-field label="Buscar" [wide]="true">
          <input class="search-input" formControlName="search" placeholder="Nome, quarto ou e-mail..." />
        </app-filter-field>
        <app-filter-field label="Bloco">
          <select class="select" formControlName="block">
            <option>Todos</option>
            <option *ngFor="let block of blocks" [value]="block.id">{{ block.label }}</option>
          </select>
        </app-filter-field>
        <app-filter-field label="Curso">
          <select class="select" formControlName="course">
            <option>Todos</option>
            <option *ngFor="let course of courses">{{ course }}</option>
          </select>
        </app-filter-field>
        <app-filter-field label="Status">
          <select class="select" formControlName="status">
            <option>Todos</option>
            <option *ngFor="let status of statuses">{{ status }}</option>
          </select>
        </app-filter-field>
        <app-filter-field label="Faixa etária">
          <select class="select" formControlName="ageGroup">
            <option>Todos</option>
            <option>Menores</option>
            <option>Maiores</option>
          </select>
        </app-filter-field>
        <button filter-actions type="button" class="btn btn-outline btn-sm filter-clear" (click)="resetFilters()">
          <app-icon name="refresh" /> Limpar filtros
        </button>
      </app-filter-panel>
    </form>

    <div class="card">
      <table class="table">
        <thead>
          <tr><th>Residente</th><th>Quarto</th><th>Curso</th><th>Idade</th><th>Status</th><th></th></tr>
        </thead>
        <tbody>
          <tr *ngFor="let resident of filteredResidents">
            <td>
              <div class="flex items-center gap-3">
                <app-avatar [initials]="resident.photo" />
                <div>
                  <div class="font-semibold">{{ resident.name }}</div>
                  <div class="text-subtle table-subtext">{{ resident.email }}</div>
                </div>
              </div>
            </td>
            <td data-label="Quarto">{{ resident.room }}</td>
            <td data-label="Curso">{{ resident.course }} · {{ resident.year }}</td>
            <td data-label="Idade">
              <div class="flex items-center gap-2">
                <span class="font-semibold">{{ resident.age }}</span>
                <app-badge [kind]="resident.minor ? 'warning' : 'default'">{{ resident.minor ? 'Menor de idade' : 'Maior de idade' }}</app-badge>
              </div>
            </td>
            <td data-label="Status"><app-status-badge [status]="resident.status" /></td>
            <td>
              <div class="flex gap-2">
                <button class="btn btn-ghost btn-sm" type="button" (click)="openResident(resident)"><app-icon name="edit" /></button>
                <button class="btn btn-ghost btn-sm" type="button"><app-icon name="eye" /></button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <app-modal [open]="residentModalOpen" [title]="residentModalTitle" [maxWidth]="680" (close)="residentModalOpen = false">
      <form [formGroup]="residentForm" class="grid-2">
        <div class="field"><label class="label">Nome completo</label><input class="input" formControlName="name" placeholder="Ex.: Maria Silva" /></div>
        <div class="field"><label class="label">Idade</label><input class="input" type="number" formControlName="age" /></div>
        <div class="field"><label class="label">Quarto</label>
          <select class="select" formControlName="room">
            <option *ngFor="let room of rooms">{{ room.number }}</option>
          </select>
        </div>
        <div class="field"><label class="label">Curso</label><input class="input" formControlName="course" /></div>
        <div class="field"><label class="label">Ano</label><input class="input" formControlName="year" /></div>
        <div class="field"><label class="label">E-mail</label><input class="input" type="email" formControlName="email" /></div>
        <div class="field"><label class="label">Telefone</label><input class="input" formControlName="phone" /></div>
        <div class="field"><label class="label">Responsável (se menor)</label><input class="input" formControlName="responsible" /></div>
        <div class="field filter-field-wide">
          <label class="label">Informações médicas</label>
          <textarea class="textarea" formControlName="medical" placeholder="Alergias, medicamentos, observações..."></textarea>
          <span class="help">Dado sensível — tratado conforme LGPD.</span>
        </div>
      </form>
      <div modal-footer class="modal-actions">
        <button class="btn btn-outline" type="button" (click)="residentModalOpen = false">Cancelar</button>
        <button class="btn btn-primary" type="button" (click)="saveResident()">Salvar</button>
      </div>
    </app-modal>
  `,
})
export class GestorResidentsComponent {
  private readonly data = inject(SagerDataService);
  private readonly toast = inject(ToastService);
  private readonly fb = inject(FormBuilder);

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

  get residents() {
    return this.data.snapshot.residents;
  }

  get rooms() {
    return this.data.snapshot.rooms;
  }

  get blocks() {
    return this.data.snapshot.blocks;
  }

  get courses() {
    return uniqueValues(this.residents, 'course');
  }

  get statuses() {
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
    const form = this.residentForm.getRawValue();
    const room = this.rooms.find((item) => item.number === form.room);
    this.data.saveResident({
      id: this.editingResidentId ?? undefined,
      ...form,
      age: Number(form.age),
      minor: Number(form.age) < 18,
      block: room?.block ?? '',
      photo: initialsFromName(form.name),
    });
    this.residentModalOpen = false;
    this.toast.show('Residente salvo com sucesso');
  }
}

@Component({
  selector: 'app-gestor-supervisors',
  standalone: true,
  imports: GESTOR_IMPORTS,
  template: `
    <form [formGroup]="filters">
      <div class="page-actions">
        <button class="btn btn-primary" type="button" (click)="openSupervisor()"><app-icon name="plus" /> Novo supervisor</button>
      </div>
      <app-filter-panel [resultText]="filteredSupervisors.length + ' de ' + supervisors.length + ' supervisores'">
        <app-filter-field label="Buscar" [wide]="true">
          <input class="search-input" formControlName="search" placeholder="Nome, e-mail ou telefone..." />
        </app-filter-field>
        <app-filter-field label="Turno">
          <select class="select" formControlName="shift">
            <option>Todos</option><option>Diurno</option><option>Noturno</option><option>Integral</option>
          </select>
        </app-filter-field>
        <app-filter-field label="Status">
          <select class="select" formControlName="status">
            <option>Todos</option><option>Ativo</option><option>Inativo</option>
          </select>
        </app-filter-field>
        <button filter-actions type="button" class="btn btn-outline btn-sm filter-clear" (click)="filters.setValue({ search: '', shift: 'Todos', status: 'Todos' })">
          <app-icon name="refresh" /> Limpar filtros
        </button>
      </app-filter-panel>
    </form>

    <div class="card">
      <table class="table">
        <thead><tr><th>Nome</th><th>E-mail</th><th>Telefone</th><th>Turno</th><th>Desde</th><th>Status</th><th></th></tr></thead>
        <tbody>
          <tr *ngFor="let supervisor of filteredSupervisors">
            <td>
              <div class="flex items-center gap-3">
                <app-avatar [initials]="initials(supervisor.name)" color="var(--blue-50)" textColor="var(--blue-600)" />
                <span class="font-semibold">{{ supervisor.name }}</span>
              </div>
            </td>
            <td data-label="E-mail" class="text-muted">{{ supervisor.email }}</td>
            <td data-label="Telefone">{{ supervisor.phone }}</td>
            <td data-label="Turno"><app-badge [kind]="supervisor.shift === 'Noturno' ? 'info' : 'default'">{{ supervisor.shift }}</app-badge></td>
            <td data-label="Desde">{{ supervisor.since | dateOnly }}</td>
            <td data-label="Status">
              <app-badge *ngIf="supervisor.active; else inactive" kind="success" [dot]="true">Ativo</app-badge>
              <ng-template #inactive><app-badge>Inativo</app-badge></ng-template>
            </td>
            <td>
              <div class="flex gap-2">
                <button class="btn btn-ghost btn-sm" type="button" (click)="openSupervisor(supervisor)" title="Editar supervisor"><app-icon name="edit" /></button>
                <button class="btn btn-ghost btn-sm" type="button" (click)="removeSupervisor(supervisor)" title="Remover supervisor"><app-icon name="trash" /></button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <app-modal [open]="supervisorModalOpen" [title]="supervisorModalTitle" (close)="supervisorModalOpen = false">
      <form [formGroup]="supervisorForm" class="grid-2">
        <div class="field"><label class="label">Nome completo</label><input class="input" formControlName="name" /></div>
        <div class="field"><label class="label">E-mail institucional</label><input class="input" type="email" formControlName="email" /></div>
        <div class="field"><label class="label">Telefone</label><input class="input" formControlName="phone" /></div>
        <div class="field"><label class="label">Turno</label><select class="select" formControlName="shift"><option>Diurno</option><option>Noturno</option><option>Integral</option></select></div>
        <div class="field"><label class="label">Status</label><select class="select" formControlName="status"><option>Ativo</option><option>Inativo</option></select></div>
      </form>
      <div modal-footer class="modal-actions">
        <button class="btn btn-outline" type="button" (click)="supervisorModalOpen = false">Cancelar</button>
        <button class="btn btn-primary" type="button" (click)="saveSupervisor()">Salvar</button>
      </div>
    </app-modal>
  `,
})
export class GestorSupervisorsComponent {
  private readonly data = inject(SagerDataService);
  private readonly toast = inject(ToastService);
  private readonly fb = inject(FormBuilder);

  supervisorModalOpen = false;
  editingSupervisorId: number | null = null;

  readonly filters = this.fb.nonNullable.group({ search: '', shift: 'Todos', status: 'Todos' });
  readonly supervisorForm = this.fb.nonNullable.group({ name: '', email: '', phone: '', shift: 'Diurno', status: 'Ativo' });

  get supervisors() {
    return this.data.snapshot.supervisors;
  }

  get filteredSupervisors(): Supervisor[] {
    const filters = this.filters.getRawValue();
    return this.supervisors.filter(
      (supervisor) =>
        (textMatch(supervisor.name, filters.search) || textMatch(supervisor.email, filters.search) || textMatch(supervisor.phone, filters.search)) &&
        (filters.shift === 'Todos' || supervisor.shift === filters.shift) &&
        (filters.status === 'Todos' || (filters.status === 'Ativo' ? supervisor.active : !supervisor.active)),
    );
  }

  get supervisorModalTitle(): string {
    const supervisor = this.supervisors.find((item) => item.id === this.editingSupervisorId);
    return supervisor ? `Editar ${supervisor.name}` : 'Cadastrar supervisor';
  }

  initials(name: string): string {
    return initialsFromName(name);
  }

  openSupervisor(supervisor?: Supervisor): void {
    this.editingSupervisorId = supervisor?.id ?? null;
    this.supervisorForm.setValue({
      name: supervisor?.name ?? '',
      email: supervisor?.email ?? '',
      phone: supervisor?.phone ?? '',
      shift: supervisor?.shift ?? 'Diurno',
      status: supervisor?.active === false ? 'Inativo' : 'Ativo',
    });
    this.supervisorModalOpen = true;
  }

  saveSupervisor(): void {
    const form = this.supervisorForm.getRawValue();
    this.data.saveSupervisor({
      id: this.editingSupervisorId ?? undefined,
      name: form.name,
      email: form.email,
      phone: form.phone,
      shift: form.shift as Supervisor['shift'],
      active: form.status === 'Ativo',
    });
    this.supervisorModalOpen = false;
    this.toast.show('Supervisor salvo');
  }

  removeSupervisor(supervisor: Supervisor): void {
    if (!confirm(`Remover ${supervisor.name} da lista de supervisores?`)) return;
    this.data.removeSupervisor(supervisor.id);
    this.toast.show('Supervisor removido');
  }
}

@Component({
  selector: 'app-gestor-rooms',
  standalone: true,
  imports: GESTOR_IMPORTS,
  template: `
    <form [formGroup]="filters">
      <div class="page-actions">
        <button class="btn btn-primary" type="button" (click)="openRoom()"><app-icon name="plus" /> Novo quarto</button>
      </div>
      <app-filter-panel [resultText]="filteredRooms.length + ' de ' + rooms.length + ' quartos'">
        <app-filter-field label="Buscar" [wide]="true"><input class="search-input" formControlName="search" placeholder="Número, bloco ou andar..." /></app-filter-field>
        <app-filter-field label="Bloco"><select class="select" formControlName="block"><option>Todos</option><option *ngFor="let block of blocks" [value]="block.id">{{ block.label }}</option></select></app-filter-field>
        <app-filter-field label="Andar"><select class="select" formControlName="floor"><option>Todos</option><option *ngFor="let floor of floors">{{ floor }}</option></select></app-filter-field>
        <app-filter-field label="Ocupação"><select class="select" formControlName="occupancy"><option>Todos</option><option>Com vagas</option><option>Lotados</option></select></app-filter-field>
        <button filter-actions type="button" class="btn btn-outline btn-sm filter-clear" (click)="filters.setValue({ search: '', block: 'Todos', floor: 'Todos', occupancy: 'Todos' })">
          <app-icon name="refresh" /> Limpar filtros
        </button>
      </app-filter-panel>
    </form>

    <div class="card">
      <table class="table">
        <thead><tr><th>Quarto</th><th>Bloco</th><th>Andar</th><th>Capacidade</th><th>Ocupação</th><th></th></tr></thead>
        <tbody>
          <tr *ngFor="let room of filteredRooms">
            <td class="font-semibold">{{ room.number }}</td>
            <td data-label="Bloco">{{ room.block }}</td>
            <td data-label="Andar">{{ room.floor }}</td>
            <td data-label="Capacidade">{{ room.capacity }} camas</td>
            <td data-label="Ocupação">{{ room.occupants }}/{{ room.capacity }}</td>
            <td><button class="btn btn-ghost btn-sm" type="button" (click)="openRoom(room)"><app-icon name="edit" /></button></td>
          </tr>
        </tbody>
      </table>
    </div>

    <app-modal [open]="roomModalOpen" [title]="roomModalTitle" (close)="roomModalOpen = false">
      <form [formGroup]="roomForm" class="grid-2">
        <div class="field"><label class="label">Número</label><input class="input" formControlName="number" placeholder="Ex.: A-101" /></div>
        <div class="field"><label class="label">Bloco</label><select class="select" formControlName="block"><option *ngFor="let block of blocks" [value]="block.id">{{ block.label }}</option></select></div>
        <div class="field"><label class="label">Andar</label><input class="input" formControlName="floor" /></div>
        <div class="field"><label class="label">Capacidade</label><input class="input" type="number" formControlName="capacity" /></div>
      </form>
      <div modal-footer class="modal-actions">
        <button class="btn btn-outline" type="button" (click)="roomModalOpen = false">Cancelar</button>
        <button class="btn btn-primary" type="button" (click)="saveRoom()">Salvar</button>
      </div>
    </app-modal>
  `,
})
export class GestorRoomsComponent {
  private readonly data = inject(SagerDataService);
  private readonly toast = inject(ToastService);
  private readonly fb = inject(FormBuilder);

  roomModalOpen = false;
  editingRoomId: number | null = null;
  readonly filters = this.fb.nonNullable.group({ search: '', block: 'Todos', floor: 'Todos', occupancy: 'Todos' });
  readonly roomForm = this.fb.nonNullable.group({ number: '', block: '', floor: '', capacity: 4 });

  get rooms() {
    return this.data.snapshot.rooms;
  }

  get blocks() {
    return this.data.snapshot.blocks;
  }

  get floors() {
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
    return room ? `Editar ${room.number}` : 'Cadastrar quarto';
  }

  openRoom(room?: Room): void {
    this.editingRoomId = room?.id ?? null;
    this.roomForm.setValue({
      number: room?.number ?? '',
      block: room?.block ?? this.blocks[0]?.id ?? '',
      floor: room?.floor ?? '1º piso',
      capacity: room?.capacity ?? 4,
    });
    this.roomModalOpen = true;
  }

  saveRoom(): void {
    const form = this.roomForm.getRawValue();
    this.data.saveRoom({ id: this.editingRoomId ?? undefined, ...form, capacity: Number(form.capacity) });
    this.roomModalOpen = false;
    this.toast.show('Quarto salvo');
  }
}

@Component({
  selector: 'app-gestor-reports',
  standalone: true,
  imports: GESTOR_IMPORTS,
  template: `
    <div class="grid-3 mb-5">
      <button *ngFor="let report of reports" type="button" class="card report-choice" [class.active]="report.id === reportForm.controls.type.value" (click)="reportForm.controls.type.setValue(report.id)">
        <div class="report-choice-icon"><app-icon [name]="report.icon" className="ico ico-lg" /></div>
        <div class="font-semibold report-title">{{ report.title }}</div>
        <div class="text-muted report-desc">{{ report.desc }}</div>
      </button>
    </div>

    <form [formGroup]="reportForm">
      <app-filter-panel title="Parâmetros do relatório" [resultText]="activeReport.title">
        <app-filter-field label="Data inicial"><input class="input" type="date" formControlName="startDate" /></app-filter-field>
        <app-filter-field label="Data final"><input class="input" type="date" formControlName="endDate" /></app-filter-field>
        <app-filter-field label="Formato"><select class="select" formControlName="format"><option>PDF</option><option>Excel (XLSX)</option><option>CSV</option></select></app-filter-field>
        <app-filter-field label="Bloco"><select class="select" formControlName="block"><option>Todos</option><option *ngFor="let block of blocks">{{ block.label }}</option></select></app-filter-field>
        <app-filter-field label="Agrupar por"><select class="select" formControlName="groupBy"><option>Residente</option><option>Quarto</option><option>Bloco</option><option>Data</option></select></app-filter-field>
        <button filter-actions type="button" class="btn btn-outline btn-sm filter-clear" (click)="resetReport()"><app-icon name="refresh" /> Limpar filtros</button>
      </app-filter-panel>
    </form>
    <div class="page-actions">
      <button class="btn btn-primary" type="button" (click)="toast.show('Relatório gerado e baixado')"><app-icon name="download" /> Gerar relatório</button>
    </div>
  `,
})
export class GestorReportsComponent {
  readonly toast = inject(ToastService);
  private readonly data = inject(SagerDataService);
  private readonly fb = inject(FormBuilder);

  readonly reports = [
    { id: 'presenca', title: 'Relatório de Presença', desc: 'Chamadas noturnas e ausências por período', icon: 'moon' },
    { id: 'limpeza', title: 'Relatório de Limpeza', desc: 'Avaliações de organização e ranking', icon: 'sparkles' },
    { id: 'saidas', title: 'Relatório de Saídas', desc: 'Solicitações, aprovações e rejeições', icon: 'door' },
  ];

  readonly reportForm = this.fb.nonNullable.group({
    type: 'presenca',
    startDate: '2026-04-01',
    endDate: '2026-04-26',
    format: 'PDF',
    block: 'Todos',
    groupBy: 'Residente',
  });

  get blocks() {
    return this.data.snapshot.blocks;
  }

  get activeReport() {
    return this.reports.find((report) => report.id === this.reportForm.controls.type.value) ?? this.reports[0];
  }

  resetReport(): void {
    this.reportForm.setValue({
      type: this.reportForm.controls.type.value,
      startDate: '2026-04-01',
      endDate: '2026-04-26',
      format: 'PDF',
      block: 'Todos',
      groupBy: 'Residente',
    });
  }
}
