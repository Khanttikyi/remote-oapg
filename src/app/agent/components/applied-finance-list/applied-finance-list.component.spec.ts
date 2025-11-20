import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AppliedFinanceListComponent } from './applied-finance-list.component';

describe('AppliedFinanceListComponent', () => {
  let component: AppliedFinanceListComponent;
  let fixture: ComponentFixture<AppliedFinanceListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AppliedFinanceListComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AppliedFinanceListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
