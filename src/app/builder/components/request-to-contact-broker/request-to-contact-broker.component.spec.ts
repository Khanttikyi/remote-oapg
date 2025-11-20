import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RequestToContactBrokerComponent } from './request-to-contact-broker.component';

describe('RequestToContactBrokerComponent', () => {
  let component: RequestToContactBrokerComponent;
  let fixture: ComponentFixture<RequestToContactBrokerComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ RequestToContactBrokerComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(RequestToContactBrokerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
