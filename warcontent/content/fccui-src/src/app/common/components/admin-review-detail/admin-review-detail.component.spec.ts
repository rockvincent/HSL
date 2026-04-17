import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdminReviewDetailComponent } from './admin-review-detail.component';

describe('AdminReviewDetailComponent', () => {
  let component: AdminReviewDetailComponent;
  let fixture: ComponentFixture<AdminReviewDetailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AdminReviewDetailComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AdminReviewDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
