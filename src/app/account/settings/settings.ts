import { Component, inject, effect, ViewChild } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { NgClass } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService, User } from '../../auth/auth.service';
import { ProfileService } from '../../shared/profile.service';

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [FormsModule, NgClass],
  templateUrl: './settings.html',
  styleUrls: ['./settings.css']
})
export class Settings {
  @ViewChild('settingsForm') settingsForm!: NgForm;

  /* ------------------ User Info Fields ------------------ */
  username = '';
  email    = '';
  password = ''; // Optional inline password change

  selectedFile: File | null = null;
  previewUrl: string | null = null;

  /* ------------------ Password Modal State ------------------ */
  showPasswordModal = false;
  currentPassword = '';
  newPassword     = '';
  confirmPassword = '';

  /* ------------------ UI Feedback ------------------ */
  usernameError   = '';
  emailError      = '';
  saveSuccess     = '';
  passwordError   = '';
  passwordSuccess = '';

  usernameBlurred = false;
  emailBlurred    = false;

  /* ------------------ Internal References ------------------ */
  private originalUsername = '';
  private originalEmail    = '';
  private originalPhotoUrl: string | null = null;

  private auth    = inject(AuthService);
  private router  = inject(Router);
  private profile = inject(ProfileService);

  /**
   * Initializes component:
   * - Redirects if user is not logged in
   * - Loads current user data and stored profile photo
   */
  constructor() {
    effect(() => {
      if (!this.auth.isLoggedIn()) this.router.navigate(['/login']);
    });

    const currentUser = this.auth.currentUser();
    if (currentUser) {
      this.username         = currentUser.username;
      this.email            = currentUser.email ?? '';
      this.originalUsername = this.username;
      this.originalEmail    = this.email;
    }

    this.loadPhoto();
    this.originalPhotoUrl = this.previewUrl;
  }

  /* ------------------ Local Storage Helpers ------------------ */
  private storageKey(name: string) { return `profilePhoto_${name}`; }

  private get allUsers(): User[] {
    return JSON.parse(localStorage.getItem('quiz-users') || '[]') as User[];
  }

  /**
   * Loads stored profile photo for the logged-in user
   */
  private loadPhoto() {
    const uname = this.auth.getUserId();
    if (!uname) return;
    const saved = localStorage.getItem(this.storageKey(uname));
    if (saved) {
      this.previewUrl = saved;
      this.profile.setPhoto(saved);
    }
  }

  /* ------------------ Validation Getters ------------------ */
  get usernameTaken(): boolean {
    const name = this.username.trim().toLowerCase();
    return this.allUsers.some(
      (u: User) =>
        u.username.toLowerCase() === name &&
        u.username.toLowerCase() !== this.originalUsername.toLowerCase()
    );
  }

  get emailTaken(): boolean {
    const mail = this.email.trim().toLowerCase();
    if (!mail) return false;
    return this.allUsers.some(
      (u: User) =>
        (u.email ?? '').toLowerCase() === mail &&
        u.username.toLowerCase() !== this.originalUsername.toLowerCase()
    );
  }

  /**
   * Indicates if any settings (username, email, photo, password) were changed
   */
  get isSettingsDirty(): boolean {
    return (
      this.username.trim() !== this.originalUsername ||
      this.email.trim()    !== this.originalEmail    ||
      this.previewUrl      !== this.originalPhotoUrl ||
      !!this.selectedFile  ||
      !!this.password.trim()
    );
  }

  /**
   * Indicates if any password modal fields were changed
   */
  get isPasswordDirty(): boolean {
    return (
      !!this.currentPassword.trim() ||
      !!this.newPassword.trim()     ||
      !!this.confirmPassword.trim()
    );
  }

  onUsernameBlur() { this.usernameBlurred = true; }
  onEmailBlur()    { this.emailBlurred    = true; }

  /* ------------------ Photo Upload ------------------ */
  /**
   * Handles file selection and stores the profile photo in localStorage
   */
  onFileSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    const file  = input.files?.[0] || null;
    this.selectedFile = file;

