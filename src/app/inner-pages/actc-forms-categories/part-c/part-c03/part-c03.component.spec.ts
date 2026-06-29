/* tslint:disable:no-unused-variable */
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { DebugElement } from '@angular/core';

import { PartC03Component } from './part-c03.component';

describe('PartC03Component', () => {
  let component: PartC03Component;
  let fixture: ComponentFixture<PartC03Component>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ PartC03Component ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(PartC03Component);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
