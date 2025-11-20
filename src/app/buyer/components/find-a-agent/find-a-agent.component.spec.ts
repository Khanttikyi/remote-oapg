import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FindAAgentComponent } from './find-a-agent.component';

describe('FindAAgentComponent', () => {
  let component: FindAAgentComponent;
  let fixture: ComponentFixture<FindAAgentComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ FindAAgentComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(FindAAgentComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
