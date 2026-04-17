import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CsfBeneficiaryUploadGeneralDetailsComponent } from './csf-beneficiary-upload-general-details.component';

describe('CsfBeneficiaryUploadGeneralDetailsComponent', () => {
  let component: CsfBeneficiaryUploadGeneralDetailsComponent;
  let fixture: ComponentFixture<CsfBeneficiaryUploadGeneralDetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CsfBeneficiaryUploadGeneralDetailsComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CsfBeneficiaryUploadGeneralDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
