import { inject } from '@angular/core';
import { CanMatchFn, Router, Routes } from '@angular/router';
import { SessionStore } from './core/session';

/** After a reload there is no token in memory yet, so try the cookie once before sending the user to login. */
const signedIn: CanMatchFn = async () => {
  const session = inject(SessionStore);
  const router = inject(Router);
  return session.isLoggedIn() || (await session.refresh()) || router.parseUrl('/login');
};
const staff: CanMatchFn = () => inject(SessionStore).isStaff();

// These guards only choose what to show. The server checks every request again, because a browser can be changed by its owner.
export const routes: Routes = [
  { path: 'login', loadComponent: () => import('./pages/login').then((m) => m.LoginPage) },
  {
    path: '', canMatch: [signedIn], children: [
      { path: '', loadComponent: () => import('./pages/products').then((m) => m.ProductsPage) },
      { path: 'orders', loadComponent: () => import('./pages/orders').then((m) => m.OrdersPage) },
      { path: 'assistant', loadComponent: () => import('./pages/assistant').then((m) => m.AssistantPage) },
      { path: 'manage', canMatch: [staff], loadComponent: () => import('./pages/manage').then((m) => m.ManagePage) },
    ],
  },
  { path: '**', redirectTo: '' },
];
