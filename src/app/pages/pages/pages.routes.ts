import { Routes }   from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    children: [
      {
        path: 'bank-account',
        children: [
          {
            path: 'create',
            loadComponent: () => import('./bank-account/create/create.page').then( m => m.CreatePage)
          },
          {
            path: 'list',
            loadComponent: () => import('./bank-account/list/list.page').then( m => m.ListPage)
          }
        ]
      },
      {
        path: 'bank-card',
        children: [
          {
            path: 'create',
            loadComponent: () => import('./bank-card/create/create.page').then( m => m.CreatePage)
          },
          {
            path: 'list',
            loadComponent: () => import('./bank-card/list/list.page').then( m => m.ListPage)
          }
        ]
      },
      {
        path: 'profile',
        children: [
          {
            path: 'identity',
            loadComponent: () => import('./profile/identity/identity.page').then( m => m.IdentityPage)
          },
          {
            path: 'contact',
            loadComponent: () => import('./profile/contact/contact.page').then( m => m.ContactPage)
          },
          {
            path: 'contact/change-phone',
            loadComponent: () => import('./profile/contact/change-phone/change-phone.page').then( m => m.ChangePhonePage)
          },
          {
            path: 'security-account',
            loadComponent: () => import('./profile/security-account/security-account.page').then( m => m.SecurityAccountPage)
          },
          {
            path: 'security-account/check-code',
            loadComponent: () => import('./profile/security-account/check-code/check-code.page').then( m => m.CheckCodePage)
          },
          {
            path: 'security-account/create-pin',
            loadComponent: () => import('./profile/security-account/create-pin/create-pin.page').then( m => m.CreatePinPage)
          },
          {
            path: 'identity-verification',
            loadComponent: () => import('./identity-verification/identity-verification.page').then( m => m.IdentityVerificationPage)
          }
        ]
      }
    ],
  }
];
