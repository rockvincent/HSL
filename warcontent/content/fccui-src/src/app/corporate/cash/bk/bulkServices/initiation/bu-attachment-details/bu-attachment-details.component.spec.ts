import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BuAttachmentDetailsComponent } from './bu-attachment-details.component';

describe('BuAttachmentDetailsComponent', () => {
  let component: BuAttachmentDetailsComponent;
  let fixture: ComponentFixture<BuAttachmentDetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ BuAttachmentDetailsComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BuAttachmentDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
