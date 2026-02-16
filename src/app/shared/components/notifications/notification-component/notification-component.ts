import { Component, input, output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NotificationConfig } from '../../../../core/services/notification-service';

@Component({
  selector: 'app-notification',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './notification-component.html',
  styleUrl: './notification-component.scss'
})
export class NotificationComponent {
  config!: NotificationConfig;
  closed = output<void>();
  isVisible = signal(false);

  ngOnInit() {
    setTimeout(() => this.isVisible.set(true), 10);
  }

  close() {
    this.isVisible.set(false);
    setTimeout(() => {
      this.closed.emit();
    }, 300); 
  }

  getIcon(): string {
    if (this.config.icon) {
      return this.config.icon;
    }

    const iconMap: Record<string, string> = {
      success: 'check_circle',
      error: 'error',
      warning: 'warning',
      info: 'info',
      loading: 'hourglass_empty'
    };

    return iconMap[this.config.type] || 'notifications';
  }
}