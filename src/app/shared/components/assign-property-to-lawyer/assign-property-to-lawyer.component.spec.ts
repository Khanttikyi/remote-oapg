import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AssignPropertyToLawyerComponent } from './assign-property-to-lawyer.component';

describe('AssignPropertyToLawyerComponent', () => {
  let component: AssignPropertyToLawyerComponent;
  let fixture: ComponentFixture<AssignPropertyToLawyerComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AssignPropertyToLawyerComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AssignPropertyToLawyerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
