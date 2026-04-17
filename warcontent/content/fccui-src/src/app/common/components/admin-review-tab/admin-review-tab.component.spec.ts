import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdminReviewTabComponent } from './admin-review-tab.component';

describe('AdminReviewTabComponent', () => {
  let component: AdminReviewTabComponent;
  let fixture: ComponentFixture<AdminReviewTabComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AdminReviewTabComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AdminReviewTabComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
