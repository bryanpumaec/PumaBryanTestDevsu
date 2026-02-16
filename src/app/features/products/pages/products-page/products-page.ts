import { Component, OnInit, signal } from '@angular/core';
import { IAction, IColumn, Table } from '../../../../shared/components/table/table';
import { Product } from '../../models/product.model';
import { ProductService } from '../../services/product-service';
import { NotificationService } from '../../../../core/services/notification-service';
import { Router } from '@angular/router';
import { FormatDatePipe } from '../../../../shared/utils/format-date-pipe';

@Component({
  selector: 'app-products-page',
  imports: [Table],
  standalone: true,
  templateUrl: './products-page.html',
  styleUrl: './products-page.scss',
})
export class ProductsPage implements OnInit {
  loadingData = signal(false);
  columns: IColumn[] = [
    {
      key: 'logo',
      label: 'Logo',
      type: 'image',
      imageConfig: {
        shape: 'circle',
        size: 'medium',
        fallbackIcon: 'hide_image'
      },
      _style: { width: '80px', textAlign: 'center' },
      sorter: false
    }, { key: 'name', label: 'Producto', _style: { width: '20%', }, sorter: true },
    { key: 'description', label: 'Descripción', _style: { width: '45%', }, tooltip: 'Se muestran los detalles del producto' },
    {
      key: 'date_release',
      label: 'Fecha de liberación',
      _style: { width: '15%', alignItems: 'center' },
      tooltip: 'Fecha de creación del producto',
      template: (product: Product) => this.formatDate(product.date_release)
    },
    {
      key: 'date_revision',
      label: 'Fecha de revisión',
      _style: {
        width: '15%',
        alignItems: 'center'
      },
      tooltip: 'La fecha es un año despues de la fecha de liberación',
      template: (product: Product) => this.formatDate(product.date_revision)
    },
    { key: 'actions', label: '', _style: { width: '5%', alignItems: 'center' }, _classes: "text-center", filter: false, sorter: false }
  ];

  actions: IAction[] = [
    { key: 'edit', label: 'Editar', icon: 'edit' },
    { key: 'delete', label: 'Eliminar', icon: 'delete', class: 'danger' },
    // { key: 'view', label: 'Ver detalles', icon: 'visibility' }
  ];

  products = signal<Product[]>([]);


  constructor(
    private router: Router,
    private productService: ProductService,
    private notificationService: NotificationService,
  ) {
  }

  ngOnInit(): void {
    this.loadProducts();
  }

  formatDate(date: string | Date): string {
    if (!date) return '';
    const d = new Date(date);
    const day = String(d.getDate()).padStart(2, '0');
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const year = d.getFullYear();
    return `${day}/${month}/${year}`;
  }

  loadProducts() {
    this.loadingData.set(true);
    this.productService.getProducts().subscribe({
      next: (response: any) => {
        this.products.set(response.data);
        this.loadingData.set(false);
      },
      error: (error) => {
        this.notificationService.notify(
          'error',
          'Error al cargar productos',
          'No se pudieron cargar los registros de productos. Intente nuevamente.',
          error.error.message
        )
        this.loadingData.set(false);
      }
    });
  }

  redirectToAddProduct() {
    this.router.navigate(['/products/new']);
  }

  handleAction(event: { action: string; row: Product }) {
    switch (event.action) {
      case 'edit':
        this.editProduct(event.row);
        break;
      case 'delete':
        this.deleteProduct(event.row);
        break;
      // Si es que es necesario mejorar la funcionalidad podriamos agregar una accion de view
      // case 'view':
      //   this.viewProduct(event.row);
      //   break;
    }
  }

  editProduct(product: Product) {
    this.router.navigate([`/products/${product.id}/edit`]);
  }

  async deleteProduct(product: Product): Promise<void> {
    const confirmed = await this.notificationService.confirm({
      title: '¿Eliminar producto?',
      message: `¿Estás seguro de que deseas eliminar "${product.name}"?\nEsta acción no se puede deshacer.`,
      confirmText: 'Sí, eliminar',
      cancelText: 'Cancelar',
      type: 'danger',
      icon: 'delete'
    });

    if (!confirmed) return;

    this.notificationService.notify('loading', 'Eliminando producto', 'Por favor espera...');

    this.productService.deleteProduct(product.id).subscribe({
      next: () => {
        this.notificationService.notify(
          'success',
          'Producto eliminado',
          `"${product.name}" fue eliminado correctamente`
        );
        this.loadProducts();
      },
      error: (error) => {
        this.notificationService.notify(
          'error',
          'Error al eliminar',
          error.error.message || 'No se pudo eliminar el producto'
        );
      }
    });
  }

  // viewProduct(product: Product) {
  // }
}

