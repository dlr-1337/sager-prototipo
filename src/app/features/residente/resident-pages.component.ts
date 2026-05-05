import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import type { ExitRequest, Notice, Resident, WarningNotice } from '../../core/models/sager.models';
import { AuthService } from '../../core/services/auth.service';
import { SagerDataService } from '../../core/services/sager-data.service';
import { ToastService } from '../../core/services/toast.service';
import {
  AvatarComponent,
  BadgeComponent,
  FilterFieldComponent,
  FilterPanelComponent,
  IconComponent,
  ModalComponent,
  StatusBadgeComponent,
} from '../../shared/ui/ui-components';
import { textMatch } from '../../shared/utils/text';
import { DateOnlyPipe } from '../../shared/utils/date-only.pipe';

const RESIDENT_IMPORTS = [
  CommonModule,
  ReactiveFormsModule,
  IconComponent,
  AvatarComponent,
  BadgeComponent,
  StatusBadgeComponent,
  FilterPanelComponent,
  FilterFieldComponent,
  ModalComponent,
  DateOnlyPipe,
];

abstract class ResidentBase {
  protected readonly data = inject(SagerDataService);
  protected readonly toast = inject(ToastService);
  protected readonly fb = inject(FormBuilder);

  get me(): Resident {
    return this.data.snapshot.residents[0];
  }

  get exitTypes(): string[] {
    return this.data.getExitTypes();
  }

  exitRule(type: string) {
    return this.data.getExitRule(type);
  }
}

@Component({
  selector: 'app-resident-home',
  standalone: true,
  imports: RESIDENT_IMPORTS,
  template: `
    <div class="phone-card hero-card resident-hero">
      <div class="hero-muted">Olá,</div>
      <div class="font-bold hero-name">Ana Carolina</div>
      <div class="hero-room">Quarto {{ me.room }} · {{ me.course }}</div>
      <div class="hero-stats">
        <div><div class="hero-label">Posição no ranking</div><div class="font-bold hero-value">#{{ me.rank }}</div></div>
        <div><div class="hero-label">Nota atual</div><div class="font-bold hero-value">{{ me.score }}</div></div>
      </div>
    </div>

    <div class="phone-section-title">Acesso rápido</div>
    <div class="resident-quick-grid">
      <button class="phone-card quick-action" type="button" (click)="go('/residente/saidas')">
        <app-icon name="door" className="ico ico-xl" />
        <div class="font-semibold mt-2">Solicitar saída</div>
      </button>
      <button class="phone-card quick-action badge-anchor" type="button" (click)="go('/residente/avisos')">
        <span class="quick-badge" *ngIf="unreadWarnings > 0">{{ unreadWarnings }}</span>
        <app-icon name="bell" className="ico ico-xl" />
        <div class="font-semibold mt-2">Avisos</div>
      </button>
      <button class="phone-card quick-action" type="button" (click)="go('/residente/ranking')">
        <app-icon name="trophy" className="ico ico-xl" />
        <div class="font-semibold mt-2">Ranking</div>
      </button>
      <button class="phone-card quick-action" type="button" (click)="go('/residente/perfil')">
        <app-icon name="user" className="ico ico-xl" />
        <div class="font-semibold mt-2">Meu perfil</div>
      </button>
    </div>

    <ng-container *ngIf="lastExit">
      <div class="phone-section-title">Minhas saídas</div>
      <div class="phone-card">
        <div class="flex justify-between items-center mb-2">
          <div class="font-semibold">{{ lastExit.type }} — {{ lastExit.reason.split(' — ')[0] }}</div>
          <app-status-badge [status]="lastExit.status" />
        </div>
        <div class="text-muted phone-text">Saída: {{ lastExit.out }}</div>
        <div class="text-muted phone-text">Retorno: {{ lastExit.back }}</div>
      </div>
    </ng-container>

    <div class="phone-section-title">Últimos avisos</div>
    <div *ngFor="let notice of latestNotices" class="phone-card clickable" (click)="go('/residente/avisos')">
      <div class="flex justify-between items-center mb-2">
        <app-badge kind="info">{{ notice.category }}</app-badge>
        <span class="text-subtle date-text">{{ notice.date | dateOnly }}</span>
      </div>
      <div class="font-semibold">{{ notice.title }}</div>
      <div class="text-muted phone-text mt-1">{{ notice.body.slice(0, 90) }}...</div>
    </div>
  `,
})
export class ResidentHomeComponent extends ResidentBase {
  private readonly router = inject(Router);

