import { Injectable } from '@angular/core';
import { CanActivate, Router, ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { AuthService } from './auth.service';

@Injectable({ providedIn: 'root' })
export class AuthGuard implements CanActivate {

  constructor(
    private auth: AuthService,
    private router: Router
  ) {}

  /**
   * Route guard to protect pages from unauthenticated access.
   * - If the user is logged in, navigation is allowed.
   * - Otherwise, redirects to the login page with:
   *   • a custom message (if provided in route data)
   *   • the original URL for post-login redirection
   *
   * @param route  Current route snapshot (provides optional data like loginMessage)
   * @param state  Current router state (used to capture the attempted URL)
   * @returns true if access is granted; false if redirected to login
   */
  canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): boolean {
    if (this.auth.isLoggedIn()) return true;

    const message = route.data['loginMessage'] || 'Please log in.';
    this.router.navigate(['/login'], {
      state: { message, returnUrl: state.url }
    });

    return false;
  }
}
