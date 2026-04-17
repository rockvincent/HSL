import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AlertsFileUploadDialogComponent } from './alerts-file-upload-dialog.component';

describe('FileUploadDialogComponent', () => {
  let component: AlertsFileUploadDialogComponent;
  let fixture: ComponentFixture<AlertsFileUploadDialogComponent>;

  // beforeEach(async(() => {
  //   TestBed.configureTestingModule({
  //     declarations: [ FileUploadDialogComponent ]
  //   })
  //   .compileComponents();
  // }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AlertsFileUploadDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