  get unreadWarnings(): number {
    return this.data.snapshot.warnings.filter((warning) => warning.residentId === this.me.id && !warning.read).length;
  }

  get lastExit(): ExitRequest | undefined {
    return this.data.snapshot.exitRequests.filter((request) => request.residentId === this.me.id)[0];
  }

  get latestNotices(): Notice[] {
    return this.data.snapshot.notices.slice(0, 2);
  }

  go(path: string): void {
    void this.router.navigate([path]);
  }
}

@Component({
  selector: 'app-resident-exits',
  standalone: true,
  imports: RESIDENT_IMPORTS,
  template: `
    <button class="btn btn-primary btn-block btn-lg mb-4" type="button" (click)="openNewRequest()">
      <app-icon name="plus" /> Nova solicitação
    </button>

    <form [formGroup]="filters">
      <app-filter-panel [compact]="true" [resultText]="myExits.length + ' de ' + allMyExits.length + ' saídas'">
        <app-filter-field label="Buscar"><input class="search-input" formControlName="search" placeholder="Motivo ou tipo..." /></app-filter-field>
        <app-filter-field label="Status"><select class="select" formControlName="status"><option>Todos</option><option>Pendente</option><option>Aprovada</option><option>Rejeitada</option><option>Expirada</option></select></app-filter-field>
        <app-filter-field label="Tipo"><select class="select" formControlName="type"><option>Todos</option><option *ngFor="let type of exitTypes">{{ type }}</option></select></app-filter-field>
        <button filter-actions type="button" class="btn btn-outline btn-sm filter-clear" (click)="filters.setValue({ search: '', status: 'Todos', type: 'Todos' })"><app-icon name="refresh" /> Limpar filtros</button>
      </app-filter-panel>
    </form>

    <div *ngIf="myExits.length === 0" class="text-center text-muted mt-4">Nenhuma solicitação ainda.</div>

    <div *ngFor="let request of myExits" class="phone-card">
      <div class="flex justify-between items-center mb-2">
        <app-badge [kind]="exitRule(request.type).needsFamilyAuthorization ? 'info' : 'default'">{{ request.type }}</app-badge>
        <app-status-badge [status]="request.status" />
      </div>
      <div class="font-semibold mb-2">{{ request.reason }}</div>
      <div class="text-muted mb-2 phone-text">{{ exitRule(request.type).authorization }}</div>
      <div class="phone-text">
        <div class="text-subtle">SAÍDA</div>
        <div>{{ request.out }}</div>
        <div class="text-subtle mt-2">RETORNO</div>
        <div>{{ request.back }}</div>
      </div>
      <div *ngIf="request.reasonReject" class="reject-note phone-text"><strong>Motivo:</strong> {{ request.reasonReject }}</div>
      <div *ngIf="request.status === 'Pendente'" class="text-subtle mt-3 phone-text">Aguardando aprovação do supervisor.</div>
    </div>

    <app-modal [open]="showNew" title="Nova solicitação de saída" (close)="showNew = false">
      <form [formGroup]="requestForm">
        <div class="field"><label class="label">Tipo de saída</label><select class="select" formControlName="type"><option *ngFor="let type of exitTypes">{{ type }}</option></select></div>
        <div class="field"><label class="label">Data e hora de saída</label><input class="input" type="datetime-local" formControlName="out" /></div>
        <div class="field"><label class="label">Data e hora de retorno</label><input class="input" type="datetime-local" formControlName="back" /></div>
        <div class="field"><label class="label">Motivo</label><textarea class="textarea" formControlName="reason" placeholder="Ex.: Consulta médica, visita à família..."></textarea></div>
        <div class="field attention-box">
          <div class="flex items-center gap-2"><app-icon name="info" /> <strong>Atenção:</strong></div>
          <div class="attention-text">{{ currentRule.summary }}. {{ currentRule.authorization }}.</div>
          <div class="flex gap-2 mt-3 wrap">
            <app-badge *ngFor="let channel of currentRule.channels" [kind]="channelKind(channel)">{{ channel }}</app-badge>
          </div>
        </div>
      </form>
      <div modal-footer class="modal-actions">
        <button class="btn btn-outline" type="button" (click)="showNew = false">Cancelar</button>
        <button class="btn btn-primary" type="button" (click)="sendRequest()">Enviar solicitação</button>
      </div>
    </app-modal>
  `,
})
export class ResidentExitsComponent extends ResidentBase {
  showNew = false;
  readonly filters = this.fb.nonNullable.group({ search: '', status: 'Todos', type: 'Todos' });
  readonly requestForm = this.fb.nonNullable.group({ type: '', out: '', back: '', reason: '' });

