import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MatInputTableComponent } from './mat-input-table.component';

describe('MatInputTableComponent', () => {
  let component: MatInputTableComponent;
  let fixture: ComponentFixture<MatInputTableComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ MatInputTableComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MatInputTableComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
