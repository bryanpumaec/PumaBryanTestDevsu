import { Injectable } from '@angular/core';
import { environment } from '../../../../environments/environment';
import { HttpClient } from '@angular/common/http';
import { Product } from '../models/product.model';

@Injectable({
  providedIn: 'root',
})
export class ProductService {

  private productsUrl = environment.products;

  constructor(private http: HttpClient) { }

  getProducts() {
    return this.http.get(this.productsUrl);
  }

  getProductById(id: string) {
    return this.http.get(`${this.productsUrl}/${id}`);
  }

  addProduct(product: Product) {
    return this.http.post(this.productsUrl, product);
  }

  verifyProduct(productId: string) {
    return this.http.get(`${this.productsUrl}/verification/${productId}`);
  }

  updateProduct(product: Product) {
    return this.http.put(`${this.productsUrl}/${product.id}`, product);
  }

  deleteProduct(productId: string) {
    return this.http.delete(`${this.productsUrl}/${productId}`);
  }

}
