import { Routes } from '@angular/router';
import { Layout } from './shared/components/layout/layout';

export const routes: Routes = [
    {
        path: '',
        component: Layout,
        children: [
            {
                path: '',
                redirectTo: 'home',
                pathMatch: 'full'
            },
            {
                path: 'home',
                loadComponent: () => import('./features/home/pages/home-page/home-page').then(m => m.HomePage)
            },
            {
                path: 'products',
                loadChildren: () => import('./features/products/routes').then(m => m.routes)
            }
        ]
    }
];
