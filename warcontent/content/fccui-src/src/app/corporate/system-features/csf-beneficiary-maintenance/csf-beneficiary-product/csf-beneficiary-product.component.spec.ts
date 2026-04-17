import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CsfBeneficiaryProductComponent } from './csf-beneficiary-product.component';

describe('CsfBeneficiaryProductComponent', () => {
  let component: CsfBeneficiaryProductComponent;
  let fixture: ComponentFixture<CsfBeneficiaryProductComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CsfBeneficiaryProductComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CsfBeneficiaryProductComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
