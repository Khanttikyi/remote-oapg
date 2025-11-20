import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RequestToContactComponent } from './request-to-contact.component';

describe('RequestToContactComponent', () => {
  let component: RequestToContactComponent;
  let fixture: ComponentFixture<RequestToContactComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ RequestToContactComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(RequestToContactComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
