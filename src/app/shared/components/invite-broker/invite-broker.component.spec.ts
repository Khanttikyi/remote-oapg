import { ComponentFixture, TestBed } from '@angular/core/testing';

import { InviteBrokerComponent } from './invite-broker.component';

describe('InviteBrokerComponent', () => {
  let component: InviteBrokerComponent;
  let fixture: ComponentFixture<InviteBrokerComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ InviteBrokerComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(InviteBrokerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
