import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GuestAgentsComponent } from './guest-agents.component';

describe('GuestAgentsComponent', () => {
  let component: GuestAgentsComponent;
  let fixture: ComponentFixture<GuestAgentsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ GuestAgentsComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(GuestAgentsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
