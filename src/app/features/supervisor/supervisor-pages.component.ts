import { CommonModule } from '@angular/common';
import { Component, Input, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import type { ExitRequest, Room, RollCallEntry, RollCallStatus, WarningNotice } from '../../core/models/sager.models';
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

const SUPERVISOR_IMPORTS = [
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
  selector: 'app-exit-rule-badges',
  standalone: true,
  imports: [CommonModule, BadgeComponent],
  template: `
    <div class="flex gap-2 wrap">
      <app-badge *ngFor="let channel of channels" [kind]="kindFor(channel)">{{ channel }}</app-badge>
    </div>
  `,
})
export class ExitRuleBadgesComponent {
  private readonly data = inject(SagerDataService);
  @Input()
  type = '';

  get channels(): string[] {
    return this.data.getExitRule(this.type).channels ?? [];
  }

  kindFor(channel: string): 'default' | 'warning' | 'info' {
    return channel === 'Documento' ? 'warning' : channel === 'Ligação' || channel === 'Responsáveis' ? 'info' : 'default';
  }
}

@Component({
  selector: 'app-supervisor-dashboard',
  standalone: true,
  imports: SUPERVISOR_IMPORTS,
  template: `
    <div class="stats-grid">
      <app-stat-card label="Chamada noturna (22:30)" [value]="checkedIn + '/' + minorsToday" [trend]="minorsToday - checkedIn + ' pendentes'" trendDir="down" />
      <app-stat-card label="Saídas a aprovar" [value]="pending" trend="Hoje" />
      <app-stat-card label="Avaliações de limpeza" value="3" trend="esta semana" />
    </div>

    <div class="dashboard-grid">
      <div class="card">
        <div class="card-header"><h3 class="card-title">Próximas tarefas</h3></div>
        <div class="card-body flex flex-col gap-3">
          <button class="btn btn-primary btn-block btn-lg" type="button" (click)="go('/supervisor/chamada')"><app-icon name="moon" /> Iniciar chamada noturna</button>
          <button class="btn btn-outline btn-block" type="button" (click)="go('/supervisor/saidas')"><app-icon name="door" /> Aprovar saídas ({{ pending }})</button>
          <button class="btn btn-outline btn-block" type="button" (click)="go('/supervisor/limpeza')"><app-icon name="sparkles" /> Avaliar limpeza</button>
          <button class="btn btn-outline btn-block" type="button" (click)="go('/supervisor/advertencias')"><app-icon name="warning" /> Notificar advertência</button>
        </div>
      </div>
      <div class="card">
        <div class="card-header">
          <h3 class="card-title">Notificações automáticas</h3>
          <app-badge kind="danger">2 novas</app-badge>
        </div>
        <div class="card-body">
          <div class="notif-list">
            <div class="notif unread">
              <div class="notif-icon danger"><app-icon name="warning" /></div>
              <div class="notif-content">
                <div class="notif-title">Diego Pereira faltou à chamada</div>
                <div class="notif-meta">Ontem, 22:35 · R3-104 · Sem autorização registrada</div>
              </div>
            </div>
            <div class="notif unread">
              <div class="notif-icon warning"><app-icon name="sparkles" /></div>
              <div class="notif-content">
                <div class="notif-title">Limpeza R3-104 abaixo da nota mínima</div>
                <div class="notif-meta">Ontem, 09:30 · Nota 7.2 · Sugestão de advertência ao supervisor</div>
              </div>
            </div>
            <div class="notif">
              <div class="notif-icon info"><app-icon name="door" /></div>
              <div class="notif-content">
                <div class="notif-title">Nova solicitação de saída — Gabriela Faria</div>
                <div class="notif-meta">Hoje, 20:44 · Pernoite (final de semana)</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
})
export class SupervisorDashboardComponent {
  private readonly data = inject(SagerDataService);
  private readonly router = inject(Router);

  get pending() {
    return this.data.snapshot.exitRequests.filter((request) => request.status === 'Pendente').length;
  }

  get minorsToday() {
    return this.data.snapshot.rollCallToday.length;
  }

  get checkedIn() {
    return this.data.snapshot.rollCallToday.filter((entry) => entry.status).length;
  }

  go(path: string): void {
    void this.router.navigate([path]);
  }
}

@Component({
  selector: 'app-roll-call',
  standalone: true,
  imports: SUPERVISOR_IMPORTS,
  template: `
    <div class="card mb-4">
      <div class="card-body rollcall-summary">
        <div>
          <div class="font-bold summary-title">Chamada noturna — 25/04/2026</div>
          <div class="text-muted">Horário programado: 22:30 · Apenas residentes menores de idade · Agrupado por bloco</div>
        </div>
        <div class="flex items-center gap-3 wrap">
          <div class="text-muted">{{ filled }} de {{ total }} marcados · {{ authorizedAbsences }} ausências autorizadas · {{ unauthorizedAbsences }} sem autorização</div>
          <button class="btn btn-primary btn-lg" type="button" (click)="confirmRollCall()"><app-icon name="check" /> Confirmar chamada</button>
        </div>
      </div>
    </div>

    <form [formGroup]="filters">
      <app-filter-panel [resultText]="visibleRollCall.length + ' de ' + total + ' residentes'">
        <app-filter-field label="Buscar" [wide]="true"><input class="search-input" formControlName="search" placeholder="Residente ou quarto..." /></app-filter-field>
        <app-filter-field label="Bloco"><select class="select" formControlName="block"><option>Todos</option><option *ngFor="let block of blocks" [value]="block.id">{{ block.label }}</option></select></app-filter-field>
        <app-filter-field label="Situação"><select class="select" formControlName="status"><option>Todos</option><option>Pendentes</option><option>Presentes</option><option>Ausentes autorizados</option><option>Ausentes sem autorização</option></select></app-filter-field>
        <button filter-actions type="button" class="btn btn-outline btn-sm filter-clear" (click)="filters.setValue({ search: '', block: 'Todos', status: 'Todos' })"><app-icon name="refresh" /> Limpar filtros</button>
      </app-filter-panel>
    </form>

    <div *ngFor="let group of byBlock" class="card mb-4 block-group">
      <button type="button" class="block-header" (click)="toggleBlock(group.block.id)">
        <div class="block-header-left">
          <div class="block-badge" [class.fem]="group.block.gender === 'Feminino'" [class.masc]="group.block.gender !== 'Feminino'">{{ group.block.name }}</div>
          <div>
            <div class="font-bold summary-title">{{ group.block.label }}</div>
            <div class="text-subtle table-subtext">{{ group.block.rooms }} quartos · {{ group.residents.length }} {{ group.residents.length === 1 ? 'menor' : 'menores' }} para chamada</div>
          </div>
        </div>
        <div class="block-header-right">
          <span class="block-stat block-stat-pres" title="Presentes">{{ blockStats(group.residents).presente }}</span>
          <span class="block-stat block-stat-just" title="Ausentes com saída aprovada">{{ blockStats(group.residents).autorizado }}</span>
          <span class="block-stat block-stat-aus" title="Ausentes">{{ blockStats(group.residents).ausente }}</span>
          <span class="block-stat block-stat-pend" title="Pendentes">{{ blockStats(group.residents).pend }}</span>
          <app-icon name="chevronRight" [className]="isBlockOpen(group.block.id) ? 'ico rotate-90' : 'ico'" />
        </div>
      </button>
      <div class="block-body" *ngIf="isBlockOpen(group.block.id)">
        <div *ngFor="let entry of group.residents" class="rollcall-row">
          <app-avatar [initials]="initials(entry.name)" />
          <div class="rollcall-info">
            <div class="font-semibold truncate">{{ entry.name }}</div>
            <div class="text-subtle table-subtext">Quarto {{ entry.room }}</div>
            <div class="mt-2" *ngIf="statusFor(entry.residentId) === 'ausente' && approvedExit(entry.residentId) as exit">
              <app-badge kind="success">Saída aprovada: {{ exit.type }}</app-badge>
            </div>
            <div class="mt-2" *ngIf="statusFor(entry.residentId) === 'ausente' && !approvedExit(entry.residentId)">
              <app-badge kind="danger">Sem autorização prévia</app-badge>
            </div>
          </div>
          <div class="rollcall-actions">
            <button type="button" class="presence-btn present" [class.active]="statusFor(entry.residentId) === 'presente'" (click)="setStatus(entry.residentId, 'presente')">Presente</button>
            <button type="button" class="presence-btn absent" [class.active]="statusFor(entry.residentId) === 'ausente'" (click)="setStatus(entry.residentId, 'ausente')">Ausente</button>
          </div>
        </div>
      </div>
    </div>
  `,
})
export class RollCallComponent {
  private readonly data = inject(SagerDataService);
  private readonly toast = inject(ToastService);
  private readonly fb = inject(FormBuilder);

  readonly filters = this.fb.nonNullable.group({ search: '', block: 'Todos', status: 'Todos' });
  readonly statuses: Record<number, RollCallStatus> = Object.fromEntries(
    this.data.snapshot.rollCallToday.map((entry) => [entry.residentId, entry.status]),
  );
  readonly openBlocks: Record<string, boolean> = Object.fromEntries(this.data.snapshot.blocks.map((block) => [block.id, true]));

  get blocks() {
    return this.data.snapshot.blocks;
  }

  get rollCall() {
    return this.data.snapshot.rollCallToday;
  }

  get total() {
    return this.rollCall.length;
  }

  get filled() {
    return Object.values(this.statuses).filter(Boolean).length;
  }

  get authorizedAbsences() {
    return this.rollCall.filter((entry) => this.statusFor(entry.residentId) === 'ausente' && this.approvedExit(entry.residentId)).length;
  }

  get unauthorizedAbsences() {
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

  get byBlock() {
    return this.blocks
      .map((block) => ({ block, residents: this.visibleRollCall.filter((entry) => entry.block === block.id) }))
      .filter((group) => group.residents.length > 0);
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
    return this.data.approvedExitForResident(residentId);
  }

  blockStats(residents: RollCallEntry[]) {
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
    return this.openBlocks[blockId];
  }

  confirmRollCall(): void {
    this.data.submitRollCall(this.statuses);
    this.toast.show(`Chamada registrada: ${this.unauthorizedAbsences} ausência(s) sem autorização e ${this.authorizedAbsences} autorizada(s)`);
  }
}

@Component({
  selector: 'app-exit-approval',
  standalone: true,
  imports: [...SUPERVISOR_IMPORTS, ExitRuleBadgesComponent],
  template: `
    <form [formGroup]="filters">
      <app-filter-panel [resultText]="filteredRequests.length + ' de ' + requests.length + ' solicitações'">
        <app-filter-field label="Buscar" [wide]="true"><input class="search-input" formControlName="search" placeholder="Residente, quarto ou motivo..." /></app-filter-field>
        <app-filter-field label="Status"><select class="select" formControlName="status"><option>Todos</option><option>Pendente</option><option>Aprovada</option><option>Rejeitada</option><option>Expirada</option></select></app-filter-field>
        <app-filter-field label="Tipo de saída"><select class="select" formControlName="type"><option>Todos</option><option *ngFor="let type of exitTypes">{{ type }}</option></select></app-filter-field>
        <app-filter-field label="Bloco"><select class="select" formControlName="block"><option>Todos</option><option *ngFor="let block of blocks" [value]="block.id">{{ block.label }}</option></select></app-filter-field>
        <app-filter-field label="Autorização"><select class="select" formControlName="authorization"><option>Todos</option><option>Requer autorização</option><option>Sem autorização dos pais</option></select></app-filter-field>
        <button filter-actions type="button" class="btn btn-outline btn-sm filter-clear" (click)="filters.setValue({ search: '', status: 'Pendente', type: 'Todos', block: 'Todos', authorization: 'Todos' })"><app-icon name="refresh" /> Limpar filtros</button>
      </app-filter-panel>
    </form>

    <div class="flex flex-col gap-3">
      <div *ngFor="let request of filteredRequests" class="card">
        <div class="card-body">
          <div class="flex items-center gap-4 mb-3 wrap">
            <app-avatar [initials]="initials(request.residentName)" />
            <div class="flex-1">
              <div class="font-semibold card-name">{{ request.residentName }}</div>
              <div class="text-muted">Quarto {{ request.room }} · {{ residentBlock(request) }} · Solicitado em {{ request.created }}</div>
            </div>
            <app-badge [kind]="needsFamilyAuthorization(request) ? 'info' : 'default'">{{ request.type }}</app-badge>
            <app-status-badge [status]="request.status" />
          </div>
          <div class="grid-3 mb-3">
            <div><div class="overline">SAÍDA</div><div class="font-semibold">{{ request.out }}</div></div>
            <div><div class="overline">RETORNO PREVISTO</div><div class="font-semibold">{{ request.back }}</div></div>
            <div><div class="overline">REGRA</div><div class="font-semibold">{{ exitRule(request.type).summary }}</div></div>
          </div>
          <div class="mb-3">
            <div class="overline">AUTORIZAÇÃO E NOTIFICAÇÃO</div>
            <div class="text-muted mb-2">{{ exitRule(request.type).authorization }}</div>
            <app-exit-rule-badges [type]="request.type" />
          </div>
          <div class="mb-3"><div class="overline">MOTIVO</div><div>{{ request.reason }}</div></div>
          <div *ngIf="request.reasonReject" class="reject-note"><strong>Motivo da rejeição:</strong> {{ request.reasonReject }}</div>
          <div *ngIf="request.status === 'Pendente'" class="flex gap-3 wrap">
            <button class="btn btn-primary" type="button" (click)="approve(request.id)"><app-icon name="check" /> Aprovar</button>
            <button class="btn btn-outline" type="button" (click)="openReject(request)"><app-icon name="x" /> Rejeitar</button>
            <button class="btn btn-ghost" type="button" *ngIf="needsFamilyAuthorization(request)"><app-icon name="phone" /> Contatar responsável</button>
          </div>
          <div *ngIf="request.decidedBy" class="text-subtle table-subtext">Decidido por {{ request.decidedBy }} em {{ request.decidedAt }}</div>
        </div>
      </div>
    </div>

    <app-modal [open]="!!rejecting" title="Rejeitar solicitação" (close)="rejecting = null">
      <p>Você está rejeitando a solicitação de <strong>{{ rejecting?.residentName }}</strong>. O motivo será enviado ao residente.</p>
      <form [formGroup]="rejectForm">
        <div class="field"><label class="label">Motivo da rejeição (obrigatório)</label><textarea class="textarea" formControlName="reason" placeholder="Explique o motivo..."></textarea></div>
      </form>
      <div modal-footer class="modal-actions">
        <button class="btn btn-outline" type="button" (click)="rejecting = null">Cancelar</button>
        <button class="btn btn-danger" type="button" (click)="reject()">Confirmar rejeição</button>
      </div>
    </app-modal>
  `,
})
export class ExitApprovalComponent {
  private readonly data = inject(SagerDataService);
  private readonly toast = inject(ToastService);
  private readonly fb = inject(FormBuilder);

  rejecting: ExitRequest | null = null;
  readonly filters = this.fb.nonNullable.group({ search: '', status: 'Pendente', type: 'Todos', block: 'Todos', authorization: 'Todos' });
  readonly rejectForm = this.fb.nonNullable.group({ reason: '' });

  get requests() {
    return this.data.snapshot.exitRequests;
  }

  get blocks() {
    return this.data.snapshot.blocks;
  }

  get exitTypes() {
    return this.data.getExitTypes();
  }

  get filteredRequests(): ExitRequest[] {
    const filters = this.filters.getRawValue();
    return this.requests.filter((request) => {
      const resident = this.data.residentFor(request.residentId);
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

  initials(name: string): string {
    return initialsFromName(name);
  }

  exitRule(type: string) {
    return this.data.getExitRule(type);
  }

  needsFamilyAuthorization(request: ExitRequest): boolean {
    return !!this.exitRule(request.type).needsFamilyAuthorization;
  }

  residentBlock(request: ExitRequest): string {
    return this.data.residentFor(request.residentId)?.block ?? 'Sem bloco';
  }

  approve(id: number): void {
    this.data.approveExitRequest(id);
    this.toast.show('Saída aprovada — residente notificado');
  }

  openReject(request: ExitRequest): void {
    this.rejecting = request;
    this.rejectForm.setValue({ reason: '' });
  }

  reject(): void {
    if (!this.rejecting) return;
    this.data.rejectExitRequest(this.rejecting.id, this.rejectForm.controls.reason.value || 'Sem motivo informado');
    this.rejecting = null;
    this.toast.show('Saída rejeitada — residente notificado');
  }
}

@Component({
  selector: 'app-cleaning-eval',
  standalone: true,
  imports: SUPERVISOR_IMPORTS,
  template: `
    <div class="cleaning-grid">
      <div class="card">
        <div class="card-header"><h3 class="card-title">Selecione um quarto</h3></div>
        <div class="card-body room-filter">
          <form [formGroup]="filters">
            <app-filter-panel [compact]="true" [resultText]="filteredRooms.length + ' de ' + rooms.length + ' quartos'">
              <app-filter-field label="Buscar"><input class="search-input" formControlName="search" placeholder="Quarto, bloco ou andar..." /></app-filter-field>
              <app-filter-field label="Bloco"><select class="select" formControlName="block"><option>Todos</option><option *ngFor="let block of blocks" [value]="block.id">{{ block.label }}</option></select></app-filter-field>
              <app-filter-field label="Nota"><select class="select" formControlName="score"><option>Todos</option><option>Excelente</option><option>Atenção</option><option>Crítico</option></select></app-filter-field>
              <button filter-actions type="button" class="btn btn-outline btn-sm filter-clear" (click)="filters.setValue({ search: '', block: 'Todos', score: 'Todos' })"><app-icon name="refresh" /> Limpar filtros</button>
            </app-filter-panel>
          </form>
        </div>
        <div class="room-list">
          <button *ngFor="let room of filteredRooms" type="button" class="room-row" [class.active]="selectedRoom?.id === room.id" (click)="selectRoom(room)">
            <span>{{ room.number }} — {{ room.block }}</span>
            <app-badge [kind]="room.score >= 9 ? 'success' : room.score >= 7 ? 'warning' : 'danger'">{{ room.score.toFixed(1) }}</app-badge>
          </button>
        </div>
      </div>

      <div class="card">
        <div *ngIf="!selectedRoom" class="card-body text-center empty-state">
          <app-icon name="sparkles" className="ico ico-xl" />
          <p class="text-muted mt-3">Selecione um quarto à esquerda para iniciar a avaliação.</p>
        </div>
        <ng-container *ngIf="selectedRoom">
          <div class="card-header">
            <div>
              <h3 class="card-title">Avaliar Quarto {{ selectedRoom.number }}</h3>
              <div class="text-muted">{{ selectedRoom.block }} · {{ selectedRoom.floor }} · Última: {{ selectedRoom.lastClean | dateOnly }}</div>
            </div>
            <div class="cleaning-total" [class.good]="total >= 9" [class.warn]="total >= 7 && total < 9" [class.bad]="total < 7">{{ total.toFixed(1) }}</div>
          </div>
          <div class="card-body">
            <div *ngFor="let criterion of criteria" class="score-section">
              <div class="flex justify-between mb-2">
                <div>
                  <div class="font-semibold">{{ criterion.label }}</div>
                  <div class="text-subtle table-subtext">{{ criterion.desc }}</div>
                </div>
                <div class="font-bold score-label">{{ scoreFor(criterion.key) }}/10</div>
              </div>
              <div class="score-bar">
                <button *ngFor="let n of scoreValues" type="button" class="score-cell" [class.active]="scoreFor(criterion.key) >= n" (click)="setScore(criterion.key, n)">{{ n }}</button>
              </div>
            </div>
            <form [formGroup]="evaluationForm">
              <div class="field"><label class="label">Observações</label><textarea class="textarea" formControlName="note" placeholder="Comentários, melhorias necessárias..."></textarea></div>
            </form>
            <button class="btn btn-primary" type="button" (click)="saveEvaluation()"><app-icon name="check" /> Salvar avaliação</button>
          </div>
        </ng-container>
      </div>
    </div>
  `,
})
export class CleaningEvalComponent {
  private readonly data = inject(SagerDataService);
  private readonly toast = inject(ToastService);
  private readonly fb = inject(FormBuilder);

  selectedRoom: Room | null = null;
  readonly scoreValues = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
  readonly criteria = [
    { key: 'organization', label: 'Organização', desc: 'Pertences arrumados, mesas livres, armário organizado' },
    { key: 'hygiene', label: 'Higiene', desc: 'Piso, banheiro, ausência de lixo' },
    { key: 'beds', label: 'Camas', desc: 'Lençóis arrumados, travesseiros no lugar' },
  ] as const;
  readonly filters = this.fb.nonNullable.group({ search: '', block: 'Todos', score: 'Todos' });
  readonly evaluationForm = this.fb.nonNullable.group({ organization: 0, hygiene: 0, beds: 0, note: '' });

  get rooms() {
    return this.data.snapshot.rooms;
  }

  get blocks() {
    return this.data.snapshot.blocks;
  }

  get filteredRooms(): Room[] {
    const filters = this.filters.getRawValue();
    return this.rooms.filter(
      (room) =>
        (textMatch(room.number, filters.search) || textMatch(room.block, filters.search) || textMatch(room.floor, filters.search)) &&
        (filters.block === 'Todos' || room.block === filters.block) &&
        (filters.score === 'Todos' ||
          (filters.score === 'Excelente' && room.score >= 9) ||
          (filters.score === 'Atenção' && room.score >= 7 && room.score < 9) ||
          (filters.score === 'Crítico' && room.score < 7)),
    );
  }

  get total(): number {
    const form = this.evaluationForm.getRawValue();
    return Number(((form.organization + form.hygiene + form.beds) / 3).toFixed(1));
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
    if (!this.selectedRoom) return;
    const form = this.evaluationForm.getRawValue();
    const score = this.data.saveCleaningEvaluation(
      this.selectedRoom,
      { organization: form.organization, hygiene: form.hygiene, beds: form.beds },
      form.note,
    );
    this.evaluationForm.setValue({ organization: 0, hygiene: 0, beds: 0, note: '' });
    this.toast.show(`Avaliação registrada (${score.toFixed(1)})`);
  }
}

@Component({
  selector: 'app-warnings-panel',
  standalone: true,
  imports: SUPERVISOR_IMPORTS,
  template: `
    <div class="card mb-4 warning-info">
      <div class="card-body flex gap-3 items-start">
        <div class="notif-icon warning"><app-icon name="info" /></div>
        <div>
          <div class="font-semibold">Notificações de advertência</div>
          <div class="warning-info-text">
            Esta tela apenas <strong>notifica</strong> ocorrências detectadas pelo sistema. O sistema não registra advertências automaticamente — cabe ao supervisor decidir se aplica ou não a advertência ao aluno presencialmente.
          </div>
        </div>
      </div>
    </div>

    <form [formGroup]="filters">
      <app-filter-panel [resultText]="filteredWarnings.length + ' de ' + warnings.length + ' notificações'">
        <app-filter-field label="Buscar" [wide]="true"><input class="search-input" formControlName="search" placeholder="Residente, motivo ou descrição..." /></app-filter-field>
        <app-filter-field label="Bloco"><select class="select" formControlName="block"><option>Todos</option><option *ngFor="let block of blocks" [value]="block.id">{{ block.label }}</option></select></app-filter-field>
        <app-filter-field label="Gravidade"><select class="select" formControlName="level"><option>Todas</option><option>Leve</option><option>Média</option><option>Grave</option></select></app-filter-field>
        <app-filter-field label="Leitura"><select class="select" formControlName="read"><option>Todas</option><option>Não lidas</option><option>Lidas</option></select></app-filter-field>
        <app-filter-field label="Supervisor"><select class="select" formControlName="supervisor"><option>Todos</option><option *ngFor="let supervisor of supervisors">{{ supervisor }}</option></select></app-filter-field>
        <button filter-actions type="button" class="btn btn-outline btn-sm filter-clear" (click)="filters.setValue({ search: '', block: 'Todos', level: 'Todas', read: 'Todas', supervisor: 'Todos' })"><app-icon name="refresh" /> Limpar filtros</button>
      </app-filter-panel>
    </form>

    <div class="card">
      <table class="table">
        <thead><tr><th>Residente</th><th>Data</th><th>Motivo</th><th>Gravidade sugerida</th><th>Leitura</th><th>Detectado por</th><th></th></tr></thead>
        <tbody>
          <tr *ngFor="let warning of filteredWarnings">
            <td class="font-semibold">{{ warning.residentName }}</td>
            <td data-label="Data">{{ warning.date | dateOnly }}</td>
            <td data-label="Motivo">{{ warning.reason }}</td>
            <td data-label="Gravidade"><app-badge [kind]="levelKind(warning.level)">{{ warning.level }}</app-badge></td>
            <td data-label="Leitura"><app-badge [kind]="warning.read ? 'success' : 'danger'">{{ warning.read ? 'Lida' : 'Nova' }}</app-badge></td>
            <td data-label="Detectado por" class="text-muted">{{ warning.supervisor }}</td>
            <td><button class="btn btn-outline btn-sm" type="button" (click)="openWarning(warning)"><app-icon name="eye" /> Visualizar</button></td>
          </tr>
        </tbody>
      </table>
    </div>

    <app-modal [open]="!!viewing" title="Visualizar advertência" (close)="viewing = null">
      <div class="grid-2">
        <div><div class="text-subtle">Residente</div><div class="font-semibold">{{ viewing?.residentName }}</div></div>
        <div><div class="text-subtle">Data</div><div class="font-semibold">{{ viewing?.date | dateOnly }}</div></div>
        <div><div class="text-subtle">Gravidade</div><app-badge [kind]="levelKind(viewing?.level || 'Leve')">{{ viewing?.level }}</app-badge></div>
        <div><div class="text-subtle">Detectado por</div><div class="font-semibold">{{ viewing?.supervisor }}</div></div>
      </div>
      <div class="field"><label class="label">Motivo</label><div>{{ viewing?.reason }}</div></div>
      <div class="field"><label class="label">Descrição</label><div class="text-muted">{{ viewing?.description }}</div></div>
      <app-badge kind="success">Marcada como lida</app-badge>
      <div modal-footer class="modal-actions">
        <button class="btn btn-primary" type="button" (click)="viewing = null">Fechar</button>
      </div>
    </app-modal>
  `,
})
export class WarningsPanelComponent {
  private readonly data = inject(SagerDataService);
  private readonly toast = inject(ToastService);
  private readonly fb = inject(FormBuilder);

  viewing: WarningNotice | null = null;
  readonly filters = this.fb.nonNullable.group({ search: '', block: 'Todos', level: 'Todas', read: 'Todas', supervisor: 'Todos' });

  get warnings() {
    return this.data.snapshot.warnings;
  }

  get blocks() {
    return this.data.snapshot.blocks;
  }

  get supervisors() {
    return uniqueValues(this.warnings, 'supervisor');
  }

  get filteredWarnings(): WarningNotice[] {
    const filters = this.filters.getRawValue();
    return this.warnings.filter((warning) => {
      const resident = this.data.residentFor(warning.residentId);
      return (
        (textMatch(warning.residentName, filters.search) || textMatch(warning.reason, filters.search) || textMatch(warning.description, filters.search)) &&
        (filters.block === 'Todos' || resident?.block === filters.block) &&
        (filters.level === 'Todas' || warning.level === filters.level) &&
        (filters.read === 'Todas' || (filters.read === 'Lidas' ? warning.read : !warning.read)) &&
        (filters.supervisor === 'Todos' || warning.supervisor === filters.supervisor)
      );
    });
  }

  levelKind(level: string): 'default' | 'warning' | 'danger' {
    return level === 'Grave' ? 'danger' : level === 'Média' ? 'warning' : 'default';
  }

  openWarning(warning: WarningNotice): void {
    this.viewing = this.data.markWarningRead(warning.id) ?? { ...warning, read: true };
    this.toast.show('Advertência marcada como lida');
  }
}
