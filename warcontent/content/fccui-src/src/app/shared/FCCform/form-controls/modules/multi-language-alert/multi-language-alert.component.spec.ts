import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MultiLanguageAlertComponent } from './multi-language-alert.component';

describe('MultiLanguageAlertComponent', () => {
  let component: MultiLanguageAlertComponent;
  let fixture: ComponentFixture<MultiLanguageAlertComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ MultiLanguageAlertComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MultiLanguageAlertComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
