import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ApplyForFinanceComponent } from './apply-for-finance.component';

describe('ApplyForFinanceComponent', () => {
  let component: ApplyForFinanceComponent;
  let fixture: ComponentFixture<ApplyForFinanceComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ApplyForFinanceComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ApplyForFinanceComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
