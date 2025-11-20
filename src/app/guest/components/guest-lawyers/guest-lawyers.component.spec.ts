import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GuestLawyersComponent } from './guest-lawyers.component';

describe('GuestLawyersComponent', () => {
  let component: GuestLawyersComponent;
  let fixture: ComponentFixture<GuestLawyersComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ GuestLawyersComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(GuestLawyersComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
