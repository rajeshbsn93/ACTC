/* tslint:disable:no-unused-variable */
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { DebugElement } from '@angular/core';

import { PartC01Component } from './part-c01.component';

describe('PartC01Component', () => {
  let component: PartC01Component;
  let fixture: ComponentFixture<PartC01Component>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ PartC01Component ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(PartC01Component);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
