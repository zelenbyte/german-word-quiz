import { Component, ViewChild, ElementRef, AfterViewInit } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule, RouterLink],
  templateUrl: './login.html',
})
export class Login implements AfterViewInit {
  // -------------------------------------------------------------------------
  // Form fields and UI state
  // -------------------------------------------------------------------------
  username = '';   // Entered username
  password = '';   // Entered password
  error    = '';   // Error message shown on failed login
  infoMsg  = '';   // Optional informational message (e.g., from navigation)
  returnUrl = '/'; // Path to redirect to after successful login

  // Reference to the username input for automatic focus
  @ViewChild('usernameInput') usernameInput!: ElementRef<HTMLInputElement>;

  constructor(private auth: AuthService, private router: Router) {
    const nav = history.state;
    if (nav?.message)   this.infoMsg  = nav.message;
    if (nav?.returnUrl) this.returnUrl = nav.returnUrl;
  }

  /**
   * After view initialization, focus the username field.
   * setTimeout ensures it runs after Angular's change detection.
   */
  ngAfterViewInit(): void {
    setTimeout(() => this.usernameInput.nativeElement.focus());
  }

  /**
   * Attempt to log the user in using AuthService.
   * On success → navigate to returnUrl.
   * On failure → show an error message.
   */
  onLogin(): void {
    if (this.auth.login(this.username, this.password)) {
      this.router.navigateByUrl(this.returnUrl);
    } else {
      this.error = 'Invalid username or password';
    }
  }
}
