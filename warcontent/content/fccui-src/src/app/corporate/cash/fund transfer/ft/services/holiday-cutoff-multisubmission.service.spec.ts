import { TestBed } from '@angular/core/testing';

import { HolidayCutoffMultisubmissionService } from './holiday-cutoff-multisubmission.service';

describe('HolidayCutoffMultisubmissionService', () => {
  let service: HolidayCutoffMultisubmissionService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(HolidayCutoffMultisubmissionService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