  get allMyExits(): ExitRequest[] {
    return this.data.snapshot.exitRequests.filter((request) => request.residentId === this.me.id);
  }

  get myExits(): ExitRequest[] {
    const filters = this.filters.getRawValue();
    return this.allMyExits.filter(
      (request) =>
        (textMatch(request.reason, filters.search) || textMatch(request.type, filters.search)) &&
        (filters.status === 'Todos' || request.status === filters.status) &&
        (filters.type === 'Todos' || request.type === filters.type),
    );
  }

  get currentRule() {
    return this.exitRule(this.requestForm.controls.type.value || this.exitTypes[0]);
  }

  openNewRequest(): void {
    const type = this.exitTypes[0] || 'Curta';
    this.requestForm.setValue({ type, out: '', back: '', reason: '' });
    this.showNew = true;
  }

  channelKind(channel: string): 'default' | 'warning' | 'info' {
    return channel === 'Documento' ? 'warning' : channel === 'Ligação' || channel === 'Responsáveis' ? 'info' : 'default';
  }

  sendRequest(): void {
    const form = this.requestForm.getRawValue();
    this.data.createExitRequest(
      {
        type: form.type || this.exitTypes[0],
        out: form.out ? form.out.replace('T', ' ') : '2026-05-01 08:00',
        back: form.back ? form.back.replace('T', ' ') : '2026-05-01 18:00',
        reason: form.reason || 'Solicitação sem motivo informado',
      },
      this.me,
    );
    this.showNew = false;
    this.toast.show('Solicitação enviada');
  }
}

