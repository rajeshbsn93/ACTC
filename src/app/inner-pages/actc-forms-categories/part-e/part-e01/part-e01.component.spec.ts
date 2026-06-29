/* tslint:disable:no-unused-variable */
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { DebugElement } from '@angular/core';

import { PartE01Component } from './part-e01.component';

describe('PartE01Component', () => {
  let component: PartE01Component;
  let fixture: ComponentFixture<PartE01Component>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ PartE01Component ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(PartE01Component);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
