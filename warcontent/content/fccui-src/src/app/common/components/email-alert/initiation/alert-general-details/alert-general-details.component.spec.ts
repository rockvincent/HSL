import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AlertGeneralDetailsComponent } from './alert-general-details.component';

describe('AlertGeneralDetailsComponent', () => {
  let component: AlertGeneralDetailsComponent;
  let fixture: ComponentFixture<AlertGeneralDetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AlertGeneralDetailsComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AlertGeneralDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
