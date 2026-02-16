import { Component, signal } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { FormProductService } from '../../services/form-product-service';
import { ProductService } from '../../services/product-service';
import { Product } from '../../models/product.model';
import { CommonModule } from '@angular/common';
import { NotificationService } from '../../../../core/services/notification-service';
import { ActivatedRoute, Router } from '@angular/router';

@Component({
  selector: 'app-product-form-page',
  imports: [CommonModule, ReactiveFormsModule],
  standalone: true,
  templateUrl: './product-form-page.html',
  styleUrl: './product-form-page.scss',
})
export class ProductFormPage {

  productForm!: FormGroup;
  loading = signal(false);
  isEditMode = signal(false);
  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private fb: FormBuilder,
    private formProductService: FormProductService,
    private productService: ProductService,
    private notificationService: NotificationService
  ) {
    this.createForm();
    this.detectMode();
  }
  detectMode(): void {
    this.route.paramMap.subscribe(params => {
      const id = params.get('id');
      this.isEditMode.set(!!id);
      if (id) {
        this.loadProductData(id);
      }
    });
  }

  createForm(): void {
    this.productForm = this.fb.group({
      id: [
        '',
        [
          Validators.required,
          Validators.minLength(this.formProductService.formRules.idMin),
          Validators.maxLength(this.formProductService.formRules.idMax),
          Validators.pattern(this.formProductService.formRules.idPattern)
        ],
        this.formProductService.idExistsValidator(),
      ],
      name: [
        '',
        [
          Validators.required,
          Validators.minLength(this.formProductService.formRules.nameMin),
          Validators.maxLength(this.formProductService.formRules.nameMax),
          Validators.pattern(this.formProductService.formRules.namePattern)
        ]
      ],
      description: [
        '',
        [
          Validators.required,
          Validators.minLength(this.formProductService.formRules.descriptionMin),
          Validators.maxLength(this.formProductService.formRules.descriptionMax),
          Validators.pattern(this.formProductService.formRules.descriptionPattern)
        ]
      ],
      logo: [
        '',
        [
          Validators.required,
          this.formProductService.urlValidator()
        ]
      ],
      date_release: [
        '',
        [
          Validators.required,
          this.formProductService.dateMinValidator()
        ]
      ],
      date_revision: [
        { value: '', disabled: true },
        [
          Validators.required,
          this.formProductService.dateRevisionValidator('date_release')
        ]
      ]
    });
    this.productForm.get('date_release')?.valueChanges.subscribe(releaseDate => {
      if (releaseDate) {
        const revisionDate = this.formProductService.addOneYear(releaseDate);
        const revisionControl = this.productForm.get('date_revision');
        revisionControl?.setValue(revisionDate, { emitEvent: false });
        revisionControl?.updateValueAndValidity({ emitEvent: false });
      }
    });
  }

  resetForm(): void {
    this.productForm.reset();
  }

  returnToList(): void {
    this.router.navigate(['/products/list']);
  }

  loadProductData(id: string): void {
    this.loading.set(true);
    this.productService.getProductById(id).subscribe({
      next: (product) => {
        this.productForm.patchValue(product);
        this.productForm.get('id')?.disable();
        this.productForm.get('id')?.clearAsyncValidators();
        this.productForm.get('id')?.updateValueAndValidity();
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.notificationService.notify(
          'error',
          'Error',
          'No se pudo cargar el producto'
        );

      }
    });
  }

  onSubmit(): void {
    if (this.productForm.invalid) {
      this.productForm.markAllAsTouched();
      return;
    }
    this.loading.set(true);
    const formValue = this.productForm.getRawValue();
    const product: Product = {
      id: this.formProductService.refactorInput(formValue.id),
      name: this.formProductService.refactorInput(formValue.name),
      description: this.formProductService.refactorInput(formValue.description),
      logo: formValue.logo.trim(),
      date_release: formValue.date_release,
      date_revision: formValue.date_revision
    };
    const request = this.isEditMode()
      ? this.productService.updateProduct(product)
      : this.productService.addProduct(product);

    request.subscribe({
      next: async () => {
        this.loading.set(false);
        const productName = product.name;

        if (this.isEditMode()) {
          await this.notificationService.notify(
            'success',
            'Producto actualizado',
            `El producto "${productName}" fue actualizado correctamente`
          );
          this.router.navigate(['/products']);
        } else {
          await this.notificationService.notify(
            'success',
            'Producto creado',
            `El producto "${productName}" fue creado correctamente`
          );
          this.router.navigate(['/products']);
          this.resetForm();
        }
      },
      error: (err) => {
        this.loading.set(false);
        this.notificationService.notify(
          'error',
          'Error al guardar',
          'Ocurrió un problema al guardar el producto. Intente nuevamente.'
        );
      }
    });
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.productForm.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }

  isValidating(fieldName: string): boolean {
    const field = this.productForm.get(fieldName);
    return !!(field && field.pending);
  }

  getFieldError(fieldName: string): string {
    const field = this.productForm.get(fieldName);
    if (!field || !field.errors) return '';
    return this.formProductService.getErrorMessage(fieldName, field.errors);
  }

}
