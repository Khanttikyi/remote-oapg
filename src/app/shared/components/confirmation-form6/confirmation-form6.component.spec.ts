import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ConfirmationForm6Component } from './confirmation-form6.component';

describe('ConfirmationForm6Component', () => {
  let component: ConfirmationForm6Component;
  let fixture: ComponentFixture<ConfirmationForm6Component>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ConfirmationForm6Component ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ConfirmationForm6Component);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
