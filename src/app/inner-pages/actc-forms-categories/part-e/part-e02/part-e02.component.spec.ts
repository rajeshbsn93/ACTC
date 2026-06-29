/* tslint:disable:no-unused-variable */
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { DebugElement } from '@angular/core';

import { PartE02Component } from './part-e02.component';

describe('PartE02Component', () => {
  let component: PartE02Component;
  let fixture: ComponentFixture<PartE02Component>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ PartE02Component ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(PartE02Component);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
