import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BkTransactionsSummaryComponent } from './bk-transactions-summary.component';

describe('BkTransactionsSummaryComponent', () => {
  let component: BkTransactionsSummaryComponent;
  let fixture: ComponentFixture<BkTransactionsSummaryComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ BkTransactionsSummaryComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BkTransactionsSummaryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
