import { inject }                from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

export const authGuard: CanActivateFn = (route, state) => {
  const router = inject(Router);
  const token = localStorage.getItem('appUnika_userToken');

  if (token) {
    if (state.url === '/login' || state.url === '/') {
      router.navigateByUrl('/tabs', { replaceUrl: true });
      return false;
    }
    return true;
  } else {
    if (state.url !== '/login') {
      router.navigateByUrl('/login', { replaceUrl: true });
      return false;
    }
    return true;
  }
};
