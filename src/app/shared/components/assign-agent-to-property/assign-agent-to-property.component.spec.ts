import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AssignAgentToPropertyComponent } from './assign-agent-to-property.component';

describe('AssignAgentToPropertyComponent', () => {
  let component: AssignAgentToPropertyComponent;
  let fixture: ComponentFixture<AssignAgentToPropertyComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AssignAgentToPropertyComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AssignAgentToPropertyComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
