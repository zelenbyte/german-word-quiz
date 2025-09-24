import { ComponentFixture, TestBed } from '@angular/core/testing';
import { GermanToEnglish } from './german-to-english';

describe('GermanToEnglish', () => {
  let component: GermanToEnglish;
  let fixture: ComponentFixture<GermanToEnglish>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      // Register the standalone component for testing
      imports: [GermanToEnglish]
    }).compileComponents();

    // Create the component instance for each test
    fixture = TestBed.createComponent(GermanToEnglish);
    component = fixture.componentInstance;
    fixture.detectChanges(); // Trigger initial data binding
  });

  it('should create', () => {
    // Verify that the component initializes correctly
    expect(component).toBeTruthy();
  });
});
