import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AssignAgentToDealComponent } from './assign-agent-to-deal.component';

describe('AssignAgentToDealComponent', () => {
  let component: AssignAgentToDealComponent;
  let fixture: ComponentFixture<AssignAgentToDealComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AssignAgentToDealComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AssignAgentToDealComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
