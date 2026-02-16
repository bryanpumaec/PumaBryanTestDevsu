

jest.mock('@angular/core', () => {
  const actual = jest.requireActual('@angular/core');

  return {
    ...actual,
    createComponent: jest.fn()
  };
});


import { ApplicationRef, EnvironmentInjector, ComponentRef } from '@angular/core';
import { of, Subject } from 'rxjs';
import { NotificationService } from './notification-service';

describe('NotificationService', () => {
  let service: NotificationService;
  let appRef: jest.Mocked<ApplicationRef>;
  let injector: EnvironmentInjector;

  let mockComponentRef: Partial<ComponentRef<any>>;

  beforeEach(() => {
    appRef = {
      attachView: jest.fn(),
      detachView: jest.fn()
    } as any;

    injector = {} as EnvironmentInjector;

    service = new NotificationService(appRef, injector);
  });

  function mockNotificationComponent() {
    const closed$ = new Subject<void>();

    mockComponentRef = {
      instance: {
        config: {},
        closed: closed$
      },
      hostView: {
        rootNodes: [document.createElement('div')]
      } as any,
      destroy: jest.fn()
    };

    jest.spyOn(require('@angular/core'), 'createComponent')
      .mockReturnValue(mockComponentRef as ComponentRef<any>);

    return closed$;
  }

  function mockConfirmComponent() {
    const confirmed$ = new Subject<void>();
    const cancelled$ = new Subject<void>();

    mockComponentRef = {
      instance: {
        config: {},
        confirmed: confirmed$,
        cancelled: cancelled$
      },
      hostView: {
        rootNodes: [document.createElement('div')]
      } as any,
      destroy: jest.fn()
    };

    jest.spyOn(require('@angular/core'), 'createComponent')
      .mockReturnValue(mockComponentRef as ComponentRef<any>);

    return { confirmed$, cancelled$ };
  }

  it('should show notification and resolve when closed', async () => {
    const closed$ = mockNotificationComponent();

    const promise = service.show({
      type: 'success',
      title: 'Test'
    });

    expect(appRef.attachView).toHaveBeenCalled();

    closed$.next();

    await promise;

    expect(appRef.detachView).toHaveBeenCalled();
    expect(mockComponentRef.destroy).toHaveBeenCalled();
  });

  it('notify should call show with mapped config', async () => {
    const spy = jest.spyOn(service, 'show').mockResolvedValue();

    await service.notify('error', 'Error title', 'Message');

    expect(spy).toHaveBeenCalledWith(
      expect.objectContaining({
        type: 'error',
        title: 'Error title',
        message: 'Message',
        icon: 'error'
      })
    );
  });

  it('confirm should resolve true when confirmed', async () => {
    const { confirmed$ } = mockConfirmComponent();

    const promise = service.confirm({
      title: 'Confirm?',
      message: 'Are you sure?'
    });

    confirmed$.next();

    const result = await promise;

    expect(result).toBe(true);
  });

  it('confirm should resolve false when cancelled', async () => {
    const { cancelled$ } = mockConfirmComponent();

    const promise = service.confirm({
      title: 'Confirm?',
      message: 'Are you sure?'
    });

    cancelled$.next();

    const result = await promise;

    expect(result).toBe(false);
  });

  it('closeAll should close notification and confirmation', () => {
    mockNotificationComponent();
    service.show({ type: 'success', title: 'Test' });

    service.closeAll();

    expect(appRef.detachView).toHaveBeenCalled();
  });
});
