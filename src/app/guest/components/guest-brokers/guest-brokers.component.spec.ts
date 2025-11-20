import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GuestBrokersComponent } from './guest-brokers.component';

describe('GuestBrokersComponent', () => {
  let component: GuestBrokersComponent;
  let fixture: ComponentFixture<GuestBrokersComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ GuestBrokersComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(GuestBrokersComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
