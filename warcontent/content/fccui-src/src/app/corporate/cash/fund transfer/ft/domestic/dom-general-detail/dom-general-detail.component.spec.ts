import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DomGeneralDetailComponent } from './dom-general-detail.component';

describe('DomGeneralDetailComponent', () => {
  let component: DomGeneralDetailComponent;
  let fixture: ComponentFixture<DomGeneralDetailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DomGeneralDetailComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DomGeneralDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