@Component({
  selector: 'app-resident-notices',
  standalone: true,
  imports: RESIDENT_IMPORTS,
  template: `
    <div class="section-tabs">
      <button class="section-tab" type="button" [class.active]="tab === 'avisos'" (click)="tab = 'avisos'">Avisos ({{ notices.length }})</button>
      <button class="section-tab" type="button" [class.active]="tab === 'advertencias'" (click)="tab = 'advertencias'">Advertências ({{ myWarnings.length }})</button>
    </div>

    <form [formGroup]="filters">
      <app-filter-panel [compact]="true" [resultText]="resultText">
        <app-filter-field label="Buscar"><input class="search-input" formControlName="search" placeholder="Título, texto ou motivo..." /></app-filter-field>
        <ng-container *ngIf="tab === 'avisos'; else warningFilters">
          <app-filter-field label="Categoria"><select class="select" formControlName="category"><option>Todas</option><option *ngFor="let category of categories">{{ category }}</option></select></app-filter-field>
        </ng-container>
        <ng-template #warningFilters>
          <app-filter-field label="Gravidade"><select class="select" formControlName="level"><option>Todas</option><option>Leve</option><option>Média</option><option>Grave</option></select></app-filter-field>
          <app-filter-field label="Leitura"><select class="select" formControlName="read"><option>Todas</option><option>Não lidas</option><option>Lidas</option></select></app-filter-field>
        </ng-template>
        <button filter-actions type="button" class="btn btn-outline btn-sm filter-clear" (click)="resetFilters()"><app-icon name="refresh" /> Limpar filtros</button>
      </app-filter-panel>
    </form>

    <ng-container *ngIf="tab === 'avisos'">
      <div *ngFor="let notice of filteredNotices" class="phone-card">
        <div class="flex justify-between items-center mb-2">
          <app-badge kind="info">{{ notice.category }}</app-badge>
          <span class="text-subtle date-text">{{ notice.date | dateOnly }}</span>
        </div>
        <div class="font-semibold mb-2">{{ notice.title }}</div>
        <div class="phone-text">{{ notice.body }}</div>
      </div>
    </ng-container>

    <ng-container *ngIf="tab === 'advertencias'">
      <div *ngIf="filteredWarnings.length === 0" class="phone-card text-center empty-warning">
        <app-icon name="check" className="ico ico-xl" />
        <div class="font-semibold mt-2">Nenhuma advertência!</div>
        <div class="text-muted">Continue assim.</div>
      </div>
      <div *ngFor="let warning of filteredWarnings" class="phone-card">
        <div class="flex justify-between items-center mb-2">
          <app-badge [kind]="levelKind(warning.level)">{{ warning.level }}</app-badge>
          <span class="text-subtle date-text">{{ warning.date | dateOnly }}</span>
        </div>
        <div class="font-semibold mb-1">{{ warning.reason }}</div>
        <div class="phone-text text-muted">{{ warning.description }}</div>
        <div class="text-subtle mt-3 date-text">Registrado por {{ warning.supervisor }}</div>
      </div>
    </ng-container>
  `,
})
export class ResidentNoticesComponent extends ResidentBase {
  tab: 'avisos' | 'advertencias' = 'avisos';
  readonly filters = this.fb.nonNullable.group({ search: '', category: 'Todas', level: 'Todas', read: 'Todas' });

  get notices(): Notice[] {
    return this.data.snapshot.notices;
  }

  get myWarnings(): WarningNotice[] {
    return this.data.snapshot.warnings.filter((warning) => warning.residentId === this.me.id);
  }

  get categories(): string[] {
    return [...new Set(this.notices.map((notice) => notice.category))];
  }

  get filteredNotices(): Notice[] {
    const filters = this.filters.getRawValue();
    return this.notices.filter(
      (notice) =>
        (textMatch(notice.title, filters.search) || textMatch(notice.body, filters.search) || textMatch(notice.category, filters.search)) &&
        (filters.category === 'Todas' || notice.category === filters.category),
    );
  }

  get filteredWarnings(): WarningNotice[] {
    const filters = this.filters.getRawValue();
    return this.myWarnings.filter(
      (warning) =>
        (textMatch(warning.reason, filters.search) || textMatch(warning.description, filters.search)) &&
        (filters.level === 'Todas' || warning.level === filters.level) &&
        (filters.read === 'Todas' || (filters.read === 'Lidas' ? warning.read : !warning.read)),
    );
  }

  get resultText(): string {
    return this.tab === 'avisos'
      ? `${this.filteredNotices.length} de ${this.notices.length} avisos`
      : `${this.filteredWarnings.length} de ${this.myWarnings.length} advertências`;
  }

  resetFilters(): void {
    this.filters.setValue({ search: '', category: 'Todas', level: 'Todas', read: 'Todas' });
  }

  levelKind(level: string): 'default' | 'warning' | 'danger' {
    return level === 'Grave' ? 'danger' : level === 'Média' ? 'warning' : 'default';
  }
}

