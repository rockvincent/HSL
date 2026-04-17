import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdminReviewHeaderComponent } from './admin-review-header.component';

describe('AdminReviewHeaderComponent', () => {
  let component: AdminReviewHeaderComponent;
  let fixture: ComponentFixture<AdminReviewHeaderComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AdminReviewHeaderComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AdminReviewHeaderComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
