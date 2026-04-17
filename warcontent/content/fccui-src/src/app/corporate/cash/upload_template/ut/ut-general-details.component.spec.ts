import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UTGeneralDetailsComponent } from './ut-general-details.component';

describe('UTGeneralDetailsComponent', () => {
  let component: UTGeneralDetailsComponent;
  let fixture: ComponentFixture<UTGeneralDetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ UTGeneralDetailsComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(UTGeneralDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
