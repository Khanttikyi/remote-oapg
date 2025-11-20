import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CheckForgotEmailComponent } from './check-forgot-email.component';

describe('CheckForgotEmailComponent', () => {
  let component: CheckForgotEmailComponent;
  let fixture: ComponentFixture<CheckForgotEmailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CheckForgotEmailComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CheckForgotEmailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
