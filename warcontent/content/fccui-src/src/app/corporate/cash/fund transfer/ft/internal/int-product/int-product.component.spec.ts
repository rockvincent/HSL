import { ComponentFixture, TestBed } from '@angular/core/testing';

import { IntProductComponent } from './int-product.component';

describe('IntProductComponent', () => {
  let component: IntProductComponent;
  let fixture: ComponentFixture<IntProductComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ IntProductComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(IntProductComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
