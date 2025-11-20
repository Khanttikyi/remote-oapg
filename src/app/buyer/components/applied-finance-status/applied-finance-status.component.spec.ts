import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AppliedFinanceStatusComponent } from './applied-finance-status.component';

describe('AppliedFinanceStatusComponent', () => {
  let component: AppliedFinanceStatusComponent;
  let fixture: ComponentFixture<AppliedFinanceStatusComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AppliedFinanceStatusComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AppliedFinanceStatusComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