@Component({
  selector: 'app-resident-ranking',
  standalone: true,
  imports: RESIDENT_IMPORTS,
  template: `
    <div class="phone-card text-center ranking-summary">
      <div class="text-muted date-text">Sua posição</div>
      <div class="font-bold ranking-position">#{{ me.rank }}</div>
      <div class="font-semibold">Quarto {{ me.room }} — Nota {{ me.score }}</div>
    </div>

    <div class="flex gap-2 mb-4 period-tabs">
      <button *ngFor="let item of periods" type="button" class="btn btn-sm period-btn" [class.active]="period === item" (click)="period = item">{{ item }}</button>
    </div>

    <form [formGroup]="filters">
      <app-filter-panel [compact]="true" [resultText]="ranked.length + ' de ' + residents.length + ' residentes'">
        <app-filter-field label="Buscar"><input class="search-input" formControlName="search" placeholder="Nome, quarto ou curso..." /></app-filter-field>
        <app-filter-field label="Bloco"><select class="select" formControlName="block"><option>Todos</option><option *ngFor="let block of blocks" [value]="block.id">{{ block.label }}</option></select></app-filter-field>
        <button filter-actions type="button" class="btn btn-outline btn-sm filter-clear" (click)="filters.setValue({ search: '', block: 'Todos' })"><app-icon name="refresh" /> Limpar filtros</button>
      </app-filter-panel>
    </form>

    <div class="phone-section-title">Top quartos — {{ period }}</div>
    <div *ngFor="let resident of ranked; let index = index" class="rank-row" [class.current]="resident.id === me.id">
      <div class="rank-position" [class.gold]="index === 0" [class.silver]="index === 1" [class.bronze]="index === 2">{{ index + 1 }}</div>
      <div class="rank-info">
        <div class="font-semibold">{{ resident.room }} <app-badge *ngIf="resident.id === me.id" kind="success">Você</app-badge></div>
        <div class="text-subtle date-text">{{ resident.id === me.id ? resident.name : '—' }}</div>
      </div>
      <div class="rank-score">{{ resident.score }}</div>
    </div>
  `,
})
export class ResidentRankingComponent extends ResidentBase {
  period = 'Semanal';
  readonly periods = ['Semanal', 'Mensal', 'Semestral'];
  readonly filters = this.fb.nonNullable.group({ search: '', block: 'Todos' });

  get residents(): Resident[] {
    return this.data.snapshot.residents;
  }

  get blocks() {
    return this.data.snapshot.blocks;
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
}

@Component({
  selector: 'app-resident-profile',
  standalone: true,
  imports: RESIDENT_IMPORTS,
  template: `
    <div class="phone-card text-center">
      <app-avatar [initials]="me.photo" [size]="80" />
      <div class="font-bold mt-3 profile-name">{{ me.name }}</div>
      <div class="text-muted">{{ me.course }} · {{ me.year }}</div>
      <div class="mt-2"><app-badge kind="warning">Menor de idade</app-badge></div>
    </div>

    <div class="phone-section-title">Informações pessoais</div>
    <div class="phone-card">
      <div class="mb-3"><div class="text-subtle date-text">QUARTO</div><div class="font-semibold">{{ me.room }}</div></div>
      <div class="mb-3"><div class="text-subtle date-text">E-MAIL</div><div>{{ me.email }}</div></div>
      <div class="mb-3"><div class="text-subtle date-text">TELEFONE</div><div>{{ me.phone }}</div></div>
      <div class="mb-3"><div class="text-subtle date-text">RESPONSÁVEL</div><div>{{ me.responsible }}</div></div>
      <div><div class="text-subtle date-text">RESIDENTE DESDE</div><div>{{ me.since | dateOnly }}</div></div>
    </div>

    <div class="phone-section-title">Configurações</div>
    <div class="phone-card settings-list">
      <button type="button"><span>Notificações por e-mail</span><app-icon name="chevronRight" /></button>
      <button type="button"><span>Ajuda e FAQ</span><app-icon name="chevronRight" /></button>
      <button type="button" class="logout-row" (click)="logout()"><span>Sair</span><app-icon name="logout" /></button>
    </div>
  `,
})
export class ResidentProfileComponent extends ResidentBase {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  logout(): void {
    this.auth.logout();
    void this.router.navigate(['/login']);
  }
}
