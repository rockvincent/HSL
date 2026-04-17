import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CsfBeneficiaryUploadDialogComponent } from './csf-beneficiary-upload-dialog.component';

describe('CsfBeneficiaryUploadDialogComponent', () => {
  let component: CsfBeneficiaryUploadDialogComponent;
  let fixture: ComponentFixture<CsfBeneficiaryUploadDialogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CsfBeneficiaryUploadDialogComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CsfBeneficiaryUploadDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
