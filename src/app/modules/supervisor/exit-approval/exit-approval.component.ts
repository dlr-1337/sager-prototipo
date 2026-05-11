import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { forkJoin, finalize } from 'rxjs';
import type { Block, ExitRequest, ExitTypeRule, Resident } from '../../../core/models';
import { BlocksService } from '../../../core/services/api/blocks.service';
import { ExitRequestsService } from '../../../core/services/api/exit-requests.service';
import { ResidentsService } from '../../../core/services/api/residents.service';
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
  selector: 'app-exit-approval',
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
  templateUrl: './exit-approval.component.html',
  styleUrls: ['./exit-approval.component.css', '../supervisor.shared.css'],
})
export class ExitApprovalComponent implements OnInit {
  private readonly exitRequestsService = inject(ExitRequestsService);
  private readonly blocksService = inject(BlocksService);
  private readonly residentsService = inject(ResidentsService);
  private readonly toast = inject(ToastService);
  private readonly fb = inject(FormBuilder);

  loading = false;
  savingId: number | null = null;
  rejecting: ExitRequest | null = null;
  error = '';
  requests: ExitRequest[] = [];
  blocks: Block[] = [];
  residents: Resident[] = [];
  typeRules: ExitTypeRule[] = [];

  readonly filters = this.fb.nonNullable.group({
    search: '',
    status: 'Pendente',
    type: 'Todos',
    block: 'Todos',
    authorization: 'Todos',
  });

  readonly rejectForm = this.fb.nonNullable.group({ reason: '' });

  ngOnInit(): void {
    this.loadPage();
  }

  get exitTypes(): string[] {
    return this.typeRules.length ? this.typeRules.map((rule) => rule.label) : uniqueValues(this.requests, 'type');
  }

  get filteredRequests(): ExitRequest[] {
    const filters = this.filters.getRawValue();
    return this.requests.filter((request) => {
      const resident = this.residents.find((item) => item.id === request.residentId);
      return (
        (textMatch(request.residentName, filters.search) || textMatch(request.room, filters.search) || textMatch(request.reason, filters.search)) &&
        (filters.status === 'Todos' || request.status === filters.status) &&
        (filters.type === 'Todos' || request.type === filters.type) &&
        (filters.block === 'Todos' || resident?.block === filters.block) &&
        (filters.authorization === 'Todos' ||
          (filters.authorization === 'Requer autorização' && this.needsFamilyAuthorization(request)) ||
          (filters.authorization === 'Sem autorização dos pais' && !this.needsFamilyAuthorization(request)))
      );
    });
  }

  loadPage(): void {
    this.loading = true;
    this.error = '';

    forkJoin({
      requests: this.exitRequestsService.list(),
      blocks: this.blocksService.list(),
      residents: this.residentsService.list(),
      typeRules: this.exitRequestsService.listTypeRules(),
    })
      .pipe(finalize(() => (this.loading = false)))
      .subscribe({
        next: ({ requests, blocks, residents, typeRules }) => {
          this.requests = requests;
          this.blocks = blocks;
          this.residents = residents;
          this.typeRules = typeRules;
        },
        error: () => {
          this.error = 'Não foi possível carregar solicitações de saída.';
          this.requests = [];
          this.blocks = [];
          this.residents = [];
          this.typeRules = [];
        },
      });
  }

  resetFilters(): void {
    this.filters.setValue({ search: '', status: 'Pendente', type: 'Todos', block: 'Todos', authorization: 'Todos' });
  }

  initials(name: string): string {
    return initialsFromName(name);
  }

  ruleFor(type: string): ExitTypeRule | undefined {
    return this.typeRules.find((rule) => rule.label === type);
  }

  ruleSummary(type: string): string {
    return this.ruleFor(type)?.summary || '--';
  }

  ruleAuthorization(type: string): string {
    return this.ruleFor(type)?.authorization || '--';
  }

  ruleChannels(type: string): string[] {
    return this.ruleFor(type)?.channels ?? [];
  }

  channelKind(channel: string): 'default' | 'warning' | 'info' {
    return channel === 'Documento' ? 'warning' : channel === 'Ligacao' || channel === 'Responsaveis' ? 'info' : 'default';
  }

  needsFamilyAuthorization(request: ExitRequest): boolean {
    return !!this.ruleFor(request.type)?.needsFamilyAuthorization;
  }

  residentBlock(request: ExitRequest): string {
    return this.residents.find((resident) => resident.id === request.residentId)?.block ?? '--';
  }

  approve(id: number): void {
    if (this.savingId) return;

    this.savingId = id;
    this.exitRequestsService
      .approve(id)
      .pipe(finalize(() => (this.savingId = null)))
      .subscribe({
        next: () => {
          this.toast.show('Saida aprovada');
          this.loadPage();
        },
        error: () => this.toast.show('Não foi possível aprovar a saída'),
      });
  }

  openReject(request: ExitRequest): void {
    this.rejecting = request;
    this.rejectForm.setValue({ reason: '' });
  }

  reject(): void {
    if (!this.rejecting || this.savingId) return;

    const request = this.rejecting;
    this.savingId = request.id;
    this.exitRequestsService
      .reject(request.id, { reasonReject: this.rejectForm.controls.reason.value || 'Sem motivo informado' })
      .pipe(finalize(() => (this.savingId = null)))
      .subscribe({
        next: () => {
          this.rejecting = null;
          this.toast.show('Saida rejeitada');
          this.loadPage();
        },
        error: () => this.toast.show('Não foi possível rejeitar a saída'),
      });
  }
}
