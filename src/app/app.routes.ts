import { Routes } from '@angular/router';
import { authGuard } from './auth/guards/auth.guard';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full',
  },
  {
    path: 'login',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./auth/login/login.page').then((m) => m.LoginPage),
  },
  {
    path: 'tabs',
    canActivate: [authGuard],
    loadChildren: () => import('./tabs/tabs.routes').then((m) => m.routes),
  },
  {
    path: 'pages',
    canActivate: [authGuard],
    loadChildren: () =>
      import('./pages/pages/pages.routes').then((m) => m.routes),
  },
  {
    path: 'change-pin',
    loadComponent: () =>
      import('./auth/change-pin/change-pin.page').then((m) => m.ChangePinPage),
  },
  {
    path: 'sing-up',
    loadComponent: () =>
      import('./auth/sing-up/sing-up.page').then((m) => m.SingUpPage),
  },
];
