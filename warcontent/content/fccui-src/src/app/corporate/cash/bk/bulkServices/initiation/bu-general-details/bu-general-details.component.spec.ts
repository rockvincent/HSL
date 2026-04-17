import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BuGeneralDetailsComponent } from './bu-general-details.component';

describe('BuGeneralDetailsComponent', () => {
  let component: BuGeneralDetailsComponent;
  let fixture: ComponentFixture<BuGeneralDetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ BuGeneralDetailsComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BuGeneralDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
