import { TestBed } from '@angular/core/testing';

import { BeneActionService } from './bene-action.service';

describe('BeneActionService', () => {
  let service: BeneActionService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(BeneActionService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
