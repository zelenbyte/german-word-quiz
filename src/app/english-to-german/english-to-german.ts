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
  question: string;
  userAnswer: string;
  correctAnswer: string;
  isCorrect: boolean;
}

@Component({
  selector: 'app-english-to-german',
  standalone: true,
  imports: [NgClass],
  templateUrl: './english-to-german.html',
  styleUrls: ['./english-to-german.css']
})
export class EnglishToGerman implements DoCheck {
  private http  = inject(HttpClient);
  private auth  = inject(AuthService);
  private router = inject(Router);

  // Dictionary and quiz state
  private dict = signal<Record<string, string>>({});
  selectedCount = signal<number | null>(null);
  currentIndex  = signal(0);
  score         = signal(0);
  results       = signal<Result[]>([]);
  gameFinished  = signal(false);

  // Current question state
  englishWord   = signal('');
  correctAnswer = signal('');
  choices       = signal<Choice[]>([]);
  selected      = signal('');
  showResult    = signal(false);

  /** LocalStorage key, unique per user */
  private get storageKey(): string {
    const uid = this.auth.currentUserId();
    return uid ? `e2g-progress-${uid}` : 'e2g-progress-guest';
  }

  constructor() {
    // Redirect to login if the user logs out mid-game
    effect(() => {
      if (!this.auth.isLoggedIn()) this.router.navigate(['/login']);
    });

    // Load dictionary and resume saved game if available
    this.http.get<Record<string, string>>('/data/english_german.json').subscribe({
      next: d => {
        this.dict.set(d);
        this.loadProgress();
      },
      error: e => console.error('Dictionary load failed', e)
    });
  }

  /** Warn before leaving the page during an active quiz */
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

  /** Generate a new question and possible answers */
  private newQuestion() {
    const entries = Object.entries(this.dict());
    if (entries.length < 4) return;

    const [english, german] = entries[Math.floor(Math.random() * entries.length)];
    this.englishWord.set(english);
    this.correctAnswer.set(german);

    // Pick three random incorrect answers
    const wrongs: string[] = [];
    while (wrongs.length < 3) {
      const candidate = entries[Math.floor(Math.random() * entries.length)][1];
      if (candidate !== german && !wrongs.includes(candidate)) wrongs.push(candidate);
    }

    const allChoices = [german, ...wrongs]
      .sort(() => Math.random() - 0.5)
      .map(w => ({ word: w, correct: w === german }));

    this.choices.set(allChoices);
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
        question: this.englishWord(),
        userAnswer: choice.word,
        correctAnswer: this.correctAnswer(),
        isCorrect
      }
    ]);
  }

  /** Move to the next question or finish the quiz */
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

  /** Pronounce a word using the browser’s speech synthesis API */
  speak(text: string, lang: string) {
    if (!text || !('speechSynthesis' in window)) return;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = lang;
    speechSynthesis.speak(u);
  }

  /** Save current quiz state to localStorage */
  private saveProgress() {
    const data = {
      selectedCount: this.selectedCount(),
      currentIndex: this.currentIndex(),
      score: this.score(),
      results: this.results(),
      gameFinished: this.gameFinished(),
      englishWord: this.englishWord(),
      correctAnswer: this.correctAnswer(),
      choices: this.choices(),
      selected: this.selected(),
      showResult: this.showResult()
    };
    localStorage.setItem(this.storageKey, JSON.stringify(data));
  }

  /** Load saved progress if the user confirms */
  private loadProgress() {
    const saved = localStorage.getItem(this.storageKey);
    if (!saved) return false;

    if (confirm('Resume your last English → German quiz?')) {
      const data = JSON.parse(saved);
      this.selectedCount.set(data.selectedCount);
      this.currentIndex.set(data.currentIndex);
      this.score.set(data.score);
      this.results.set(data.results);
      this.gameFinished.set(data.gameFinished);
      this.englishWord.set(data.englishWord);
      this.correctAnswer.set(data.correctAnswer);
      this.choices.set(data.choices);
      this.selected.set(data.selected);
      this.showResult.set(data.showResult);
      return true;
    }

    localStorage.removeItem(this.storageKey);
    return false;
  }

  /** Persist state on every change detection cycle */
  ngDoCheck() {
    if (this.selectedCount()) this.saveProgress();
  }
}
