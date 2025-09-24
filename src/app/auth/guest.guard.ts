import { Injectable } from '@angular/core';
import { CanActivate, Router, UrlTree } from '@angular/router';
import { AuthService } from './auth.service';

@Injectable({ providedIn: 'root' })
export class GuestGuard implements CanActivate {

  constructor(
    private auth: AuthService,
    private router: Router
  ) {}

  /**
   * Guard to prevent logged-in users from accessing guest-only pages
   * (e.g. login or register).
   *
   * @returns
   * - `true` if the visitor is **not** logged in (allowing access)
   * - `UrlTree` to redirect to home (`'/'`) if already logged in
   */
  canActivate(): boolean | UrlTree {
    return this.auth.isLoggedIn()
      ? this.router.createUrlTree(['/'])
      : true;
  }
}
