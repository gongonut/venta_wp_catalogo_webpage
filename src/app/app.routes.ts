import { Routes } from '@angular/router';
import { CatalogComponent } from './catalog.component';

export const routes: Routes = [
    { path: ':codigo', component: CatalogComponent },
    { path: ':codigo/:page', component: CatalogComponent },
    { path: ':codigo/:page/:sku', component: CatalogComponent },
    { path: '', redirectTo: 'EMPRESA123', pathMatch: 'full' }, // Redirige a una empresa por defecto
];
