import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RegularUpdatesSlidesComponent } from './regular-updates-slides.component';

describe('RegularUpdatesSlidesComponent', () => {
  let component: RegularUpdatesSlidesComponent;
  let fixture: ComponentFixture<RegularUpdatesSlidesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ RegularUpdatesSlidesComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(RegularUpdatesSlidesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
