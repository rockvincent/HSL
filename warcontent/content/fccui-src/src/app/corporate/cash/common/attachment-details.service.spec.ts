import { TestBed } from '@angular/core/testing';

import { AttachmentDetailsService } from './attachment-details.service';

describe('AttachmentDetailsService', () => {
  let service: AttachmentDetailsService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(AttachmentDetailsService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
