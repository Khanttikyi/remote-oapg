import { ComponentFixture, TestBed } from '@angular/core/testing';

import { InviteLawyerComponent } from './invite-lawyer.component';

describe('InviteLawyerComponent', () => {
  let component: InviteLawyerComponent;
  let fixture: ComponentFixture<InviteLawyerComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ InviteLawyerComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(InviteLawyerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
