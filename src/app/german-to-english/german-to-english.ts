import {
  Component,
  inject,
  signal,
  HostListener,
  DoCheck,
  effect
} from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { NgClass } from '@angular/common';
import { AuthService } from '../auth/auth.service';

interface Choice {
  word: string;
  correct: boolean;
}

interface Result {
  question: string;      // German word
  userAnswer: string;    // Selected English word
  correctAnswer: string; // Correct English word
  isCorrect: boolean;
}

@Component({
  selector: 'app-german-to-english',
  standalone: true,
  imports: [NgClass],
  templateUrl: './german-to-english.html',
  styleUrls: ['./german-to-english.css']
})
export class GermanToEnglish implements DoCheck {
  private http = inject(HttpClient);
  private auth = inject(AuthService);
  private router = inject(Router);

  // Dictionary data (German → English)
  private dict = signal<Record<string, string>>({});

  // Quiz state
  selectedCount = signal<number | null>(null);
  currentIndex = signal(0);
  score = signal(0);
  results = signal<Result[]>([]);
  gameFinished = signal(false);

  // Current question
  germanWord = signal('');
  correctAnswer = signal('');
  choices = signal<Choice[]>([]);
  selected = signal('');
  showResult = signal(false);

  /** LocalStorage key is scoped to the logged-in user */
  private get storageKey(): string {
    const uid = this.auth.currentUserId();
    return uid ? `g2e-progress-${uid}` : 'g2e-progress-guest';
  }

  constructor() {
    // Redirect if the user logs out during the game
    effect(() => {
      if (!this.auth.isLoggedIn()) this.router.navigate(['/login']);
    });

    // Load dictionary and attempt to restore a saved game
    this.http.get<Record<string, string>>('/data/german_english.json').subscribe({
      next: data => {
        this.dict.set(data);
        this.loadProgress();
      },
      error: err => console.error('Error loading dictionary', err)
    });
  }

  /** Show a confirmation if the user tries to close or refresh mid-quiz */
  @HostListener('window:beforeunload', ['$event'])
  onBeforeUnload(event: BeforeUnloadEvent) {
    if (this.selectedCount() && !this.gameFinished()) {
      event.preventDefault();
      event.returnValue =
        'Are you sure you want to leave? Your progress will be lost.';
    }
  }

  /** Start a new quiz with the chosen number of questions */
  startGame(n: number) {
    this.selectedCount.set(n);
    this.currentIndex.set(0);
    this.score.set(0);
    this.results.set([]);
    this.gameFinished.set(false);
    this.newQuestion();
  }

  /** Generate a new random question */
  private newQuestion() {
    const entries = Object.entries(this.dict());
    if (entries.length < 4) return;

    const [german, english] = entries[Math.floor(Math.random() * entries.length)];
    this.germanWord.set(german);
    this.correctAnswer.set(english);

    // Select three unique incorrect answers
    const wrongs: string[] = [];
    while (wrongs.length < 3) {
      const candidate = entries[Math.floor(Math.random() * entries.length)][1];
      if (candidate !== english && !wrongs.includes(candidate)) wrongs.push(candidate);
    }

    // Shuffle and store choices
    this.choices.set(
      [english, ...wrongs]
        .sort(() => Math.random() - 0.5)
        .map(w => ({ word: w, correct: w === english }))
    );

    this.selected.set('');
    this.showResult.set(false);
  }

  /** Handle user answer selection */
  select(choice: Choice) {
    if (this.showResult()) return;
    this.selected.set(choice.word);
    this.showResult.set(true);

    const isCorrect = choice.correct;
    if (isCorrect) this.score.update(s => s + 1);

    this.results.update(r => [
      ...r,
      {
        question: this.germanWord(),
        userAnswer: choice.word,
        correctAnswer: this.correctAnswer(),
        isCorrect
      }
    ]);
  }

  /** Go to the next question or end the quiz */
  nextQuestion() {
    const total = this.selectedCount();
    const idx = this.currentIndex() + 1;

    if (idx < (total ?? 0)) {
      this.currentIndex.set(idx);
      this.newQuestion();
    } else {
      this.gameFinished.set(true);
    }
  }

  isCorrect(c: Choice) {
    return this.showResult() && c.correct;
  }

  isWrong(c: Choice) {
    return this.showResult() && this.selected() === c.word && !c.correct;
  }

  /** Text-to-speech helper */
  speak(text: string, lang: string) {
    if (!text) return;
    if ('speechSynthesis' in window) {
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = lang;
      speechSynthesis.speak(u);
    }
  }

  /** Save quiz state to localStorage */
  private saveProgress() {
    const data = {
      selectedCount: this.selectedCount(),
      currentIndex: this.currentIndex(),
      score: this.score(),
      results: this.results(),
      gameFinished: this.gameFinished(),
      germanWord: this.germanWord(),
      correctAnswer: this.correctAnswer(),
      choices: this.choices(),
      selected: this.selected(),
      showResult: this.showResult()
    };
    localStorage.setItem(this.storageKey, JSON.stringify(data));
  }

  /** Restore saved quiz state (if user agrees) */
  private loadProgress() {
    const saved = localStorage.getItem(this.storageKey);
    if (!saved) return false;

    if (confirm('Resume your last German → English quiz?')) {
      const data = JSON.parse(saved);
      this.selectedCount.set(data.selectedCount);
      this.currentIndex.set(data.currentIndex);
      this.score.set(data.score);
      this.results.set(data.results);
      this.gameFinished.set(data.gameFinished);
      this.germanWord.set(data.germanWord);
      this.correctAnswer.set(data.correctAnswer);
      this.choices.set(data.choices);
      this.selected.set(data.selected);
      this.showResult.set(data.showResult);
      return true;
    }

    localStorage.removeItem(this.storageKey);
    return false;
  }

  /** Persist state whenever Angular’s change detection runs */
  ngDoCheck() {
    if (this.selectedCount()) this.saveProgress();
  }
}
