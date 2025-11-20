import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AssignLawyerToPropertyComponent } from './assign-lawyer-to-property.component';

describe('AssignLawyerToPropertyComponent', () => {
  let component: AssignLawyerToPropertyComponent;
  let fixture: ComponentFixture<AssignLawyerToPropertyComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AssignLawyerToPropertyComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AssignLawyerToPropertyComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
