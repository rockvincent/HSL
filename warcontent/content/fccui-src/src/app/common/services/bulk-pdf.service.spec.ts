import { TestBed } from '@angular/core/testing';

import { BulkPdfService } from './bulk-pdf.service';

describe('BulkPdfService', () => {
  let service: BulkPdfService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(BulkPdfService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
