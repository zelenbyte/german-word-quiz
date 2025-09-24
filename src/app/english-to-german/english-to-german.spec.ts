import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EnglishToGerman } from './english-to-german';

describe('EnglishToGerman', () => {
  let component: EnglishToGerman;
  let fixture: ComponentFixture<EnglishToGerman>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EnglishToGerman], // Import the standalone component for testing
    }).compileComponents();

    fixture = TestBed.createComponent(EnglishToGerman); // Create component test fixture
    component = fixture.componentInstance;             // Access component instance
    fixture.detectChanges();                           // Trigger initial data binding
  });

  /** Verifies that the component is created successfully */
  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
