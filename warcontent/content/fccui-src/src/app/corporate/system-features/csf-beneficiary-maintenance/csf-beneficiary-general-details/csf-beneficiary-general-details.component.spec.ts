import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CsfBeneficiaryGeneralDetailsComponent } from './csf-beneficiary-general-details.component';

describe('CsfBeneficiaryGeneralDetailsComponent', () => {
  let component: CsfBeneficiaryGeneralDetailsComponent;
  let fixture: ComponentFixture<CsfBeneficiaryGeneralDetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CsfBeneficiaryGeneralDetailsComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CsfBeneficiaryGeneralDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
