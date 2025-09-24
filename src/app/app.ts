import { Component, signal, inject, effect } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive, Router } from '@angular/router';
import { AuthService } from './auth/auth.service';
import { ProfileService } from './shared/profile.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './app.html',
  styleUrls: ['./app.css']
})
export class App {
  /** App title used in templates */
  protected readonly title = signal('german-word-quiz');

  /** Current year for footer or UI display */
  currentYear = new Date().getFullYear();

  /** Services exposed publicly for template access */
  public auth    = inject(AuthService);
  public router  = inject(Router);
  public profile = inject(ProfileService);

  /** Controls visibility of the logout confirmation modal */
  public showLogoutModal = false;

  /** Tracks the current user's profile photo */
  public profilePhoto = signal<string | null>(null);

  constructor() {
    // Keep `profilePhoto` in sync with the profile service signal
    effect(() => {
      this.profilePhoto.set(this.profile.profilePhoto());
    });

    // React to login/logout changes to load or clear the profile photo
    effect(() => {
      if (this.auth.isLoggedIn()) {
        this.profile.loadForCurrentUser();
      } else {
        this.profile.clear();
      }
    });
  }

  /** Handles user logout action */
  onLogout(): void {
    this.auth.logout();
    this.profile.clear();       // Clear photo immediately for a smooth UI update
    this.showLogoutModal = true;
  }

  /** Closes the logout modal */
  closeLogoutModal(): void {
    this.showLogoutModal = false;
  }
}
