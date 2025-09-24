import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Home } from './home';

describe('Home', () => {
  let component: Home;
  let fixture: ComponentFixture<Home>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Home] // Import the standalone Home component for testing
    }).compileComponents();

    // Create the component and trigger the first change detection cycle
    fixture = TestBed.createComponent(Home);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  // Verify that the component instance is created successfully
  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
