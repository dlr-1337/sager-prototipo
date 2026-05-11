import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { finalize } from 'rxjs';
import type { Supervisor } from '../../../core/models';
import { SupervisorsService } from '../../../core/services/api/supervisors.service';
import { ToastService } from '../../../core/services/toast.service';
import { EmptyStateComponent, ErrorStateComponent, LoadingStateComponent } from '../../../components/state';
import { AvatarComponent, BadgeComponent, FilterFieldComponent, FilterPanelComponent, IconComponent, ModalComponent } from '../../../components/ui/ui-components';
import { DateOnlyPipe } from '../../../shared/utils/date-only.pipe';
import { initialsFromName, textMatch } from '../../../shared/utils/text';

@Component({
  selector: 'app-gestor-supervisors',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    IconComponent,
    AvatarComponent,
    BadgeComponent,
    FilterPanelComponent,
    FilterFieldComponent,
    ModalComponent,
    DateOnlyPipe,
    LoadingStateComponent,
    ErrorStateComponent,
    EmptyStateComponent,
  ],
  templateUrl: './supervisors.component.html',
  styleUrls: ['./supervisors.component.css', '../gestor.shared.css'],
})
export class GestorSupervisorsComponent implements OnInit {
  private readonly supervisorsService = inject(SupervisorsService);
  private readonly toast = inject(ToastService);
  private readonly fb = inject(FormBuilder);

  loading = false;
  saving = false;
  error = '';
  supervisors: Supervisor[] = [];
  supervisorModalOpen = false;
  editingSupervisorId: number | null = null;

  readonly filters = this.fb.nonNullable.group({ search: '', shift: 'Todos', status: 'Todos' });
  readonly supervisorForm = this.fb.nonNullable.group({ name: '', email: '', phone: '', shift: 'Diurno', status: 'Ativo' });

  ngOnInit(): void {
    this.loadSupervisors();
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

  loadSupervisors(): void {
    this.loading = true;
    this.error = '';
    this.supervisorsService
      .list()
      .pipe(finalize(() => (this.loading = false)))
      .subscribe({
        next: (supervisors) => (this.supervisors = supervisors),
        error: () => {
          this.error = 'Não foi possível carregar supervisores.';
          this.supervisors = [];
        },
      });
  }

  initials(name: string): string {
    return initialsFromName(name);
  }

  resetFilters(): void {
    this.filters.setValue({ search: '', shift: 'Todos', status: 'Todos' });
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
    if (this.saving) return;
    const form = this.supervisorForm.getRawValue();
    const payload = {
      name: form.name,
      email: form.email,
      phone: form.phone,
      shift: form.shift as Supervisor['shift'],
      active: form.status === 'Ativo',
    };

    this.saving = true;
    const request$ = this.editingSupervisorId
      ? this.supervisorsService.update(this.editingSupervisorId, payload)
      : this.supervisorsService.create(payload);

    request$.pipe(finalize(() => (this.saving = false))).subscribe({
      next: () => {
        this.supervisorModalOpen = false;
        this.toast.show('Supervisor salvo');
        this.loadSupervisors();
      },
      error: () => this.toast.show('Não foi possível salvar o supervisor'),
    });
  }

  removeSupervisor(supervisor: Supervisor): void {
    if (!confirm(`Remover ${supervisor.name} da lista de supervisores?`)) return;

    this.supervisorsService.remove(supervisor.id).subscribe({
      next: () => {
        this.toast.show('Supervisor removido');
        this.loadSupervisors();
      },
      error: () => this.toast.show('Não foi possível remover o supervisor'),
    });
  }
}
