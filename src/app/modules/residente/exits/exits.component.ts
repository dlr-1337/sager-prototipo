import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { forkJoin, finalize } from 'rxjs';
import type { ExitRequest, ExitTypeRule } from '../../../core/models';
import { ExitRequestsService } from '../../../core/services/api/exit-requests.service';
import { ToastService } from '../../../core/services/toast.service';
import { EmptyStateComponent, ErrorStateComponent, LoadingStateComponent } from '../../../components/state';
import {
  BadgeComponent,
  FilterFieldComponent,
  FilterPanelComponent,
  IconComponent,
  ModalComponent,
  StatusBadgeComponent,
} from '../../../components/ui/ui-components';
import { textMatch, uniqueValues } from '../../../shared/utils/text';

@Component({
  selector: 'app-resident-exits',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    IconComponent,
    BadgeComponent,
    StatusBadgeComponent,
    FilterPanelComponent,
    FilterFieldComponent,
    ModalComponent,
    LoadingStateComponent,
    ErrorStateComponent,
    EmptyStateComponent,
  ],
  templateUrl: './exits.component.html',
  styleUrls: ['./exits.component.css', '../residente.shared.css'],
})
export class ResidentExitsComponent implements OnInit {
  private readonly exitRequestsService = inject(ExitRequestsService);
  private readonly toast = inject(ToastService);
  private readonly fb = inject(FormBuilder);

  loading = false;
  saving = false;
  error = '';
  showNew = false;
  exits: ExitRequest[] = [];
  typeRules: ExitTypeRule[] = [];

  readonly filters = this.fb.nonNullable.group({
    search: '',
    status: 'Todos',
    type: 'Todos',
  });

  readonly requestForm = this.fb.nonNullable.group({
    type: '',
    out: '',
    back: '',
    reason: '',
  });

  ngOnInit(): void {
    this.loadPage();
  }

  get exitTypes(): string[] {
    return this.typeRules.length ? this.typeRules.map((rule) => rule.label) : uniqueValues(this.exits, 'type');
  }

  get filteredExits(): ExitRequest[] {
    const filters = this.filters.getRawValue();
    return this.exits.filter(
      (request) =>
        (textMatch(request.reason, filters.search) || textMatch(request.type, filters.search)) &&
        (filters.status === 'Todos' || request.status === filters.status) &&
        (filters.type === 'Todos' || request.type === filters.type),
    );
  }

  get currentRule(): ExitTypeRule | undefined {
    return this.typeRules.find((rule) => rule.label === this.requestForm.controls.type.value);
  }

  loadPage(): void {
    this.loading = true;
    this.error = '';

    forkJoin({
      exits: this.exitRequestsService.listMine(),
      typeRules: this.exitRequestsService.listTypeRules(),
    })
      .pipe(finalize(() => (this.loading = false)))
      .subscribe({
        next: ({ exits, typeRules }) => {
          this.exits = exits;
          this.typeRules = typeRules;
          if (!this.requestForm.controls.type.value && typeRules[0]) {
            this.requestForm.controls.type.setValue(typeRules[0].label);
          }
        },
        error: () => {
          this.error = 'Não foi possível carregar suas solicitações de saída.';
          this.exits = [];
          this.typeRules = [];
        },
      });
  }

  resetFilters(): void {
    this.filters.setValue({ search: '', status: 'Todos', type: 'Todos' });
  }

  openNewRequest(): void {
    this.requestForm.setValue({ type: this.exitTypes[0] ?? '', out: '', back: '', reason: '' });
    this.showNew = true;
  }

  channelKind(channel: string): 'default' | 'warning' | 'info' {
    return channel === 'Documento' ? 'warning' : channel === 'Ligacao' || channel === 'Responsaveis' ? 'info' : 'default';
  }

  sendRequest(): void {
    if (this.saving) return;

    const form = this.requestForm.getRawValue();
    this.saving = true;
    this.exitRequestsService
      .create({
        type: form.type,
        out: form.out ? form.out.replace('T', ' ') : '',
        back: form.back ? form.back.replace('T', ' ') : '',
        reason: form.reason,
      })
      .pipe(finalize(() => (this.saving = false)))
      .subscribe({
        next: () => {
          this.showNew = false;
          this.toast.show('Solicitação enviada');
          this.loadPage();
        },
        error: () => this.toast.show('Não foi possível enviar a solicitação'),
      });
  }
}
