import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BillpGeneralDetailComponent } from './billp-general-detail.component';

describe('BillpGeneralDetailComponent', () => {
  let component: BillpGeneralDetailComponent;
  let fixture: ComponentFixture<BillpGeneralDetailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ BillpGeneralDetailComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BillpGeneralDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
