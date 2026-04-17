import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdminDynamicButtonComponent } from './admin-dynamic-button.component';

describe('AdminDynamicButtonComponent', () => {
  let component: AdminDynamicButtonComponent;
  let fixture: ComponentFixture<AdminDynamicButtonComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AdminDynamicButtonComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AdminDynamicButtonComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
