import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RequestBrokerToContactComponent } from './request-broker-to-contact.component';

describe('RequestBrokerToContactComponent', () => {
  let component: RequestBrokerToContactComponent;
  let fixture: ComponentFixture<RequestBrokerToContactComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ RequestBrokerToContactComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(RequestBrokerToContactComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
