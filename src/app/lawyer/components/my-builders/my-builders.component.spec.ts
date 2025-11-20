import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MyBuildersComponent } from './my-builders.component';

describe('MyBuildersComponent', () => {
  let component: MyBuildersComponent;
  let fixture: ComponentFixture<MyBuildersComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ MyBuildersComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MyBuildersComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
