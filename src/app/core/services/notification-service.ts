import { Injectable, ApplicationRef, ComponentRef, createComponent, EnvironmentInjector } from '@angular/core';
import { NotificationComponent } from '../../shared/components/notifications/notification-component/notification-component';
import { ConfirmModalComponent } from '../../shared/components/notifications/confirm-component/confirm-component';

export type NotificationType = 'success' | 'error' | 'warning' | 'info' | 'loading';

export interface NotificationConfig {
  type: NotificationType;
  title: string;
  message?: string;
  duration?: number;
  showCloseButton?: boolean;
  icon?: string;
  onClose?: () => void;
}

export interface ConfirmationConfig {
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  type?: 'danger' | 'warning' | 'info';
  icon?: string;
}

@Injectable({
  providedIn: 'root'
})
export class NotificationService {
  private notificationRef: ComponentRef<NotificationComponent> | null = null;
  private confirmationRef: ComponentRef<ConfirmModalComponent> | null = null;
  private containerElement: HTMLElement | null = null;


  constructor(
    private appRef: ApplicationRef,
    private injector: EnvironmentInjector
  ) { }

  show(config: NotificationConfig): Promise<void> {
    this.closeNotification();

    return new Promise((resolve) => {
      this.notificationRef = createComponent(NotificationComponent, {
        environmentInjector: this.injector
      });

      this.notificationRef.instance.config = config;

      this.notificationRef.instance.closed.subscribe(() => {
        this.handleNotificationClose(config.onClose);
        resolve();
      });

      this.attachNotificationToDom();

      if (config.duration && config.duration > 0) {
        setTimeout(() => {
          this.closeNotification();
          resolve();
        }, config.duration);
      }
    });
  }



  notify(
    type: NotificationType,
    title: string,
    message?: string,
    duration?: number
  ): Promise<void> {
    const configMap: Record<NotificationType, Partial<NotificationConfig>> = {
      success: { icon: 'check_circle', showCloseButton: true, duration: 3000 },
      error: { icon: 'error', showCloseButton: true, duration: 4000 },
      warning: { icon: 'warning', showCloseButton: true, duration: 4000 },
      info: { icon: 'info', showCloseButton: true, duration: 3000 },
      loading: { icon: 'hourglass_empty', showCloseButton: false, duration: 0 }
    };

    return this.show({
      type,
      title,
      message,
      ...configMap[type],
      duration: duration ?? configMap[type].duration
    });
  }



  async confirm(config: ConfirmationConfig): Promise<boolean> {
    this.closeConfirmation();

    this.confirmationRef = createComponent(ConfirmModalComponent, {
      environmentInjector: this.injector
    });

    this.confirmationRef.instance.config = this.buildConfirmationConfig(config);

    const result = await this.handleConfirmationResult();

    await this.waitForAnimationEnd();

    return result;
  }


  closeAll(): void {
    this.closeNotification();
    this.closeConfirmation();
  }


  private attachNotificationToDom(): void {
    if (!this.notificationRef) return;

    this.appRef.attachView(this.notificationRef.hostView);
    const domElem = (this.notificationRef.hostView as any).rootNodes[0] as HTMLElement;

    this.ensureContainerExists();
    this.containerElement!.appendChild(domElem);
  }

  private ensureContainerExists(): void {
    if (!this.containerElement) {
      this.containerElement = document.createElement('div');
      this.containerElement.className = 'notification-container';
      document.body.appendChild(this.containerElement);
    }
  }

  private handleNotificationClose(callback?: () => void): void {
    this.closeNotification();
    if (callback) {
      callback();
    }
  }

  private closeNotification(): void {
    if (this.notificationRef) {
      this.appRef.detachView(this.notificationRef.hostView);
      this.notificationRef.destroy();
      this.notificationRef = null;
    }
  }


  private buildConfirmationConfig(config: ConfirmationConfig): ConfirmationConfig {
    return {
      confirmText: 'Confirmar',
      cancelText: 'Cancelar',
      type: 'danger',
      icon: 'warning',
      ...config
    };
  }

  private handleConfirmationResult(): Promise<boolean> {
    return new Promise((resolve) => {
      if (!this.confirmationRef) {
        resolve(false);
        return;
      }

      this.confirmationRef.instance.confirmed.subscribe(() => {
        this.closeConfirmation();
        resolve(true);
      });

      this.confirmationRef.instance.cancelled.subscribe(() => {
        this.closeConfirmation();
        resolve(false);
      });

      this.appRef.attachView(this.confirmationRef.hostView);
      const domElem = (this.confirmationRef.hostView as any).rootNodes[0] as HTMLElement;
      document.body.appendChild(domElem);
    });
  }


  private waitForAnimationEnd(): Promise<void> {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve();
      }, 350);
    });
  }

  private closeConfirmation(): void {
    if (this.confirmationRef) {
      this.appRef.detachView(this.confirmationRef.hostView);
      this.confirmationRef.destroy();
      this.confirmationRef = null;
    }
  }
}