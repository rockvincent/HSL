import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TerminateGeneralDetailsComponent } from './terminate-general-details.component';

describe('TerminateGeneralDetailsComponent', () => {
  let component: TerminateGeneralDetailsComponent;
  let fixture: ComponentFixture<TerminateGeneralDetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ TerminateGeneralDetailsComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TerminateGeneralDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
