import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FormListdefTableComponent } from './form-listdef-table.component';

describe('FormListdefTableComponent', () => {
  let component: FormListdefTableComponent;
  let fixture: ComponentFixture<FormListdefTableComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ FormListdefTableComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(FormListdefTableComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
