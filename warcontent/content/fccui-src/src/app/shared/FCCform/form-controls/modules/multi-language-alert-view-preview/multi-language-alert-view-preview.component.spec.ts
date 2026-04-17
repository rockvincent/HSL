import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MultiLanguageAlertViewPreviewComponent } from './multi-language-alert-view-preview.component';

describe('MultiLanguageAlertViewPreviewComponent', () => {
  let component: MultiLanguageAlertViewPreviewComponent;
  let fixture: ComponentFixture<MultiLanguageAlertViewPreviewComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ MultiLanguageAlertViewPreviewComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MultiLanguageAlertViewPreviewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
