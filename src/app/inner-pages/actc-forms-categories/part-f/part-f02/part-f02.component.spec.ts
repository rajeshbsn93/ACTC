/* tslint:disable:no-unused-variable */
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { DebugElement } from '@angular/core';

import { PartF02Component } from './part-f02.component';

describe('PartF02Component', () => {
  let component: PartF02Component;
  let fixture: ComponentFixture<PartF02Component>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ PartF02Component ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(PartF02Component);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
