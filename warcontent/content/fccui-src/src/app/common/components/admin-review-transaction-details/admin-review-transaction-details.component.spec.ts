import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdminReviewTransactionDetailsComponent } from './admin-review-transaction-details.component';

describe('AdminReviewTransactionDetailsComponent', () => {
  let component: AdminReviewTransactionDetailsComponent;
  let fixture: ComponentFixture<AdminReviewTransactionDetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AdminReviewTransactionDetailsComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AdminReviewTransactionDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
