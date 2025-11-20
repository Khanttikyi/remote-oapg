import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GuestSellersComponent } from './guest-sellers.component';

describe('GuestSellersComponent', () => {
  let component: GuestSellersComponent;
  let fixture: ComponentFixture<GuestSellersComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ GuestSellersComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(GuestSellersComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
