import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UploadAppraisalValuationComponent } from './upload-appraisal-valuation.component';

describe('UploadAppraisalValuationComponent', () => {
  let component: UploadAppraisalValuationComponent;
  let fixture: ComponentFixture<UploadAppraisalValuationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ UploadAppraisalValuationComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(UploadAppraisalValuationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
