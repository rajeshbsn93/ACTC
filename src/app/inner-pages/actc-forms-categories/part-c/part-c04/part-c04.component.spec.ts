/* tslint:disable:no-unused-variable */
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { DebugElement } from '@angular/core';

import { PartC04Component } from './part-c04.component';

describe('PartC04Component', () => {
  let component: PartC04Component;
  let fixture: ComponentFixture<PartC04Component>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ PartC04Component ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(PartC04Component);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
