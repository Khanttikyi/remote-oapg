import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LawyerPropertiesComponent } from './lawyer-properties.component';

describe('LawyerPropertiesComponent', () => {
  let component: LawyerPropertiesComponent;
  let fixture: ComponentFixture<LawyerPropertiesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ LawyerPropertiesComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(LawyerPropertiesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