    if (file) {
      const reader = new FileReader();
      reader.onload = e => {
        const dataUrl = e.target?.result as string;
        const uname   = this.auth.getUserId();
        if (uname) {
          try {
            localStorage.setItem(this.storageKey(uname), dataUrl);
            this.previewUrl = dataUrl;
            this.profile.setPhoto(dataUrl);
          } catch (err) {
            console.warn('Photo save skipped due to quota:', err);
          }
        }
      };
      reader.readAsDataURL(file);
    }
    input.value = '';
  }

  /**
   * Removes the stored profile photo for the current user
   */
  removePhoto(e: Event) {
    e.stopPropagation();
    const uname = this.auth.getUserId();
    if (uname) {
      localStorage.removeItem(this.storageKey(uname));
      this.profile.setPhoto(null);
    }
    this.previewUrl = null;
    this.selectedFile = null;
  }

  /* ------------------ Save Settings ------------------ */
  /**
   * Saves updated username, email, photo, and optional inline password change
   */
  onSave() {
    this.usernameError = '';
    this.emailError    = '';
    this.saveSuccess   = '';

    if (!this.settingsForm.valid) return;

    const current = this.auth.currentUser();
    if (!current) return;

    const oldName  = current.username;
    const newName  = this.username.trim();
    const newEmail = this.email.trim();
    const users    = this.allUsers;

    if (this.usernameTaken) {
      this.usernameError = 'That username is already taken.';
      return;
    }
    if (this.emailTaken) {
      this.emailError = 'That email is already registered.';
      return;
    }

    // Migrate stored photo if username changes
    if (oldName.toLowerCase() !== newName.toLowerCase()) {
      const oldKey = this.storageKey(oldName);
      const newKey = this.storageKey(newName);
      if (oldKey !== newKey) {
        const existingPhoto = localStorage.getItem(oldKey);
        if (existingPhoto) {
          try {
            localStorage.setItem(newKey, existingPhoto);
            localStorage.removeItem(oldKey);
          } catch (err) {
            console.warn('Photo migration skipped due to quota:', err);
          }
        }
      }
      this.auth.updateUsername(newName);
    }

    // Update user list in localStorage
    const updatedUsers = users.map((u: User) =>
      u.username === oldName ? { ...u, username: newName, email: newEmail } : u
    );
    localStorage.setItem('quiz-users', JSON.stringify(updatedUsers));

    // Apply inline password change if provided
    if (this.password.trim()) {
      this.auth.changePassword(this.password.trim());
    }

    // Reset state and show success message
    this.originalUsername = newName;
    this.originalEmail    = newEmail;
    this.originalPhotoUrl = this.previewUrl;
    this.selectedFile     = null;
    this.password         = '';

    this.saveSuccess = 'Settings saved successfully!';
    this.settingsForm.resetForm({ username: newName, email: newEmail });
    setTimeout(() => (this.saveSuccess = ''), 2000);
  }

  /* ------------------ Password Modal ------------------ */
  /**
   * Opens the password change modal
   */
  onChangePassword() {
    this.showPasswordModal = true;
    this.passwordError = '';
    this.passwordSuccess = '';
  }

  /**
   * Closes the password modal and clears all fields/messages
   */
  closeModal() {
    this.showPasswordModal = false;
    this.currentPassword = this.newPassword = this.confirmPassword = '';
    this.passwordError = '';
    this.passwordSuccess = '';
  }

  /**
   * Validates and submits a password change request
   */
  submitPasswordChange() {
    this.passwordError = '';
    this.passwordSuccess = '';

    // Validate inputs
    if (!this.currentPassword.trim() || !this.newPassword.trim() || !this.confirmPassword.trim()) {
      this.passwordError = 'Please fill in all fields.';
      return;
    }
    if (this.newPassword !== this.confirmPassword) {
      this.passwordError = 'Passwords do not match.';
      return;
    }

    // Verify current password
    const currentUser = this.auth.currentUser();
    if (currentUser) {
      const users: User[] = this.allUsers;
      const stored = users.find(u => u.username === currentUser.username);
      if (!stored || btoa(this.currentPassword) !== stored.password) {
        this.passwordError = 'Current password is incorrect.';
        return;
      }
    }

    // Change password
    if (this.auth.changePassword(this.newPassword)) {
      this.passwordSuccess = 'Password changed successfully!';
      setTimeout(() => this.closeModal(), 1500);
    } else {
      this.passwordError = 'Failed to change password. Please try again.';
    }
  }
}
