import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AlertSelectedTemplateDetailsComponent } from './alert-selected-template-details.component';

describe('AlertSelectedTemplateDetailsComponent', () => {
  let component: AlertSelectedTemplateDetailsComponent;
  let fixture: ComponentFixture<AlertSelectedTemplateDetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AlertSelectedTemplateDetailsComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AlertSelectedTemplateDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
