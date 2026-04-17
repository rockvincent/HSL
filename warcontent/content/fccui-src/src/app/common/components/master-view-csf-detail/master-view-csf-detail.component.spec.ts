import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MasterViewCsfDetailComponent } from './master-view-csf-detail.component';

describe('MasterViewCsfDetailComponent', () => {
  let component: MasterViewCsfDetailComponent;
  let fixture: ComponentFixture<MasterViewCsfDetailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ MasterViewCsfDetailComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MasterViewCsfDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
