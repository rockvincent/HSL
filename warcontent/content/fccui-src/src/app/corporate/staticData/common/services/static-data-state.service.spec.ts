import { TestBed } from '@angular/core/testing';

import { StaticDataStateService } from './static-data-state.service';

describe('StaticDataStateService', () => {
  let service: StaticDataStateService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(StaticDataStateService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
