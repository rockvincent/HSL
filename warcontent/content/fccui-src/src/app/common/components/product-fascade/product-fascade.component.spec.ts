import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProductFascadeComponent } from './product-fascade.component';

describe('ProductFascadeComponent', () => {
  let component: ProductFascadeComponent;
  let fixture: ComponentFixture<ProductFascadeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ProductFascadeComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ProductFascadeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
