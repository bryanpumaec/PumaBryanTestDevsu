import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ProductsPage } from './products-page';
import { RouterTestingModule } from '@angular/router/testing';
import { Table } from '../../../../shared/components/table/table';
import { ProductService } from '../../services/product-service';
import { NotificationService } from '../../../../core/services/notification-service';
import { Product } from '../../models/product.model';
import { throwError } from 'rxjs';

const mockProduct: Product = {
  id: 'id1',
  name: 'Producto 1',
  description: 'Descripcion del producto 1',
  logo: 'https://test.com/logo.png',
  date_release: new Date('2026-01-01'),
  date_revision: new Date('2027-01-01')
};

class MockProductService {
  getProducts() {
    return { subscribe: ({ next }: any) => next({ data: [] }) };
  }
  deleteProduct(id: string) {
    return { subscribe: ({ next }: any) => next() };
  }
}

class MockNotificationService {
  confirm = jest.fn().mockResolvedValue(true);
  notify = jest.fn();
  success = jest.fn();
  error = jest.fn();
  loading = jest.fn();
}

describe('ProductsPage', () => {
  let component: ProductsPage;
  let fixture: ComponentFixture<ProductsPage>;
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        ProductsPage,
        RouterTestingModule,
        Table
      ],
      providers: [
        { provide: ProductService, useClass: MockProductService },
        { provide: NotificationService, useClass: MockNotificationService }
      ]
    }).compileComponents();
    fixture = TestBed.createComponent(ProductsPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should load products on init', () => {
    expect(component.products()).toEqual([]);
    expect(component.loadingData()).toBe(false);
  });

  it('should call loadProducts when deleteProduct confirmed', async () => {
    component.loadProducts = () => {
      (component.loadProducts as any).called = true;
    };
    (component.loadProducts as any).called = false;
    await component.deleteProduct(mockProduct);
    expect((component.loadProducts as any).called).toBe(true);
  });

  it('should navigate to add product', () => {
    const navigateSpy = (component as any).router.navigate = (args: any) => {
      (navigateSpy as any).calledWith = args;
    };
    (navigateSpy as any).calledWith = null;
    component.redirectToAddProduct();
    expect((navigateSpy as any).calledWith).toEqual(['/products/new']);
  });

  it('should handle error when loading products', () => {
    const service = TestBed.inject(ProductService);
    jest.spyOn(service, 'getProducts').mockReturnValue(
      throwError(() => ({
        error: {
          message: 'Backend error'
        }
      }))
    );
    component.loadProducts();
    expect(component.loadingData()).toBe(false);
  });

  it('should call editProduct when action is edit', () => {
    const spy = jest.spyOn(component, 'editProduct');
    component.handleAction({ action: 'edit', row: mockProduct });
    expect(spy).toHaveBeenCalledWith(mockProduct);
  });

  it('should call deleteProduct when action is delete', () => {
    const spy = jest.spyOn(component, 'deleteProduct');
    component.handleAction({ action: 'delete', row: mockProduct });
    expect(spy).toHaveBeenCalledWith(mockProduct);
  });

  it('should show error notification if delete fails', async () => {
    const notification = TestBed.inject(NotificationService);
    notification.confirm = jest.fn().mockResolvedValue(true);
    const service = TestBed.inject(ProductService);
    jest.spyOn(service, 'deleteProduct').mockReturnValue({
      subscribe: ({ error }: any) =>
        error({ error: { message: 'Fail' } })
    } as any);
    const notifySpy = jest.spyOn(notification, 'notify');
    await component.deleteProduct(mockProduct);
    expect(notifySpy).toHaveBeenCalledWith(
      'error',
      'Error al eliminar',
      'Fail'
    );
  });
  it('should stop execution when confirmation is false', async () => {
    const notification = TestBed.inject(NotificationService);
    notification.confirm = jest.fn().mockResolvedValue(false);
    const service = TestBed.inject(ProductService);
    const deleteSpy = jest.spyOn(service, 'deleteProduct');
    const notifySpy = jest.spyOn(notification, 'notify');
    await component.deleteProduct(mockProduct);
    expect(deleteSpy).not.toHaveBeenCalled();
    expect(notifySpy).not.toHaveBeenCalled();
  });
  it('should show fallback message when delete error has no message', async () => {
    const notification = TestBed.inject(NotificationService);
    notification.confirm = jest.fn().mockResolvedValue(true);
    const service = TestBed.inject(ProductService);
    jest.spyOn(service, 'deleteProduct').mockReturnValue({
      subscribe: ({ error }: any) =>
        error({ error: {} })
    } as any);
    const notifySpy = jest.spyOn(notification, 'notify');
    await component.deleteProduct(mockProduct);
    expect(notifySpy).toHaveBeenCalledWith(
      'error',
      'Error al eliminar',
      'No se pudo eliminar el producto'
    );
  });
});
