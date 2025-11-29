import { Routes } from '@angular/router';
import { ItemListComponent } from './components/item-list/item-list.component';

export const routes: Routes = [
    { path: '', component: ItemListComponent },
    {
        path: 'create',
        loadComponent: () => import('./components/create-item/create-item.component').then(m => m.CreateItemComponent)
    },
    {
        path: 'items/:id',
        loadComponent: () => import('./components/item-detail/item-detail.component').then(m => m.ItemDetailComponent)
    },
    {
        path: 'admin',
        component: ItemListComponent,
        data: { adminMode: true }
    }
];
