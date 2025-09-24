import { ComponentFixture, TestBed } from '@angular/core/testing';
import { About } from './about';

describe('About', () => {
  let component: About;               // Instance of the About component
  let fixture: ComponentFixture<About>; // Test fixture to access component and DOM

  /**
   * Sets up the testing environment before each test
   * - Configures the testing module with the About component
   * - Creates the component instance and triggers change detection
   */
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [About]
    }).compileComponents();

    fixture = TestBed.createComponent(About);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  /**
   * Verifies that the About component is successfully created
   */
  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
