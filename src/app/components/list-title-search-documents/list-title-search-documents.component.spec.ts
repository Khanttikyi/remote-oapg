import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ListTitleSearchDocumentsComponent } from './list-title-search-documents.component';

describe('ListTitleSearchDocumentsComponent', () => {
  let component: ListTitleSearchDocumentsComponent;
  let fixture: ComponentFixture<ListTitleSearchDocumentsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ListTitleSearchDocumentsComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ListTitleSearchDocumentsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
