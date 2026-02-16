import { Injectable } from '@angular/core';
import { AbstractControl, AsyncValidatorFn, ValidationErrors, ValidatorFn } from '@angular/forms';
import { Observable, of } from 'rxjs';
import { map, catchError, debounceTime, switchMap } from 'rxjs/operators';
import { ProductService } from './product-service';

@Injectable({
  providedIn: 'root'
})
export class FormProductService {

  formRules = {
    idMin: 3,
    idMax: 10,
    idPattern: '^[a-zA-Z0-9-_]+$',
    nameMin: 5,
    nameMax: 100,
    namePattern: '^[a-zA-Z0-9áéíóúÁÉÍÓÚñÑ\\s,._]+$',
    descriptionMin: 10,
    descriptionMax: 200,
    descriptionPattern: '^[a-zA-Z0-9áéíóúÁÉÍÓÚñÑ\\s,._\\n]+$',
    urlMaxLength: 2048,
    validImageExtensions: [
      '.jpg', '.jpeg', '.png', '.gif', '.webp', '.svg', 
      '.bmp', '.ico', '.tiff', '.tif', '.avif'
    ],
    validTLDs: [
      'com', 'org', 'net', 'edu', 'gov', 'mil', 'int',
      'co', 'io', 'ai', 'dev', 'app', 'tech', 'online',
      'us', 'uk', 'ca', 'au', 'de', 'fr', 'jp', 'cn', 'br', 'in',
      'es', 'mx', 'ar', 'cl', 'pe', 'co', 've', 'ec',
      'info', 'biz', 'name', 'pro', 'museum', 'travel'
    ]
  };

  errorMessages: any;

  constructor(private productService: ProductService) {
    this.errorMessages = {
      id: {
        required: 'El ID es requerido',
        minlength: `El ID debe tener mínimo ${this.formRules.idMin} caracteres`,
        maxlength: `El ID debe tener máximo ${this.formRules.idMax} caracteres`,
        pattern: 'El ID solo puede contener letras, números, guiones y guiones bajos',
        idExists: 'Este ID ya está registrado'
      },
      name: {
        required: 'El nombre es requerido',
        minlength: `El nombre debe tener mínimo ${this.formRules.nameMin} caracteres`,
        maxlength: `El nombre debe tener máximo ${this.formRules.nameMax} caracteres`,
        pattern: 'El nombre solo puede contener letras, números y signos de puntuación básicos'
      },
      description: {
        required: 'La descripción es requerida',
        minlength: `La descripción debe tener mínimo ${this.formRules.descriptionMin} caracteres`,
        maxlength: `La descripción debe tener máximo ${this.formRules.descriptionMax} caracteres`,
        pattern: 'La descripción contiene caracteres no permitidos'
      },
      logo: {
        required: 'La URL del logo es requerida',
        pattern: 'La URL debe comenzar con http:// o https://',
        urlInvalid: 'La URL debe tener un formato válido con dominio y extensión',
        urlTooLong: `La URL es demasiado larga (máximo ${this.formRules.urlMaxLength} caracteres)`,
        invalidImageExtension: 'La URL debe terminar con una extensión de imagen válida (.jpg, .jpeg, .png, .gif, .webp, .svg)'
      },
      date_release: {
        required: 'La fecha de liberación es requerida',
        dateMin: 'La fecha debe ser igual o mayor a la fecha actual'
      },
      date_revision: {
        required: 'La fecha de revisión es requerida',
        dateRevisionInvalid: 'La fecha de revisión debe ser exactamente un año posterior a la fecha de liberación'
      }
    };
  }

  idExistsValidator(): AsyncValidatorFn {
    return (control: AbstractControl): Observable<ValidationErrors | null> => {
      if (!control.value) {
        return of(null);
      }
      return of(control.value).pipe(
        debounceTime(500),
        switchMap(id =>
          this.productService.verifyProduct(id).pipe(
            map((exists: any) => {
              const idExists = exists === true || exists?.data === true;
              return idExists ? { idExists: true } : null;
            }),
            catchError(() => of(null))
          )
        )
      );
    };
  }

  dateMinValidator(): ValidatorFn {
    return (control: AbstractControl): { [key: string]: any } | null => {
      if (!control.value) return null;
      const today = this.getTodayDate();
      return control.value >= today ? null : { dateMin: true };
    };
  }

  dateRevisionValidator(releaseDateControlName: string = 'date_release'): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      if (!control.value) return null;
      const formGroup = control.parent;
      if (!formGroup) return null;
      const releaseDateControl = formGroup.get(releaseDateControlName);
      if (!releaseDateControl || !releaseDateControl.value) return null;
      const expectedRevisionDate = this.addOneYear(releaseDateControl.value);
      return control.value === expectedRevisionDate
        ? null
        : { dateRevisionInvalid: true };
    };
  }

  urlValidator(): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      if (!control.value) return null;

      const value = control.value.trim();

      if (value.length > this.formRules.urlMaxLength) {
        return { urlTooLong: true };
      }

      if (!value.startsWith('http://') && !value.startsWith('https://')) {
        return { pattern: true };
      }

      try {
        const url = new URL(value);
        const hostname = url.hostname.toLowerCase();

        if (!hostname.includes('.')) {
          return { urlInvalid: true };
        }

        const parts = hostname.split('.');

        if (parts.length < 2) {
          return { urlInvalid: true };
        }

        for (const part of parts) {
          if (part.length === 0) {
            return { urlInvalid: true };
          }
          if (!/^[a-z0-9-]+$/.test(part)) {
            return { urlInvalid: true };
          }
          if (part.startsWith('-') || part.endsWith('-')) {
            return { urlInvalid: true };
          }
        }

        const tld = parts[parts.length - 1];

        if (tld.length < 2) {
          return { urlInvalid: true };
        }

        if (!/^[a-z]+$/.test(tld)) {
          return { urlInvalid: true };
        }

        if (hostname === 'localhost' ||
          /^127\./.test(hostname) ||
          /^192\.168\./.test(hostname) ||
          /^10\./.test(hostname) ||
          /^172\.(1[6-9]|2[0-9]|3[0-1])\./.test(hostname)) {
          return { urlInvalid: true };
        }
        const pathname = url.pathname.toLowerCase();
        const pathWithoutQuery = pathname.split('?')[0];
        const hasValidExtension = this.formRules.validImageExtensions.some(ext => 
          pathWithoutQuery.endsWith(ext)
        );
        if (!hasValidExtension) {
          return { invalidImageExtension: true };
        }
        return null;
      } catch {
        return { urlInvalid: true };
      }
    };
  }

  addOneYear(dateString: string): string {
    const date = new Date(dateString + 'T00:00:00');
    date.setFullYear(date.getFullYear() + 1);
    return date.toISOString().split('T')[0];
  }

  getTodayDate(): string {
    const today = new Date();
    return today.toISOString().split('T')[0];
  }

  getErrorMessage(fieldName: string, errors: any): string {
    if (!errors) return '';
    const fieldErrors = this.errorMessages[fieldName];
    if (!fieldErrors) return 'Campo inválido';
    for (const errorKey in errors) {
      if (fieldErrors[errorKey]) {
        return fieldErrors[errorKey];
      }
    }
    return 'Campo inválido';
  }

  validateIdFormat(id: string): boolean {
    const pattern = new RegExp(this.formRules.idPattern);
    return pattern.test(id);
  }

  refactorInput(value: string): string {
    return value.trim().replace(/\s+/g, ' ');
  }
}