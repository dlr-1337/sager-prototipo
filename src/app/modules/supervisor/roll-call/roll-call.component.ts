import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { forkJoin, finalize } from 'rxjs';
import type { Block, ExitRequest, RollCallEntry, RollCallStatus } from '../../../core/models';
import { BlocksService } from '../../../core/services/api/blocks.service';
import { ExitRequestsService } from '../../../core/services/api/exit-requests.service';
import { RollCallService } from '../../../core/services/api/roll-call.service';
import { ToastService } from '../../../core/services/toast.service';
import { EmptyStateComponent, ErrorStateComponent, LoadingStateComponent } from '../../../components/state';
import {
  AvatarComponent,
  BadgeComponent,
  FilterFieldComponent,
  FilterPanelComponent,
  IconComponent,
} from '../../../components/ui/ui-components';
import { initialsFromName, textMatch } from '../../../shared/utils/text';

@Component({
  selector: 'app-roll-call',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    IconComponent,
    AvatarComponent,
    BadgeComponent,
    FilterPanelComponent,
    FilterFieldComponent,
    LoadingStateComponent,
    ErrorStateComponent,
    EmptyStateComponent,
  ],
  templateUrl: './roll-call.component.html',
  styleUrls: ['./roll-call.component.css', '../supervisor.shared.css'],
})
export class RollCallComponent implements OnInit {
  private readonly rollCallService = inject(RollCallService);
  private readonly blocksService = inject(BlocksService);
  private readonly exitRequestsService = inject(ExitRequestsService);
  private readonly toast = inject(ToastService);
  private readonly fb = inject(FormBuilder);

  loading = false;
  saving = false;
  error = '';
  blocks: Block[] = [];
  rollCall: RollCallEntry[] = [];
  exits: ExitRequest[] = [];
  statuses: Record<number, RollCallStatus> = {};
  openBlocks: Record<string, boolean> = {};

  readonly filters = this.fb.nonNullable.group({
    search: '',
    block: 'Todos',
    status: 'Todos',
  });

  ngOnInit(): void {
    this.loadPage();
  }

  get total(): number {
    return this.rollCall.length;
  }

  get filled(): number {
    return Object.values(this.statuses).filter(Boolean).length;
  }

  get authorizedAbsences(): number {
    return this.rollCall.filter((entry) => this.statusFor(entry.residentId) === 'ausente' && this.approvedExit(entry.residentId)).length;
  }

  get unauthorizedAbsences(): number {
    return this.rollCall.filter((entry) => this.statusFor(entry.residentId) === 'ausente' && !this.approvedExit(entry.residentId)).length;
  }

  get visibleRollCall(): RollCallEntry[] {
    const filters = this.filters.getRawValue();
    return this.rollCall.filter((entry) => {
      const current = this.statusFor(entry.residentId);
      const approvedExit = this.approvedExit(entry.residentId);
      return (
        (textMatch(entry.name, filters.search) || textMatch(entry.room, filters.search)) &&
        (filters.block === 'Todos' || entry.block === filters.block) &&
        (filters.status === 'Todos' ||
          (filters.status === 'Pendentes' && !current) ||
          (filters.status === 'Presentes' && current === 'presente') ||
          (filters.status === 'Ausentes autorizados' && current === 'ausente' && approvedExit) ||
          (filters.status === 'Ausentes sem autorização' && current === 'ausente' && !approvedExit))
      );
    });
  }

  get byBlock(): Array<{ block: Block; residents: RollCallEntry[] }> {
    return this.blocks
      .map((block) => ({ block, residents: this.visibleRollCall.filter((entry) => entry.block === block.id) }))
      .filter((group) => group.residents.length > 0);
  }

  loadPage(): void {
    this.loading = true;
    this.error = '';

    forkJoin({
      rollCall: this.rollCallService.today(),
      blocks: this.blocksService.list(),
      exits: this.exitRequestsService.list(),
    })
      .pipe(finalize(() => (this.loading = false)))
      .subscribe({
        next: ({ rollCall, blocks, exits }) => {
          this.rollCall = rollCall;
          this.blocks = blocks;
          this.exits = exits;
          this.statuses = {};
          rollCall.forEach((entry) => (this.statuses[entry.residentId] = entry.status));
          this.openBlocks = {};
          blocks.forEach((block) => (this.openBlocks[block.id] = true));
        },
        error: () => {
          this.error = 'Não foi possível carregar a chamada noturna.';
          this.rollCall = [];
          this.blocks = [];
          this.exits = [];
          this.statuses = {};
          this.openBlocks = {};
        },
      });
  }

  resetFilters(): void {
    this.filters.setValue({ search: '', block: 'Todos', status: 'Todos' });
  }

  initials(name: string): string {
    return initialsFromName(name);
  }

  statusFor(residentId: number): RollCallStatus {
    return this.statuses[residentId] ?? null;
  }

  setStatus(residentId: number, status: RollCallStatus): void {
    this.statuses[residentId] = status;
  }

  approvedExit(residentId: number): ExitRequest | undefined {
    return this.exits.find((request) => request.residentId === residentId && request.status === 'Aprovada');
  }

  blockStats(residents: RollCallEntry[]): { presente: number; ausente: number; autorizado: number; pend: number } {
    const presente = residents.filter((entry) => this.statusFor(entry.residentId) === 'presente').length;
    const ausente = residents.filter((entry) => this.statusFor(entry.residentId) === 'ausente').length;
    const autorizado = residents.filter((entry) => this.statusFor(entry.residentId) === 'ausente' && this.approvedExit(entry.residentId)).length;
    const pend = residents.length - (presente + ausente);
    return { presente, ausente, autorizado, pend };
  }

  toggleBlock(blockId: string): void {
    this.openBlocks[blockId] = !this.openBlocks[blockId];
  }

  isBlockOpen(blockId: string): boolean {
    return this.openBlocks[blockId] ?? true;
  }

  confirmRollCall(): void {
    if (this.saving) return;

    this.saving = true;
    this.rollCallService
      .submitToday({ statuses: this.statuses })
      .pipe(finalize(() => (this.saving = false)))
      .subscribe({
        next: () => this.toast.show('Chamada registrada'),
        error: () => this.toast.show('Não foi possível registrar a chamada'),
      });
  }
}
