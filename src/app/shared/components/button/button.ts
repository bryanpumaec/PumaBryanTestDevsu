import { CommonModule } from '@angular/common';
import { Component, EventEmitter, input, Input, output, Output, signal } from '@angular/core';

@Component({
  selector: 'app-button',
  imports: [CommonModule],
  standalone: true,
  templateUrl: './button.html',
  styleUrl: './button.scss',
})
export class Button {
  @Input() text: string = 'Botón';
  @Input() icon: string = '';
  @Input() color: 'primary' | 'success' | 'danger' | 'warning' | 'info' | 'secondary' = 'info';
  loading = input<boolean>(false);
  disabled = input<boolean>(false);
  clicked = output<void>();

  handleClick() {
    if (!this.loading() && !this.disabled()) {
      this.clicked.emit();
    }
  }
}
