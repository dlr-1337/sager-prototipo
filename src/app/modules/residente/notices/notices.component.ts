import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { forkJoin, finalize } from 'rxjs';
import type { Notice, WarningNotice } from '../../../core/models';
import { NoticesService } from '../../../core/services/api/notices.service';
import { WarningsService } from '../../../core/services/api/warnings.service';
import { ToastService } from '../../../core/services/toast.service';
import { EmptyStateComponent, ErrorStateComponent, LoadingStateComponent } from '../../../components/state';
import { BadgeComponent, FilterFieldComponent, FilterPanelComponent, IconComponent } from '../../../components/ui/ui-components';
import { DateOnlyPipe } from '../../../shared/utils/date-only.pipe';
import { textMatch, uniqueValues } from '../../../shared/utils/text';

@Component({
  selector: 'app-resident-notices',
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
  templateUrl: './notices.component.html',
  styleUrl: './notices.component.css',
})
export class ResidentNoticesComponent implements OnInit {
  private readonly noticesService = inject(NoticesService);
  private readonly warningsService = inject(WarningsService);
  private readonly toast = inject(ToastService);
  private readonly fb = inject(FormBuilder);

  loading = false;
  error = '';
  tab: 'avisos' | 'advertencias' = 'avisos';
  notices: Notice[] = [];
  warnings: WarningNotice[] = [];

  readonly filters = this.fb.nonNullable.group({
    search: '',
    category: 'Todas',
    level: 'Todas',
    read: 'Todas',
  });

  ngOnInit(): void {
    this.loadPage();
  }

  get categories(): string[] {
    return uniqueValues(this.notices, 'category');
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
    return this.warnings.filter(
      (warning) =>
        (textMatch(warning.reason, filters.search) || textMatch(warning.description, filters.search)) &&
        (filters.level === 'Todas' || warning.level === filters.level) &&
        (filters.read === 'Todas' || (filters.read === 'Lidas' ? warning.read : !warning.read)),
    );
  }

  get resultText(): string {
    return this.tab === 'avisos'
      ? `${this.filteredNotices.length} de ${this.notices.length} avisos`
      : `${this.filteredWarnings.length} de ${this.warnings.length} advertencias`;
  }

  loadPage(): void {
    this.loading = true;
    this.error = '';

    forkJoin({
      notices: this.noticesService.list(),
      warnings: this.warningsService.listMine(),
    })
      .pipe(finalize(() => (this.loading = false)))
      .subscribe({
        next: ({ notices, warnings }) => {
          this.notices = notices;
          this.warnings = warnings;
        },
        error: () => {
          this.error = 'Nao foi possivel carregar avisos e advertencias.';
          this.notices = [];
          this.warnings = [];
        },
      });
  }

  resetFilters(): void {
    this.filters.setValue({ search: '', category: 'Todas', level: 'Todas', read: 'Todas' });
  }

  levelKind(level: string): 'default' | 'warning' | 'danger' {
    return level === 'Grave' ? 'danger' : level === 'Media' || level.includes('dia') ? 'warning' : 'default';
  }

  markRead(warning: WarningNotice): void {
    if (warning.read) return;

    this.warningsService.markRead(warning.id).subscribe({
      next: (updated) => {
        this.warnings = this.warnings.map((item) => (item.id === updated.id ? updated : item));
        this.toast.show('Advertencia marcada como lida');
      },
      error: () => this.toast.show('Nao foi possivel marcar como lida'),
    });
  }
}
