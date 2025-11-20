import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ViewAgentPropertiesComponent } from './view-agent-properties.component';

describe('ViewAgentPropertiesComponent', () => {
  let component: ViewAgentPropertiesComponent;
  let fixture: ComponentFixture<ViewAgentPropertiesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ViewAgentPropertiesComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ViewAgentPropertiesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
