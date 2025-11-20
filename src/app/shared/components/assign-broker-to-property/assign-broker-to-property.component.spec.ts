import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AssignBrokerToPropertyComponent } from './assign-broker-to-property.component';

describe('AssignBrokerToPropertyComponent', () => {
  let component: AssignBrokerToPropertyComponent;
  let fixture: ComponentFixture<AssignBrokerToPropertyComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AssignBrokerToPropertyComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AssignBrokerToPropertyComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
