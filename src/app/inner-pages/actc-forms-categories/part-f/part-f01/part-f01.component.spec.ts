/* tslint:disable:no-unused-variable */
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { DebugElement } from '@angular/core';

import { PartF01Component } from './part-f01.component';

describe('PartF01Component', () => {
  let component: PartF01Component;
  let fixture: ComponentFixture<PartF01Component>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ PartF01Component ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(PartF01Component);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
