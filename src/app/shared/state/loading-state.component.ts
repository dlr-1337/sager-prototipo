import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-loading-state',
  standalone: true,
  template: `
    <div class="state-box">
      <div class="state-title">{{ title }}</div>
      <div class="state-text">{{ message }}</div>
    </div>
  `,
})
export class LoadingStateComponent {
  @Input() title = 'Carregando';
  @Input() message = 'Buscando informações no servidor...';
}

