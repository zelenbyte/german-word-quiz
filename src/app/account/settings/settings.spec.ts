import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Settings } from './settings';

describe('Settings', () => {
  let component: Settings;                // Instance of the Settings component
  let fixture: ComponentFixture<Settings>; // Test fixture to access component and DOM

  /**
   * Sets up the testing environment before each test:
   * - Configures the testing module with the Settings component
   * - Creates the component instance and runs change detection
   */
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Settings]
    }).compileComponents();

    fixture = TestBed.createComponent(Settings);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  /**
   * Verifies that the Settings component is created successfully
   */
  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
