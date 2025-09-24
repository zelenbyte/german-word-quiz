import { TestBed } from '@angular/core/testing';
import { App } from './app';

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App], // Import the standalone App component for testing
    }).compileComponents();
  });

  it('should create the app instance', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy(); // Verify the component is created successfully
  });

  it('should render the application title', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges(); // Trigger change detection so template updates
    const compiled = fixture.nativeElement as HTMLElement;
    // Check that the <h1> contains the expected title text
    expect(compiled.querySelector('h1')?.textContent)
      .toContain('Hello, german-word-quiz');
  });
});
