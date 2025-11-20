import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ViewEoisComponent } from './view-eois.component';

describe('ViewEoisComponent', () => {
  let component: ViewEoisComponent;
  let fixture: ComponentFixture<ViewEoisComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ViewEoisComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ViewEoisComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
