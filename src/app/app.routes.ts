import { Routes } from '@angular/router';
import { Home } from './home/home';
import { About } from './about/about';
import { NotFound } from './not-found/not-found';
import { AuthGuard } from './auth/auth.guard';
import { GuestGuard } from './auth/guest.guard';

export const routes: Routes = [
  /** Default landing page */
  {
    path: '',
    component: Home,
    pathMatch: 'full'
  },

  /** Public About page */
  {
    path: 'about',
    component: About
  },

  /** Guest-only pages (accessible only when NOT logged in) */
  {
    path: 'login',
    canActivate: [GuestGuard],
    loadComponent: () =>
      import('./auth/login/login').then(m => m.Login)
  },
  {
    path: 'register',
    canActivate: [GuestGuard],
    loadComponent: () =>
      import('./auth/register/register').then(m => m.Register)
  },

  /** Auth-protected account settings */
  {
    path: 'account/settings',
    canActivate: [AuthGuard],
    loadComponent: () =>
      import('./account/settings/settings').then(m => m.Settings),
    data: { loginMessage: 'Please log in to access your account settings.' }
  },

  /** Auth-protected quiz routes */
  {
    path: 'quiz-de-en',
    canActivate: [AuthGuard],
    loadComponent: () =>
      import('./german-to-english/german-to-english').then(m => m.GermanToEnglish),
    data: { loginMessage: 'Please log in or create an account to start the quiz.' }
  },
  {
    path: 'quiz-en-de',
    canActivate: [AuthGuard],
    loadComponent: () =>
      import('./english-to-german/english-to-german').then(m => m.EnglishToGerman),
    data: { loginMessage: 'Please log in or create an account to start the quiz.' }
  },

  /** Fallback for all unknown routes (404 page) */
  {
    path: '**',
    component: NotFound
  }
];
