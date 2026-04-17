import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Mt103GeneralDetailsComponent } from './mt103-general-details.component';

describe('Mt103GeneralDetailsComponent', () => {
  let component: Mt103GeneralDetailsComponent;
  let fixture: ComponentFixture<Mt103GeneralDetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ Mt103GeneralDetailsComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Mt103GeneralDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
