import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Mt103TerminateGeneralDetailsComponent } from './mt103-terminate-general-details.component';

describe('Mt103TerminateGeneralDetailsComponent', () => {
  let component: Mt103TerminateGeneralDetailsComponent;
  let fixture: ComponentFixture<Mt103TerminateGeneralDetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ Mt103TerminateGeneralDetailsComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Mt103TerminateGeneralDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
