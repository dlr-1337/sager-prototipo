import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { finalize } from 'rxjs';
import type { Block } from '../../../core/models';
import { BlocksService } from '../../../core/services/api/blocks.service';
import { ToastService } from '../../../core/services/toast.service';
import { EmptyStateComponent, ErrorStateComponent, LoadingStateComponent } from '../../../components/state';
import { FilterFieldComponent, FilterPanelComponent, IconComponent } from '../../../components/ui/ui-components';

interface ReportOption {
  id: 'presenca' | 'limpeza' | 'saidas';
  title: string;
  desc: string;
  icon: string;
}

@Component({
  selector: 'app-gestor-reports',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    IconComponent,
    FilterPanelComponent,
    FilterFieldComponent,
    LoadingStateComponent,
    ErrorStateComponent,
    EmptyStateComponent,
  ],
  templateUrl: './reports.component.html',
  styleUrl: './reports.component.css',
})
export class GestorReportsComponent implements OnInit {
  private readonly blocksService = inject(BlocksService);
  private readonly toast = inject(ToastService);
  private readonly fb = inject(FormBuilder);

  loading = false;
  error = '';
  blocks: Block[] = [];

  readonly reports: ReportOption[] = [
    { id: 'presenca', title: 'Relatorio de presenca', desc: 'Chamadas noturnas e ausencias por periodo', icon: 'moon' },
    { id: 'limpeza', title: 'Relatorio de limpeza', desc: 'Avaliacoes de organizacao e historico por quarto', icon: 'sparkles' },
    { id: 'saidas', title: 'Relatorio de saidas', desc: 'Solicitacoes, aprovacoes e rejeicoes', icon: 'door' },
  ];

  readonly reportForm = this.fb.nonNullable.group({
    type: 'presenca' as ReportOption['id'],
    startDate: '',
    endDate: '',
    format: 'PDF',
    block: 'Todos',
    groupBy: 'Residente',
  });

  ngOnInit(): void {
    this.loadBlocks();
  }

  get activeReport(): ReportOption {
    return this.reports.find((report) => report.id === this.reportForm.controls.type.value) ?? this.reports[0];
  }

  loadBlocks(): void {
    this.loading = true;
    this.error = '';

    this.blocksService
      .list()
      .pipe(finalize(() => (this.loading = false)))
      .subscribe({
        next: (blocks) => (this.blocks = blocks),
        error: () => {
          this.error = 'Nao foi possivel carregar filtros de blocos.';
          this.blocks = [];
        },
      });
  }

  chooseReport(report: ReportOption): void {
    this.reportForm.controls.type.setValue(report.id);
  }

  resetReport(): void {
    this.reportForm.setValue({
      type: this.reportForm.controls.type.value,
      startDate: '',
      endDate: '',
      format: 'PDF',
      block: 'Todos',
      groupBy: 'Residente',
    });
  }

  generateReport(): void {
    this.toast.show('Endpoint de relatorios pronto para conexao com o backend');
  }
}
