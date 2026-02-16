import { Component, output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';

export interface ConfirmationConfig {
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  type?: 'danger' | 'warning' | 'info';
  icon?: string;
}

@Component({
  selector: 'app-confirm-modal',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './confirm-component.html',
  styleUrl: './confirm-component.scss'
})
export class ConfirmModalComponent {
  config!: ConfirmationConfig;
  confirmed = output<void>();
  cancelled = output<void>();
  isVisible = signal(false);

  ngOnInit() {
    setTimeout(() => this.isVisible.set(true), 10);
  }

  confirm() {
    this.isVisible.set(false);
    setTimeout(() => {
      this.confirmed.emit();
    }, 300);
  }

  cancel() {
    this.isVisible.set(false);
    setTimeout(() => {
      this.cancelled.emit();
    }, 300);
  }
}