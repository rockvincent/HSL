import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ViewUploadTemplateFieldsDialogComponent } from './view-upload-template-fields-dialog.component';

describe('ViewUploadTemplateFieldsDialogComponent', () => {
  let component: ViewUploadTemplateFieldsDialogComponent;
  let fixture: ComponentFixture<ViewUploadTemplateFieldsDialogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ViewUploadTemplateFieldsDialogComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ViewUploadTemplateFieldsDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
