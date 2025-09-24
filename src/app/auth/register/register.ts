import { Component, ViewChild, ElementRef, AfterViewInit } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [FormsModule, RouterLink],
  templateUrl: './register.html'
})
export class Register implements AfterViewInit {
  // -------------------------------------------------------------------------
  // Form fields & UI state
  // -------------------------------------------------------------------------
  username = '';          // Chosen username
  password = '';          // Entered password
  confirm  = '';          // Confirmation of password
  usernameExists = false; // Flag for duplicate username error
  infoMsg = '';           // Optional informational message from navigation
  returnUrl = '/';        // Path to redirect after successful registration

  showRegisterModal = false; // Flag to display success modal

  // Reference to username input for automatic focus
  @ViewChild('usernameInputEl') usernameInputEl!: ElementRef<HTMLInputElement>;

  constructor(private auth: AuthService, private router: Router) {
    // Retrieve optional navigation state (e.g., return URL or info message)
    const nav = history.state;
    if (nav?.returnUrl) this.returnUrl = nav.returnUrl;
    if (nav?.message)   this.infoMsg  = nav.message;
  }

  /**
   * After view initialization, focus the username input field.
   * setTimeout ensures execution after Angular's change detection.
   */
  ngAfterViewInit(): void {
    setTimeout(() => this.usernameInputEl.nativeElement.focus());
  }

  /**
   * Handle registration:
   * 1. Ensure passwords match.
   * 2. Attempt to register via AuthService.
   * 3. Show error if username exists.
   * 4. On success → auto-login and display success modal.
   */
  onRegister(): void {
    this.usernameExists = false;

    if (this.password !== this.confirm) return;

    if (!this.auth.register(this.username, this.password)) {
      this.usernameExists = true;
      return;
    }

    this.auth.login(this.username, this.password);
    this.showRegisterModal = true;
  }

  /**
   * Called when the user confirms the modal.
   * Closes the modal and redirects to the intended page.
   */
  onModalOk(): void {
    this.showRegisterModal = false;
    this.router.navigateByUrl(this.returnUrl);
  }
}
