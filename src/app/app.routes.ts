import { Routes } from '@angular/router';
import { PublicLayout } from './layouts/public-layout/public-layout';
import { AdminLayout } from './layouts/admin-layout/admin-layout';
import { adminGuard } from './services/admin-guard.service';

export const routes: Routes = [
  {
    path: '',
    component: PublicLayout,
    children: [
      { path: '', redirectTo: 'inicio', pathMatch: 'full' },
      {
        path: 'inicio',
        loadComponent: () => import('./components/pages/inicio/inicio').then((m) => m.Inicio),
      },
      {
        path: 'noticias',
        loadComponent: () =>
          import('./components/pages/noticias/noticias-list/noticias-list').then(
            (m) => m.NoticiasList,
          ),
      },
      {
        path: 'contacto',
        loadComponent: () =>
          import('./components/pages/contacto/contacto').then((m) => m.ContactoPage),
      },
      {
        path: 'noticias/:id',
        loadComponent: () =>
          import('./components/pages/noticias/noticias-detalle/noticias-detalle').then(
            (m) => m.NoticiasDetalle,
          ),
      },
    ],
  },

  {
    path: 'admin',
    component: AdminLayout,
    children: [
      {
        path: 'login',
        loadComponent: () => import('./components/pages/admin/login/login').then((m) => m.Login),
      },
      {
        path: 'noticias',
        canActivate: [adminGuard],
        loadComponent: () =>
          import('./components/pages/admin/noticias/admin-noticias-list/admin-noticias-list').then(
            (m) => m.AdminNoticiasList,
          ),
      },
      {
        path: 'noticias/crear',
        canActivate: [adminGuard],
        loadComponent: () =>
          import('./components/pages/admin/noticias/admin-noticias-crear/admin-noticias-crear').then(
            (m) => m.AdminNoticiasCrear,
          ),
      },
      {
        path: 'noticias/actualizar/:id',
        canActivate: [adminGuard],
        loadComponent: () =>
          import('./components/pages/admin/noticias/admin-noticias-actualizar/admin-noticias-actualizar').then(
            (m) => m.AdminNoticiasActualizar,
          ),
      },
    ],
  },

  { path: '**', redirectTo: 'inicio' },
];
