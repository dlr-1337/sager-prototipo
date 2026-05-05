import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'app-error-state',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="state-box state-box-error">
      <div class="state-title">{{ title }}</div>
      <div class="state-text">{{ message }}</div>
      <button *ngIf="showRetry" class="btn btn-outline btn-sm mt-3" type="button" (click)="retry.emit()">Tentar novamente</button>
    </div>
  `,
})
export class ErrorStateComponent {
  @Input() title = 'Não foi possível carregar';
  @Input() message = 'Verifique se o backend está disponível.';
  @Input() showRetry = true;
  @Output() retry = new EventEmitter<void>();
}
