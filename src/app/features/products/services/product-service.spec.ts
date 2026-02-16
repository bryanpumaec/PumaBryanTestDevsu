import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { ProductService } from './product-service';
import { environment } from '../../../../environments/environment';
import { Product } from '../models/product.model';

describe('ProductService', () => {
  let service: ProductService;
  let httpMock: HttpTestingController;
  const baseUrl = environment.products;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [ProductService]
    });
    service = TestBed.inject(ProductService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should call GET products', () => {
    service.getProducts().subscribe();
    const req = httpMock.expectOne(baseUrl);
    expect(req.request.method).toBe('GET');
    req.flush([]);
  });

  it('should call GET product by id', () => {
    const id = '1';
    service.getProductById(id).subscribe();
    const req = httpMock.expectOne(`${baseUrl}/${id}`);
    expect(req.request.method).toBe('GET');
    req.flush({});
  });

  it('should call POST addProduct', () => {
    const mockProduct = { id: '1', name: 'Test' } as Product;
    service.addProduct(mockProduct).subscribe();
    const req = httpMock.expectOne(baseUrl);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(mockProduct);
    req.flush({});
  });

  it('should call GET verifyProduct', () => {
    const id = '1';
    service.verifyProduct(id).subscribe();
    const req = httpMock.expectOne(`${baseUrl}/verification/${id}`);
    expect(req.request.method).toBe('GET');

    req.flush({});
  });

  it('should call PUT updateProduct', () => {
    const mockProduct = { id: '1', name: 'Updated' } as Product;
    service.updateProduct(mockProduct).subscribe();
    const req = httpMock.expectOne(`${baseUrl}/${mockProduct.id}`);
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual(mockProduct);
    req.flush({});
  });

  it('should call DELETE deleteProduct', () => {
    const id = '1';
    service.deleteProduct(id).subscribe();
    const req = httpMock.expectOne(`${baseUrl}/${id}`);
    expect(req.request.method).toBe('DELETE');
    req.flush({});
  });
});