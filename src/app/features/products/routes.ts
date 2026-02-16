import { Routes } from '@angular/router';
import { formPageGuard } from '../../core/guards/form-page.guard';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'list',
    pathMatch: 'full'
  },
  {
    path: 'list',
    loadComponent: () => import('./pages/products-page/products-page').then(m => m.ProductsPage),
    title: 'Catálogo de productos'
  },
  {
    path: 'new',
    loadComponent: () => import('./pages/product-form-page/product-form-page').then(m => m.ProductFormPage),
    title: 'Formulario de producto'
  },
  {
    path: ':id/edit',
    loadComponent: () => import('./pages/product-form-page/product-form-page').then(m => m.ProductFormPage),
    title: 'Formulario de producto',
    canDeactivate: [formPageGuard],
  }
];
