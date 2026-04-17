import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MatConfirmationdialogComponent } from './mat-confirmationdialog.component';

describe('MatConfirmationdialogComponent', () => {
  let component: MatConfirmationdialogComponent;
  let fixture: ComponentFixture<MatConfirmationdialogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ MatConfirmationdialogComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MatConfirmationdialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
