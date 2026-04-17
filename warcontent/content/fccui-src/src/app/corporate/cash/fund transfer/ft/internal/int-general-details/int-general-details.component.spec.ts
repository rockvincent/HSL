import { ComponentFixture, TestBed } from '@angular/core/testing';

import { IntGeneralDetailsComponent } from './int-general-details.component';

describe('IntGeneralDetailsComponent', () => {
  let component: IntGeneralDetailsComponent;
  let fixture: ComponentFixture<IntGeneralDetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ IntGeneralDetailsComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(IntGeneralDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
