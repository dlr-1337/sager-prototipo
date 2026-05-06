import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-empty-state',
  standalone: true,
  template: `
    <div class="state-box">
      <div class="state-title">{{ title }}</div>
      <div class="state-text">{{ message }}</div>
    </div>
  `,
})
export class EmptyStateComponent {
  @Input() title = 'Nada cadastrado ainda';
  @Input() message = 'Quando o backend retornar dados, eles aparecerão aqui.';
}

