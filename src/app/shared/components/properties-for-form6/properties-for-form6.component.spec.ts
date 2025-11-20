import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PropertiesForForm6Component } from './properties-for-form6.component';

describe('PropertiesForForm6Component', () => {
  let component: PropertiesForForm6Component;
  let fixture: ComponentFixture<PropertiesForForm6Component>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PropertiesForForm6Component ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PropertiesForForm6Component);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
