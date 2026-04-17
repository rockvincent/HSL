import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Mt103ProductComponent } from './mt103-product.component';

describe('Mt103ProductComponent', () => {
  let component: Mt103ProductComponent;
  let fixture: ComponentFixture<Mt103ProductComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ Mt103ProductComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Mt103ProductComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
