import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UTProductComponent } from './ut-product.component';

describe('BuTemplateProductComponent', () => {
  let component: UTProductComponent;
  let fixture: ComponentFixture<UTProductComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ UTProductComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(UTProductComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
