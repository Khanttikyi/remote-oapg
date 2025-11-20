import { TestBed } from '@angular/core/testing';

import { SpinnerShowHideBlurService } from './spinner-show-hide-blur.service';

describe('SpinnerShowHideBlurService', () => {
  let service: SpinnerShowHideBlurService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(SpinnerShowHideBlurService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
