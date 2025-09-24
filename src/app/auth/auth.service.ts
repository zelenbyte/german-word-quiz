import { Injectable, signal } from '@angular/core';

export interface User {
  username: string;
  email?: string;
  password: string; // Stored as base64 for demo purposes only
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly usersKey   = 'quiz-users';
  private readonly sessionKey = 'quiz-session';

  /** Reactive login status (read-only) */
  private _isLoggedIn = signal<boolean>(this.hasActiveSession());
  readonly isLoggedIn = this._isLoggedIn.asReadonly();

  /** Reactive current username (read-only) */
  private _currentUserId = signal<string | null>(this.getStoredUserId());
  readonly currentUserId = this._currentUserId.asReadonly();

  // ---------- Private Helpers ----------

  /** Encode password (demo only – replace with secure hashing in production). */
  private encode(pw: string): string {
    return btoa(pw);
  }

  /** Check if a session exists in localStorage. */
  private hasActiveSession(): boolean {
    return !!localStorage.getItem(this.sessionKey);
  }

  /** Retrieve the stored username from the current session. */
  private getStoredUserId(): string | null {
    return localStorage.getItem(this.sessionKey);
  }

  /** Load all registered users from localStorage. */
  private loadUsers(): User[] {
    return JSON.parse(localStorage.getItem(this.usersKey) || '[]');
  }

  /** Persist the updated user list to localStorage. */
  private saveUsers(users: User[]): void {
    localStorage.setItem(this.usersKey, JSON.stringify(users));
  }

  // ---------- Public API ----------

  /**
   * Register a new user.
   * @returns `true` if registration succeeds; `false` if username is taken or data is invalid.
   */
  register(username: string, password: string, email?: string): boolean {
    const uname = username.trim().toLowerCase();
    if (!uname || !password) return false;

    const users = this.loadUsers();
    if (users.some(u => u.username === uname)) return false;

    users.push({ username: uname, email, password: this.encode(password) });
    this.saveUsers(users);
    return true;
  }

  /**
   * Attempt login with username and password.
   * @returns `true` if credentials match; otherwise `false`.
   */
  login(username: string, password: string): boolean {
    const uname  = username.trim().toLowerCase();
    const hashed = this.encode(password);
    const users  = this.loadUsers();

    const user = users.find(u => u.username === uname && u.password === hashed);
    if (!user) return false;

    localStorage.setItem(this.sessionKey, uname);
    this._isLoggedIn.set(true);
    this._currentUserId.set(uname);
    return true;
  }

  /** Log out and clear the active session. */
  logout(): void {
    localStorage.removeItem(this.sessionKey);
    this._isLoggedIn.set(false);
    this._currentUserId.set(null);
  }

  /** Get the username of the currently logged-in user, or `null` if none. */
  getUserId(): string | null {
    return this._currentUserId();
  }

  /**
   * Retrieve the current user’s profile (with password removed),
   * or `null` if not logged in.
   */
  currentUser(): User | null {
    const id = this._currentUserId();
    if (!id) return null;

    const user = this.loadUsers().find(u => u.username === id);
    return user ? { ...user, password: '' } : null;
  }

  /**
   * Update the current user’s email and/or username.
   * @returns `true` if updated successfully; `false` if username is taken or user not found.
   */
  updateCurrentUser(update: { username?: string; email?: string }): boolean {
    const id = this._currentUserId();
    if (!id) return false;

    const users = this.loadUsers();
    const index = users.findIndex(u => u.username === id);
    if (index === -1) return false;

    if (update.email !== undefined) {
      users[index].email = update.email.trim();
    }

    if (update.username) {
      const newName = update.username.trim().toLowerCase();
      if (newName && newName !== id) {
        if (users.some(u => u.username === newName)) return false; // username already taken
        users[index].username = newName;
        localStorage.setItem(this.sessionKey, newName);
        this._currentUserId.set(newName);
      }
    }

    this.saveUsers(users);
    return true;
  }

  /**
   * Change the current user’s password.
   * @returns `true` if successful; `false` if user not found.
   */
  changePassword(newPassword: string): boolean {
    const id = this._currentUserId();
    if (!id) return false;

    const users = this.loadUsers();
    const index = users.findIndex(u => u.username === id);
    if (index === -1) return false;

    users[index].password = this.encode(newPassword);
    this.saveUsers(users);
    return true;
  }

  /** Convenience method to update only the username. */
  updateUsername(newName: string): boolean {
    return this.updateCurrentUser({ username: newName });
  }
}
