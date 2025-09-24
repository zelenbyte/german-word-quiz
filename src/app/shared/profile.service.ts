import { Injectable, signal } from '@angular/core';
import { AuthService } from '../auth/auth.service';

@Injectable({ providedIn: 'root' })
export class ProfileService {
  /**
   * Reactive signal holding the current user's profile photo URL
   * (or null if no photo is set).
   */
  readonly profilePhoto = signal<string | null>(null);

  constructor(private auth: AuthService) {
    // Load the photo for the logged-in user when the service is created
    this.loadForCurrentUser();
  }

  /**
   * Save or remove the current user's photo in localStorage
   * and update the reactive signal.
   */
  setPhoto(photo: string | null): void {
    const key = this.storageKey();
    if (!key) return;

    photo
      ? localStorage.setItem(key, photo)
      : localStorage.removeItem(key);

    this.profilePhoto.set(photo);
  }

  /**
   * Load the saved photo for the logged-in user
   * and update the reactive signal.
   */
  loadForCurrentUser(): void {
    const key = this.storageKey();
    const saved = key ? localStorage.getItem(key) : null;
    this.profilePhoto.set(saved);
  }

  /**
   * Clear the current profile photo signal (e.g., on logout).
   */
  clear(): void {
    this.profilePhoto.set(null);
  }

  /**
   * Build a per-user storage key based on the current user's username.
   * Returns null if no user is logged in.
   */
  private storageKey(): string | null {
    const user = this.auth.currentUser();
    return user ? `profilePhoto_${user.username}` : null;
  }
}
