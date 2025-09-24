import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NotFound } from './not-found';

describe('NotFound', () => {
  let component: NotFound;
  let fixture: ComponentFixture<NotFound>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NotFound] // Use the standalone component directly
    }).compileComponents();

    // Create and initialize the component
    fixture = TestBed.createComponent(NotFound);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    // Verify that the component renders successfully
    expect(component).toBeTruthy();
  });
});
