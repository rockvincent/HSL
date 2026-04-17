import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdminReviewScreenComponent } from './admin-review-screen.component';

describe('AdminReviewScreenComponent', () => {
  let component: AdminReviewScreenComponent;
  let fixture: ComponentFixture<AdminReviewScreenComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AdminReviewScreenComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AdminReviewScreenComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
