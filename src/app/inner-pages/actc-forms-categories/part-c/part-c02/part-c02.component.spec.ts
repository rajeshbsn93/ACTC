/* tslint:disable:no-unused-variable */
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { DebugElement } from '@angular/core';

import { PartC02Component } from './part-c02.component';

describe('PartC02Component', () => {
  let component: PartC02Component;
  let fixture: ComponentFixture<PartC02Component>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ PartC02Component ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(PartC02Component);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
