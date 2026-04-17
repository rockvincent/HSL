import { ComponentFixture, TestBed } from '@angular/core/testing';

import { StaticDataConfimationDialogComponent } from './static-data-confimation-dialog.component';

describe('StaticDataConfimationDialogComponent', () => {
  let component: StaticDataConfimationDialogComponent;
  let fixture: ComponentFixture<StaticDataConfimationDialogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ StaticDataConfimationDialogComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(StaticDataConfimationDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
