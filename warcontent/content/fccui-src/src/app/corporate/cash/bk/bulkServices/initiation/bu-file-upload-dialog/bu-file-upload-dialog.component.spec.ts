import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BuFileUploadDialogComponent } from './bu-file-upload-dialog.component';

describe('BuFileUploadDialogComponent', () => {
  let component: BuFileUploadDialogComponent;
  let fixture: ComponentFixture<BuFileUploadDialogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ BuFileUploadDialogComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BuFileUploadDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
