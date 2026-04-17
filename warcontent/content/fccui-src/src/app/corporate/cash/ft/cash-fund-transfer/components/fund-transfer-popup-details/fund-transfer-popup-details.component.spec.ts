import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FundTransferPopupDetailsComponent } from './fund-transfer-popup-details.component';

describe('FundTransferPopupDetailsComponent', () => {
  let component: FundTransferPopupDetailsComponent;
  let fixture: ComponentFixture<FundTransferPopupDetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ FundTransferPopupDetailsComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(FundTransferPopupDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
