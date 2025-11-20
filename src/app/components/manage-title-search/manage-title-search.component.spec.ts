import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ManageTitleSearchComponent } from './manage-title-search.component';

describe('ManageTitleSearchComponent', () => {
  let component: ManageTitleSearchComponent;
  let fixture: ComponentFixture<ManageTitleSearchComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ManageTitleSearchComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ManageTitleSearchComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
