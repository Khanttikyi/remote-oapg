import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FinanceApplicationsComponent } from './finance-applications.component';

describe('FinanceApplicationsComponent', () => {
  let component: FinanceApplicationsComponent;
  let fixture: ComponentFixture<FinanceApplicationsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ FinanceApplicationsComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(FinanceApplicationsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
