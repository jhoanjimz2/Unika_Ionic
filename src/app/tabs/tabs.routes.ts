import { Routes }   from '@angular/router';
import { TabsPage } from './tabs.page';

export const routes: Routes = [
  {
    path: '',
    component: TabsPage,
    children: [
      {
        path: '',
        redirectTo: '/tabs/home',
        pathMatch: 'full',
      },
      {
        path: 'home',
        loadComponent: () => import('../pages/tabs/home/home.page').then( m => m.HomePage)
      },
      {
        path: 'all',
        loadComponent: () => import('../pages/tabs/all/all.page').then( m => m.AllPage)
      },
      {
        path: 'wallet',
        loadComponent: () => import('../pages/tabs/wallet/wallet.page').then( m => m.WalletPage)
      },
      {
        path: 'new-co',
        loadComponent: () => import('../pages/tabs/new-co/new-co.page').then( m => m.NewCoPage)
      },
      {
        path: 'community',
        loadComponent: () => import('../pages/tabs/community/community.page').then( m => m.CommunityPage)
      }
    ],
  },
  {
    path: '',
    redirectTo: '/tabs/home',
    pathMatch: 'full',
  },
];
