import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AssignPropertyToAgentComponent } from './assign-property-to-agent.component';

describe('AssignPropertyToAgentComponent', () => {
  let component: AssignPropertyToAgentComponent;
  let fixture: ComponentFixture<AssignPropertyToAgentComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AssignPropertyToAgentComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AssignPropertyToAgentComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
