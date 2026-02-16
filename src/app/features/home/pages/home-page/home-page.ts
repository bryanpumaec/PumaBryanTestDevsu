import { Component } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-home-page',
  imports: [],
  standalone: true,
  templateUrl: './home-page.html',
  styleUrl: './home-page.scss',
})
export class HomePage {

  dataHome = Object.values({
    products: {
      id: '1',
      title: 'Productos',
      description: 'Agrega, edita o elimina Productos',
      image: 'assets/images/product01.jpg',
      route: '/products',
    },
    clients:
    {
      id: '2',
      title: 'Clientes',
      description: 'Próximamente',
      image: '',
      route: ''
    },
    transactions:
    {
      id: '3',
      title: 'Transacciones',
      description: 'Próximamente',
      image: '',
      route: ''
    }
  });

  constructor(
    private router: Router
  ) { }

  navigateTo(route: string): void {
    this.router.navigate([route]);
  }

}
