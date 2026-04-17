import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BillpProductComponent } from './billp-product.component';

describe('BillpProductComponent', () => {
  let component: BillpProductComponent;
  let fixture: ComponentFixture<BillpProductComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ BillpProductComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BillpProductComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
