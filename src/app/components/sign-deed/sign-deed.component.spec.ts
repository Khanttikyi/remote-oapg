import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SignDeedComponent } from './sign-deed.component';

describe('SignDeedComponent', () => {
  let component: SignDeedComponent;
  let fixture: ComponentFixture<SignDeedComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SignDeedComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SignDeedComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
