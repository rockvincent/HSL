import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DomProductComponent } from './dom-product.component';

describe('DomProductComponent', () => {
  let component: DomProductComponent;
  let fixture: ComponentFixture<DomProductComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DomProductComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DomProductComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
