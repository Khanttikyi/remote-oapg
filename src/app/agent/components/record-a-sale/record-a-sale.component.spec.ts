import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RecordASaleComponent } from './record-a-sale.component';

describe('RecordASaleComponent', () => {
  let component: RecordASaleComponent;
  let fixture: ComponentFixture<RecordASaleComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ RecordASaleComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(RecordASaleComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
