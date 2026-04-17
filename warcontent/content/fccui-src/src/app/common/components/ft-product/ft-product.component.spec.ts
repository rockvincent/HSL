import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FtProductComponent } from './ft-product.component';

describe('FtProductComponent', () => {
  let component: FtProductComponent;
  let fixture: ComponentFixture<FtProductComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ FtProductComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(FtProductComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
