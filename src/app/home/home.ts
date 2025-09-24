import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../auth/auth.service';

@Component({
  selector: 'app-home',
  standalone: true,
  templateUrl: './home.html',
  styleUrls: ['./home.css']
})
export class Home {
  private router = inject(Router);

  /** Public so the template can check login state */
  auth = inject(AuthService);

  /** Animation trigger and quiz modal visibility */
  animate = false;
  showQuizModal = false;

  ngOnInit() {
    // Start page animation shortly after render
    setTimeout(() => (this.animate = true), 100);
  }

  /** Navigate to the login page */
  login() {
    this.router.navigate(['/login']);
  }

  /** Navigate to the registration page */
  register() {
    this.router.navigate(['/register']);
  }

  /** Show the quiz selection modal */
  startQuiz() {
    this.showQuizModal = true;
  }

  /**
   * Launch the selected quiz type and close the modal
   * @param type Quiz direction: German→English or English→German
   */
  startQuizType(type: 'de-en' | 'en-de') {
    this.showQuizModal = false;
    this.router.navigate([
      type === 'de-en' ? '/quiz-de-en' : '/quiz-en-de'
    ]);
  }
}
