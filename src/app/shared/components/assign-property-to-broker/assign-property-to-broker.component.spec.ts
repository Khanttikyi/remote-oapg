import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AssignPropertyToBrokerComponent } from './assign-property-to-broker.component';

describe('AssignPropertyToBrokerComponent', () => {
  let component: AssignPropertyToBrokerComponent;
  let fixture: ComponentFixture<AssignPropertyToBrokerComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AssignPropertyToBrokerComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AssignPropertyToBrokerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
