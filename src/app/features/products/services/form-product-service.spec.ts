import { TestBed } from '@angular/core/testing';
import { FormProductService } from './form-product-service';
import { ProductService } from './product-service';
import { lastValueFrom, of, throwError } from 'rxjs';
import { AbstractControl } from '@angular/forms';

class MockProductService {
  verifyProduct(id: string) {
    if (id === 'exists') return of({ data: true });
    if (id === 'error') return throwError(() => new Error('Service error'));
    return of({ data: false });
  }
}

describe('FormProductService', () => {
  let service: FormProductService;
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        FormProductService,
        { provide: ProductService, useClass: MockProductService }
      ]
    });
    service = TestBed.inject(FormProductService);
  });
  it('should be created', () => {
    expect(service).toBeTruthy();
  });
  it('idExistsValidator returns null for empty control', async () => {
    const validator = service.idExistsValidator();
    const control = { value: '' } as AbstractControl;
    const result = await lastValueFrom(
      validator(control) as any
    );
    expect(result).toBeNull();
  });

  it('dateMinValidator returns null for empty control', () => {
    const validator = service.dateMinValidator();
    expect(validator({ value: null } as AbstractControl)).toBeNull();
  });

  it('dateMinValidator returns null if date >= today', () => {
    const today = service.getTodayDate();
    const validator = service.dateMinValidator();
    expect(validator({ value: today } as AbstractControl)).toBeNull();
  });

  it('dateMinValidator returns error if date < today', () => {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const val = yesterday.toISOString().split('T')[0];
    const validator = service.dateMinValidator();
    expect(validator({ value: val } as AbstractControl)).toEqual({ dateMin: true });
  });

  it('dateRevisionValidator returns null for empty control', () => {
    const validator = service.dateRevisionValidator();
    expect(validator({ value: null, parent: null } as any)).toBeNull();
  });

  it('dateRevisionValidator returns null if release date control missing', () => {
    const validator = service.dateRevisionValidator();
    const control = { value: '2024-01-01', parent: { get: () => null } } as any;
    expect(validator(control)).toBeNull();
  });

  it('dateRevisionValidator returns null if revision date correct', () => {
    const release = '2023-01-01';
    const revision = service.addOneYear(release);
    const control = { value: revision, parent: { get: () => ({ value: release }) } } as any;
    const validator = service.dateRevisionValidator();
    expect(validator(control)).toBeNull();
  });

  it('dateRevisionValidator returns error if revision date incorrect', () => {
    const release = '2023-01-01';
    const control = { value: '2024-12-31', parent: { get: () => ({ value: release }) } } as any;
    const validator = service.dateRevisionValidator();
    expect(validator(control)).toEqual({ dateRevisionInvalid: true });
  });

  it('urlValidator returns null for valid URL with valid image', () => {
    const control = { value: 'https://example.com/image.jpg' } as AbstractControl;
    const validator = service.urlValidator();
    expect(validator(control)).toBeNull();
  });

  it('urlValidator returns urlTooLong for too long URL', () => {
    const longUrl = 'https://example.com/' + 'a'.repeat(2050) + '.jpg';
    const control = { value: longUrl } as AbstractControl;
    const validator = service.urlValidator();
    expect(validator(control)).toEqual({ urlTooLong: true });
  });

  it('urlValidator returns pattern error if no http/https', () => {
    const control = { value: 'ftp://example.com/image.jpg' } as AbstractControl;
    const validator = service.urlValidator();
    expect(validator(control)).toEqual({ pattern: true });
  });

  it('urlValidator returns urlInvalid for invalid hostname', () => {
    const control = { value: 'https://localhost/image.jpg' } as AbstractControl;
    const validator = service.urlValidator();
    expect(validator(control)).toEqual({ urlInvalid: true });
  });

  it('urlValidator returns invalidImageExtension for invalid extension', () => {
    const control = { value: 'https://example.com/file.txt' } as AbstractControl;
    const validator = service.urlValidator();
    expect(validator(control)).toEqual({ invalidImageExtension: true });
  });

  it('addOneYear adds one year correctly', () => {
    expect(service.addOneYear('2023-02-01')).toBe('2024-02-01');
  });

  it('getTodayDate returns today in YYYY-MM-DD format', () => {
    const today = new Date().toISOString().split('T')[0];
    expect(service.getTodayDate()).toBe(today);
  });

  it('validateIdFormat returns true for valid id', () => {
    expect(service.validateIdFormat('abc-123')).toBe(true);
  });

  it('validateIdFormat returns false for invalid id', () => {
    expect(service.validateIdFormat('abc@123')).toBe(false);
  });

  it('refactorInput trims and normalizes spaces', () => {
    expect(service.refactorInput('  prueba   texto  ')).toBe('prueba texto');
  });

  it('getErrorMessage returns correct message for known error', () => {
    const msg = service.getErrorMessage('id', { required: true });
    expect(msg).toBe('El ID es requerido');
  });

  it('getErrorMessage returns default message for unknown field', () => {
    const msg = service.getErrorMessage('unknown', { required: true });
    expect(msg).toBe('Campo inválido');
  });

});
