import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../auth/auth.service';

@Component({
  selector: 'app-about',
  standalone: true,
  templateUrl: './about.html',
  styleUrls: ['./about.css']
})
export class About {
  private router = inject(Router);
  public auth = inject(AuthService); // Exposed to template for auth checks

  animate = false;      // Controls the page animation state
  showQuizModal = false; // Toggles the quiz modal visibility

  /**
   * Lifecycle hook: triggers page animation shortly after component load
   */
  ngOnInit() {
    setTimeout(() => this.animate = true, 100);
  }

  /**
   * Navigates to the login page
   */
  login() {
    this.router.navigate(['/login']);
  }

  /**
   * Navigates to the registration page with a return URL
   */
  register() {
    this.router.navigate(['/register'], { state: { returnUrl: '/about' } });
  }

  /**
   * Opens the quiz selection modal
   */
  startQuiz() {
    this.showQuizModal = true;
  }

  /**
   * Starts the selected quiz and navigates to its route
   * @param type - Selected quiz type ('de-en' or 'en-de')
   */
  startQuizType(type: 'de-en' | 'en-de') {
    this.showQuizModal = false;
    if (type === 'de-en') {
      this.router.navigate(['/quiz-de-en']);
    } else {
      this.router.navigate(['/quiz-en-de']);
    }
  }
}
