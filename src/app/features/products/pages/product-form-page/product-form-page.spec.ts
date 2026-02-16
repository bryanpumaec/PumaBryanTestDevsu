import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ProductFormPage } from './product-form-page';
import { ReactiveFormsModule } from '@angular/forms';
import { ProductService } from '../../services/product-service';
import { FormProductService } from '../../services/form-product-service';
import { NotificationService } from '../../../../core/services/notification-service';
import { Router, ActivatedRoute } from '@angular/router';
import { of, throwError } from 'rxjs';
import { CommonModule } from '@angular/common';
import { AbstractControl } from '@angular/forms';

const mockProduct = {
  id: 'id1',
  name: 'Producto 1',
  description: 'Descripcion del producto 1',
  logo: 'https://test.com/logo.png',
  date_release: '2026-01-01',
  date_revision: '2027-01-01'
};

class MockProductService {
  getProductById = jest.fn().mockReturnValue(
    of({
      id: 'id1',
      name: 'Producto 1',
      description: 'Descripcion del producto 1',
      logo: 'https://test.com/logo.png',
      date_release: '2026-01-01',
      date_revision: '2027-01-01'
    })
  );
  addProduct = jest.fn().mockReturnValue(of({}));
  updateProduct = jest.fn().mockReturnValue(of({}));
}

class MockFormProductService {
  formRules = {
    idMin: 1, idMax: 10, idPattern: '.*',
    nameMin: 1, nameMax: 50, namePattern: '.*',
    descriptionMin: 1, descriptionMax: 200, descriptionPattern: '.*'
  };

  idExistsValidator() {
    return (_: AbstractControl) => of(null);
  }

  urlValidator() {
    return (_: AbstractControl) => null;
  }

  dateMinValidator() {
    return (_: AbstractControl) => null;
  }

  dateRevisionValidator(_f: string) {
    return (_: AbstractControl) => null;
  }

  addOneYear(date: any) { return date; }
  refactorInput(input: any) { return input; }
  getErrorMessage() { return 'error'; }
}


class MockNotificationService {
  notify = jest.fn().mockResolvedValue(undefined);
}

class MockRouter {
  navigate = jest.fn().mockResolvedValue(true);
}

class MockActivatedRoute {
  paramMap = of({ get: (_: string) => null });
}

describe('ProductFormPage', () => {
  let component: ProductFormPage;
  let fixture: ComponentFixture<ProductFormPage>;
  let productService: MockProductService;
  let notificationService: MockNotificationService;
  let router: MockRouter;
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProductFormPage, CommonModule, ReactiveFormsModule],
      providers: [
        { provide: ProductService, useClass: MockProductService },
        { provide: FormProductService, useClass: MockFormProductService },
        { provide: NotificationService, useClass: MockNotificationService },
        { provide: Router, useClass: MockRouter },
        { provide: ActivatedRoute, useClass: MockActivatedRoute }
      ]
    }).compileComponents();
    fixture = TestBed.createComponent(ProductFormPage);
    component = fixture.componentInstance;
    productService = TestBed.inject(ProductService) as any;
    notificationService = TestBed.inject(NotificationService) as any;
    router = TestBed.inject(Router) as any;
    fixture.detectChanges();
  });

  it('should create component and form', () => {
    expect(component).toBeTruthy();
    expect(component.productForm).toBeTruthy();
  });

  it('detectMode sets edit mode and loads product', () => {
    const route = TestBed.inject(ActivatedRoute) as any;
    route.paramMap = of({ get: () => 'id1' });
    const loadSpy = jest.spyOn(component, 'loadProductData');
    component.detectMode();
    expect(component.isEditMode()).toBe(true);
    expect(loadSpy).toHaveBeenCalledWith('id1');
  });

  it('loadProductData success disables id control', async () => {
    component.loadProductData('id1');
    const idControl = component.productForm.get('id');
    expect(idControl?.disabled).toBe(true);
  });

  it('loadProductData error calls notificationService.error', async () => {
    productService.getProductById.mockReturnValueOnce(
      throwError(() => new Error('fail'))
    );
    component.loadProductData('id1');
    expect(notificationService.notify).toHaveBeenCalledWith(
      'error',
      'Error',
      'No se pudo cargar el producto'
    );
  });

  it('onSubmit adds product when in creation mode', async () => {
    component.productForm.setValue(mockProduct);
    component.isEditMode.set(false);
    component.onSubmit();
    await Promise.resolve();
    expect(productService.addProduct).toHaveBeenCalled();
    expect(notificationService.notify).toHaveBeenCalled();
    expect(router.navigate).toHaveBeenCalled();
  });


  it('onSubmit updates product when in edit mode', async () => {
    component.productForm.setValue(mockProduct);
    component.isEditMode.set(true);
    component.onSubmit();
    await Promise.resolve();
    expect(productService.updateProduct).toHaveBeenCalled();
    expect(notificationService.notify).toHaveBeenCalled();
    expect(router.navigate).toHaveBeenCalled();
  });


  it('helper methods should behave correctly', () => {
    const nameControl = component.productForm.get('name');
    nameControl?.setErrors({ required: true });
    nameControl?.markAsTouched();
    nameControl?.markAsDirty();
    expect(component.isFieldInvalid('name')).toBe(true);
    nameControl?.markAsPending();
    expect(component.isValidating('name')).toBe(true);
    expect(component.getFieldError('name')).toBe('error');
  });
});
