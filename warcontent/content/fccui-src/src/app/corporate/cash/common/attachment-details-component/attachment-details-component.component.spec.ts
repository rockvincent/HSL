import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AttachmentDetailsComponentComponent } from './attachment-details-component.component';

describe('AttachmentDetailsComponentComponent', () => {
  let component: AttachmentDetailsComponentComponent;
  let fixture: ComponentFixture<AttachmentDetailsComponentComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AttachmentDetailsComponentComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AttachmentDetailsComponentComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
