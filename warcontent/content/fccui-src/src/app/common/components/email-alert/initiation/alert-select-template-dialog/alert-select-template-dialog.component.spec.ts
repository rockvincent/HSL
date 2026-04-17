import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AlertSelectTemplateDialogComponent } from './alert-select-template-dialog.component';

describe('AlertSelectTemplateDialogComponent', () => {
  let component: AlertSelectTemplateDialogComponent;
  let fixture: ComponentFixture<AlertSelectTemplateDialogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AlertSelectTemplateDialogComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AlertSelectTemplateDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
