import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PartBSummaryComponent } from './part-b-summary.component';

describe('PartBSummaryComponent', () => {
  let component: PartBSummaryComponent;
  let fixture: ComponentFixture<PartBSummaryComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PartBSummaryComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PartBSummaryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
